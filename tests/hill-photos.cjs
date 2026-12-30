/* Real atlas clicks and touch photos in fresh browser storage. No location overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/hill-photos';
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
   ['popbook','북아현 팝업북','그림책 펼치기',...(process.env.NIGHT?['겨울','눈',20]:['가을','맑음',18])],
   ['catride','충정로 고양이 열기구','고양이 열기구 타기',...(process.env.NIGHT?['여름','비',20]:['봄','맑음',18])]
 ];
 try{
   await p.goto(url+'?map=seoul');await ready();
   for(const [i,[key,title,button,season,weather,hour]] of scenes.entries()){
     await p.setViewportSize(tall);
     if(i)await tap('#openMap');
     await p.locator('.starts button').nth(7).tap();await name(title);
     await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForSelector('#osmCredit');
     await tap('#climateBtn');await name(hour+'시');await name(season);await name(weather);await name('이 풍경으로 걷기');
     await shot(key);
     const before=(await diary()).realLast;
     await name(button);await p.waitForSelector('#shutter');await p.waitForTimeout(i?480:1830);
     if(i){await shot(key+'-takeoff');await p.waitForTimeout(6790)}
     await shot(key+'-photo');await p.setViewportSize(wide);await shot(key+'-wide');
     await tap('#toggleHero');await shot(key+'-none');await tap('#toggleHero');
     if(i){
       await name('바구니 구도');await shot('ride-wide');
       await p.setViewportSize(tall);await shot('ride-tall');
       await name('열기구 전체')
     }
     await tap('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(title));
     await name('앨범에 담기');await tap('#exitPhoto');await shot(key+'-resume');
     assert.equal(await p.locator('.gondolaView').count(),0);
     const d=await diary();assert(d.landmarkPhotos.includes(title));assert(Math.hypot(d.realLast.x-before.x,d.realLast.z-before.z)<.1);
     console.log('PASS',key,d.realLast.x,d.realLast.z)
   }
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
   await p.getByRole('button',{name:scenes[1][2],exact:true}).waitFor();
   const d=await diary();assert(d.collection.includes('북아현에서 충정로까지 · 그림책과 열기구'));
   assert.deepEqual(d.realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'pop-up book, flight, album, saved ground position and reload')
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
