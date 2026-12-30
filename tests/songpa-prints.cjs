/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/studios',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
     await p.locator('.starts button').nth(9).tap();await name(title);await p.waitForSelector('#osmCredit');
     await p.waitForSelector('#overlay',{state:'hidden'})
   };
   const cdp=await p.context().newCDPSession(p);
   const walk=async action=>{
     const rect=await p.locator('#joystick').boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
     const drag=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x,y,id:0}]:[]});
     await drag('touchStart',y);await drag('touchMove',y-46);
     try{await p.getByRole('button',{name:action,exact:true}).waitFor({timeout:5200})}
     finally{await drag('touchEnd')}
   };
   const cases=[
     ['나루 서점','책갈피 구경하기','서점에 들어가기','책갈피 만들기','narubooks','봄날'],
     ['노을 사진관','노을 필름 구경하기','사진관에 들어가기','필름 꾸미기','sunsetfilm','한밤'],
     ['산책 엽서','호수 엽서 구경하기','엽서 가게에 들어가기','호수 엽서 그리기','lakepost','노을']
   ];
   for(const [i,[place,visit,entrance,action,key,tone]] of cases.entries()){
     await p.setViewportSize(tall);await enter(place);await shot(key+'-shop');await name(visit);await shot(key+'-dialog');
     await name(entrance);await p.getByText('골목으로 나가기').waitFor();const outside=(await diary()).realLast;
     await shot(key+'-room');await p.setViewportSize(wide);await shot(key+'-wide');
     if(i!==1)await p.setViewportSize(tall);
     await walk(action);await shot(key+'-counter');await name(action);
     await name(tone);await p.locator('#content textarea').fill('오늘 내가 기억하고 싶은 서울 '+(i+1));
     await shot(key+'-design');
     const src=await p.locator('#shot').evaluate(c=>c.toDataURL('image/jpeg',.96));
     fs.writeFileSync(dir+'/'+key+'-print.jpg',Buffer.from(src.split(',')[1],'base64'));
     await name('앨범에 인화하기');await p.waitForSelector('#overlay',{state:'hidden'});await shot(key+'-saved');
     const record=await diary();assert.equal(record.songpaPrints[key].note,'오늘 내가 기억하고 싶은 서울 '+(i+1));
     assert.deepEqual(record.realLast,outside);
     await tap('#return');await p.waitForSelector('#osmCredit');await shot(key+'-returned');
     const now=(await diary()).realLast;assert.equal(now.x,outside.x);assert.equal(now.z,outside.z);
     console.log('PASS',place,action,tone);
     if(i<2)await tap('#openMap')
   }
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await name(cases[2][1]);await name(cases[2][2]);
   await p.getByText('골목으로 나가기').waitFor();await walk(cases[2][3]);await name(cases[2][3]);
   assert.equal(await p.locator('#content textarea').inputValue(),'오늘 내가 기억하고 싶은 서울 3');await shot('restored');
   await tap('#exit');await tap('#return');await p.waitForSelector('#osmCredit');await tap('#return');
   await p.waitForSelector('#osmCredit',{state:'hidden'});await tap('#openMenu');await name('여행 앨범');
   await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===3);await shot('album');
   const record=await diary();assert(record.collection.includes('잠실 종이 산책 · 세 작업실 도장'));
   assert.deepEqual(record.realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'souvenirs, album, return to street, reload and restore')
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
