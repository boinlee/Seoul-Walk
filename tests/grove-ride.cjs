/* Two continuous transfers. Use only the normal map, camera, and guide controls. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/grove-ride';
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
 const title='서울숲 나비 정원';
 const last=async()=>(await diary()).realLast;
 const arrived=async()=>{await p.waitForSelector('#trail',{state:'hidden',timeout:153000});await p.waitForTimeout(580)};
 try{
   if(process.env.RIDE){
     await p.goto(url+'?street=jayangbike');await ready();await p.waitForSelector('#osmCredit');
     await name('자전거 빌리기');await p.getByRole('button',{name:/잠실대교 북단까지 타기/}).tap();
     await tap('#trail');await p.waitForTimeout(6400);await shot('bike');
     await arrived();await shot('dock');
     assert((await diary()).collection.includes('자양 둔치 → 잠실대교 북단 자전거 기념표'));
     const a=await last();await tap('#openMap');await p.waitForSelector('.continuations');await shot('choice');
     await p.locator('.continuations button').filter({hasText:'잠실대교 남단 방면'}).tap();
     await p.waitForSelector('#trail');const c=await last();
     assert.equal(c.id,'dockbridge');assert(Math.hypot(a.x-c.x,a.z-c.z)<.01);
     await tap('#trail');await p.waitForTimeout(5100);await shot('bridge');
     const d=await last();assert(Math.hypot(d.x-a.x,d.z-a.z)>8);
     console.log('PASS northbank bicycle, ticket and in-place bridge walk')
   }else{
     await p.goto(url+'?street=grovebank');await ready();await p.waitForSelector('#trail');
     await tap('#climateBtn');await name('18시');await name('가을');await name('맑음');await name('이 풍경으로 걷기');
     await tap('#openMap');
     if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
     await p.selectOption('.wayStops',title);await shot('stop');await name('계속 걷기');
     await tap('#runBtn');await tap('#trail');
     await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(t),title,{timeout:128000});
     const a=await last();await shot('garden');await name('유리 나비 사진 찍기');await shot('pose');
     await tap('#shutter');await p.waitForSelector('#shot');await name('앨범에 담기');await tap('#exitPhoto');
     await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#trail');
     const c=await last();assert.equal(c.id,'grovebank');assert(c.visitedStops.includes(title));assert((await diary()).landmarkPhotos.includes(title));
     assert(Math.hypot(a.x-c.x,a.z-c.z)<.1);
     await p.setViewportSize(wide);await shot('resume');await tap('#runBtn');await tap('#trail');
     await arrived();await shot('arrival');
     assert((await diary()).collection.includes('서울숲호수 → 성수 강변 대여소 · 서울숲 한강길 산책 도장'));
     await name('자전거 빌리기');await shot('rent');await p.getByRole('button',{name:/뚝섬 나루까지 타기/}).tap();
     await p.waitForSelector('#dismount');await tap('#trail');await p.waitForTimeout(5200);await shot('ride');
     assert.equal((await last()).id,'cycle/3/4');
     console.log('PASS forest, photo, reload, stamp, rent bike and ride')
   }
   assert.deepEqual(errors,[])
 }catch(e){await shot('error');console.error(errors,await last());throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
