/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/bangsan-photos',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const save=async label=>{
     await tap('#shutter');await p.waitForSelector('#shot');assert.match(await p.locator('#modalTitle').innerText(),label);
     await name('앨범에 담기');await tap('#exitPhoto')
   };
   const climate=async(season,weather,h)=>{
     await tap('#climateBtn');await name(h+'시');await name(season);await name(weather);await name('이 풍경으로 걷기');
     await p.waitForTimeout(530)
   };
   await enter('을지로 하늘 타자기');await climate('가을','맑음',18);await shot('typewriter');
   await name('하늘에 편지 쓰기');await name('바람 좋은 날의 우리');const line='여기서 만난 우리';
   const note=p.locator('#content textarea');assert.equal(await note.inputValue(),'바람 좋은 날의 우리');
   await note.fill(line);await shot('note');await name('타자기에 걸고 사진 찍기');await shot('letter');
   await p.setViewportSize(wide);await tap('#toggleHero');await shot('planes');await save(/여기서 만난 우리/);
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await name('하늘에 편지 쓰기');assert.equal(await note.inputValue(),line);await tap('#exit');
   const scenes=[
     ['을지로 전구 골목','전구 골목 찍기','여름','비',20,'light'],
     ['방산시장 종이꽃길','종이꽃길 찍기','봄','맑음',18,'paper'],
     ['동대문 비단길','비단길 찍기','겨울','눈',22,'silk']
   ];
   for(const [title,button,season,weather,h,key] of scenes){
     await tap('#openMap');await p.setViewportSize(tall);await enter(title);await climate(season,weather,h);
     await shot(key);await name(button);await shot(key+'-photo');await p.setViewportSize(wide);await shot(key+'-wide');
     await save(new RegExp(title))
   }
   const record=await diary();assert.equal(record.skyLine,line);
   assert(record.collection.includes('을지로에서 동대문까지 · 세 골목 사진 도장'));
   assert.deepEqual(record.realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'sky note, album, reload, rain, spring, snow and three alley photographs')
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
