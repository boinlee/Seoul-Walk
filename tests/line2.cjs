/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/line2-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(14000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 const shot=async n=>{await p.waitForTimeout(375);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const time=async h=>{
  await tap('#climateBtn');await name(h+'시');await name('이 풍경으로 걷기');await p.waitForTimeout(650)
 };
 const cdp=await p.context().newCDPSession(p);
 const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
 const walk=async (ms,d,side=0)=>{
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x+side*46,y+d*46]);await p.waitForTimeout(ms);await touch('touchEnd')
 };
 async function savePhoto(title){
   await tap('#shutter');await p.waitForSelector('#shot');
   assert((await p.locator('#modalTitle').innerText()).includes(title));await shot(title);
   await name('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto')
 }
 try{
   let offline=!!process.env.OFFLINE_ARRIVAL,blocked=0;
   if(offline){
     await p.route('**/assets/seoul/14-5.json',r=>{
       if(!offline)return r.continue();
       blocked++;return r.abort()
     });
   }
   await p.goto(url+'?street=seongsustation');await ready();await time(18);await shot('seongsu');
   await walk(2380,-1);await shot('exit3');await name('지하철 타기');await shot('select');
   await name('건대입구역까지 타기');await p.waitForSelector('.railPane');await shot('train');
   const saved=(await diary()).realLast;
   assert(Math.hypot(saved.x-13861.04,saved.z-5091.79)<5.9);console.log('approach',saved);
   if(process.env.OFFLINE_ARRIVAL){
     await name('바로 도착');await p.waitForSelector('.railPane button:has-text("원래 산책으로")');
     const clearStatus=async()=>{
       const toast=await p.locator('#toast').boundingBox(),status=await p.locator('.railStatus').boundingBox();
       assert(!toast||toast.y>=status.y+status.height,'notification obscures station info')
     };
     await shot('offline');assert(blocked>0);await clearStatus();
     assert.match(await p.locator('.railStatus').innerText(),/6번 출구/);
     await name('앞창 보기');await p.setViewportSize(tall);await shot('offline-tall');await clearStatus();
     await name('옆창 보기');
     if(process.env.OFFLINE_ARRIVAL==='recover'){
       offline=false;
       await p.waitForSelector('.railPane',{state:'detached',timeout:25000});
       await shot('recovered');const a=await diary();
       assert(a.collection.includes('② 성수역 → 건대입구역 승차권'));
       assert(Math.hypot(a.realLast.x-14875.07,a.realLast.z-5491.04)<.03);
       assert(errors.every(e=>e.includes('net::ERR_FAILED')),String(errors));
       console.log('PASS',url,'arrival after network recovery');return
     }
     await tap('.railPane button:has-text("원래 산책으로")');
     await p.waitForSelector('#osmCredit',{state:'hidden'});
     assert.deepEqual((await diary()).realLast,saved);
     assert(!(await diary()).collection.includes('② 성수역 → 건대입구역 승차권'));
     assert(errors.every(e=>e.includes('net::ERR_FAILED')),String(errors));
     console.log('PASS',url,'offline arrival, safe exit, saved departure');return
   }
   await name('3배속');await p.waitForTimeout(3240);await shot('side');
   await name('앞창 보기');await shot('front');
   await tap('#openPhoto');await shot('camera');await savePhoto('2호선 앞창');
   await p.setViewportSize(tall);await shot('tall');await name('옆창 보기');await shot('tall-side');
   await p.waitForTimeout(2400);await shot('tall-rolling');
   assert.deepEqual((await diary()).realLast,saved);
   await p.setViewportSize(wide);await name('앞창 보기');await p.waitForTimeout(2700);await shot('tracks');
   await p.waitForSelector('.railPane',{state:'detached',timeout:65000});
   await shot('arrival');const a=await diary();console.log('arrival',a.realLast);
   assert(a.collection.includes('② 성수역 → 건대입구역 승차권'));
   assert.deepEqual(a.realCourses,[]);assert(Math.hypot(a.realLast.x-14875.07,a.realLast.z-5491.04)<.03);
   await name('지하철 타기');await shot('back');await name('성수역까지 타기');
   await p.waitForSelector('.railPane');await name('앞창 보기');await shot('return');
   await name('바로 도착');await p.waitForSelector('.railPane',{state:'detached'});
   await shot('back-home');assert((await diary()).collection.includes('② 건대입구역 → 성수역 승차권'));
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
   await shot('resume');await tap('#openMenu');await name('산책 수첩');await name('여행 앨범');
   await p.waitForSelector('.albumGrid button');await shot('album');assert.match(await p.locator('.albumGrid').innerText(),/2호선 앞창/);
   await tap('#exit');await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   assert.deepEqual(errors,[]);console.log('PASS',url,'joystick, ride, two views, photo and album, arrival, return, saved walk')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
