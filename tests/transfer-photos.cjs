/* Real atlas clicks and touch photos in fresh browser storage. No location overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/transfer-photos';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(17000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const shot=async n=>{await p.waitForTimeout(470);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const scenes=[
   ['bloomtrain','상왕십리 꽃열차','꽃열차 사진 찍기','봄','맑음',18],
   ['clocktower','왕십리 시계탑','시계탑 열차 출발','겨울','눈',20],
   ['skypond','건대입구 하늘 연못','금붕어에게 먹이 주기','여름','비',20],
   ['jellywalk','아차산로 해파리길','해파리길 찍기','가을','맑음',18]
 ];
 async function ticket(n){
   await tap('#openMenu');await name('산책 수첩');
   await name('네 정거장 승차권 · '+n+'/4');
   await p.waitForSelector('#content canvas');
   assert((await p.locator('#content').innerText()).includes('앨범 사진 '+n+'장'));
   await shot('ticket-'+n);
   const pending=p.waitForEvent('download');await p.locator('#content a[download]').tap();
   const file=await pending;await file.saveAs(dir+'/print-'+n+'.jpg');
   assert(fs.statSync(dir+'/print-'+n+'.jpg').size>65000);
   await name('산책 수첩으로');await tap('#exit')
 }
 try{
   await p.goto(url+'?map=seoul');await ready();
   for(const [i,[key,title,button,season,weather,hour]] of scenes.entries()){
     await p.setViewportSize(tall);
     if(i)await tap('#openMap');
     await p.locator('.starts button').nth(i<2?5:8).tap();await name(title);
     await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForSelector('#osmCredit');
     await tap('#climateBtn');await name(hour+'시');await name(season);await name(weather);await name('이 풍경으로 걷기');
     await shot(key);
     const before=(await diary()).realLast;
     await name(button);await p.waitForSelector('#shutter');await p.waitForTimeout(i===2?1620:310);
     await shot(key+'-photo');await p.setViewportSize(wide);await shot(key+'-wide');
     await tap('#toggleHero');await shot(key+'-none');await tap('#toggleHero');
     if(i%2)await p.setViewportSize(tall);
     await tap('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(title));
     await name('앨범에 담기');await tap('#exitPhoto');await shot(key+'-resume');
     const d=await diary();assert(d.landmarkPhotos.includes(title));assert.equal(d.transferTimes[key],hour+':00');
     assert(Math.hypot(d.realLast.x-before.x,d.realLast.z-before.z)<.1);
     assert.equal(Object.keys(d.transferTimes).length,i+1);
     console.log('PASS',key,d.transferTimes[key]);
     if(i===1)await ticket(2)
   }
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
   await p.getByRole('button',{name:scenes[3][2],exact:true}).waitFor();
   await ticket(4);const d=await diary();
   assert(d.collection.includes('왕십리에서 건대까지 · 네 장의 풍경'));
   assert.deepEqual(d.realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'4 stops, weather, portraits, ticket, reload, JPEG downloads')
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
