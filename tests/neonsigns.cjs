/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/my-signs',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(14000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 const shot=async n=>{await p.waitForTimeout(375);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 try{
   await p.goto(url+'?map=seoul');await ready();
   const enter=async title=>{
     await p.locator('.starts button').nth(5).tap();await name(title);await p.waitForSelector('#osmCredit');
     await p.waitForSelector('#overlay',{state:'hidden'})
   };

   const cases=[
     ['을지 달전구','네온 간판','neontube','바람 부는 밤','민트','종이학'],
     ['방산 종이새','종이 간판','paperbird','구름 한 장','라일락','조각보'],
     ['새벽 재봉실','천 간판','stitch','별을 수놓다','호박빛','달과 별']
   ];
   for(const [i,[title,trade,key,line,hue,emblem]] of cases.entries()){
     await p.setViewportSize(tall);await enter(title);
     if(!i){await tap('#climateBtn');await name('20시');await name('이 풍경으로 걷기')}
     await shot(key+'-shop');await name(trade+' 구경하기');await shot(key+'-talk');await name('간판 만들기');
     const field=p.locator('#content textarea');await field.fill('바꾸기 전');await tap('#exit');
     assert.equal((await diary()).nightSigns?.[key],undefined);
     await name(trade+' 구경하기');await name('간판 만들기');await field.fill(line);
     await name(hue);await name(emblem);await shot(key+'-editor');
     await p.setViewportSize(wide);await shot(key+'-wide');
     if(i!==1)await p.setViewportSize(tall);
     await name('간판 걸고 사진 찍기');await p.waitForSelector('#shutter');await shot(key+'-photo');
     await p.setViewportSize(i===1?tall:wide);await shot(key+'-other');
     await tap('#shutter');await p.waitForSelector('#shot');assert((await p.locator('#modalTitle').innerText()).includes(line));
     await name('앨범에 담기');await tap('#exitPhoto');await shot(key+'-saved');
     assert.deepEqual((await diary()).nightSigns[key],{line,color:i+1,mark:(i+1)%3});
     console.log('PASS',title,line);
     await tap('#openMap')
   }
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
   await name('천 간판 구경하기');await name('내 간판과 사진 찍기');await shot('restored');await tap('#exitPhoto');
   await tap('#openMap');await enter(cases[0][0]);await name('네온 간판 구경하기');await name('간판 만들기');
   assert.equal(await p.locator('#content textarea').inputValue(),cases[0][3]);await shot('first-again');
   await tap('#exit');await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});await tap('#openMenu');await name('여행 앨범');
   await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===3);await shot('album');
   const text=await p.locator('.albumGrid').innerText();for(const c of cases)assert(text.includes(c[3]));
   const record=await diary();assert(record.collection.includes('밤의 간판길 · 세 가게에 불을 켠 날'));
   assert.deepEqual(record.realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'3 signs, cancel, restore, edit and album')
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
