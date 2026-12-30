/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/bus-test',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(20000);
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
 async function savePhoto(title){
   await tap('#shutter');await p.waitForSelector('#shot');
   assert((await p.locator('#modalTitle').innerText()).includes(title));await shot(title);
   await name('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto')
 }
 async function approach(){
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x,y-46]);
   try{await p.getByRole('button',{name:'버스 타기',exact:true}).waitFor({timeout:5600})}
   finally{await touch('touchEnd')}
 }
 async function depart(k,from,to,h){
   await p.goto(url+'?street='+k);await ready();await time(h);
   await shot(k+'-walk');await approach();await shot(k+'-stop');await name('버스 타기');
   await p.getByText('01  노을버스  ·  '+from+' 출발').waitFor();
   await shot(k+'-board');await name(to+'까지 타기');await p.waitForSelector('.busPane');
   const last=(await diary()).realLast;await shot(k+'-front');return last
 }
 try{
   let offline=!!process.env.OFFLINE_ARRIVAL,blocked=0;
   if(offline)await p.route('**/assets/seoul/17-8.json',r=>{
     if(!offline)return r.continue();
     blocked++;return r.abort()
   });
   const last=await depart('jaybus','자양동','잠실역',18);
   if(offline){
     await name('바로 도착');
     const leave=p.locator('.busPane button:has-text("원래 산책으로")');
     await leave.waitFor();await shot('offline');assert(blocked>0);
     await name('옆창 보기');await shot('offline-side');
     await name('앞창 보기');
     assert.match(await p.locator('.railStatus').innerText(),/잠실역 정류장 지도/);
     assert.deepEqual((await diary()).realLast,last);
     if(process.env.OFFLINE_ARRIVAL==='recover'){
       offline=false;
       await p.waitForSelector('.busPane',{state:'detached',timeout:25000});
       await shot('recovered');
       const d=await diary();assert(d.collection.includes('노을버스 자양동 → 잠실역 승차권'));
       assert(Math.hypot(d.realLast.x-17576,d.realLast.z-8395.4)<3.5)
     }else{
       await leave.tap();await p.waitForSelector('#osmCredit',{state:'hidden'});
       assert.deepEqual((await diary()).realLast,last);
       assert(!(await diary()).collection.includes('노을버스 자양동 → 잠실역 승차권'))
     }
     assert(errors.every(e=>e.includes('net::ERR_FAILED')),String(errors));
     console.log('PASS',url,'offline arrival',process.env.OFFLINE_ARRIVAL);return
   }
   await p.evaluate(()=>{
     const frames=[];let prev=performance.now();
     function tick(now){
       frames.push(now-prev);prev=now;
       if(document.querySelector('.busPane'))requestAnimationFrame(tick)
     }
     window.busFrames=frames;requestAnimationFrame(tick)
   });
   const metrics=async tag=>{
     const points=await p.evaluate(()=>window.busFrames.splice(0));
     const memory=await cdp.send('Runtime.getHeapUsage');
     const seconds=points.reduce((x,y)=>x+y,0)/1000;
     points.sort((a,b)=>a-b);
     console.log(tag,{seconds:+seconds.toFixed(1),fps:+(points.length/seconds).toFixed(1),p95:Math.round(points[Math.floor(points.length*.95)]),heapMiB:Math.round(memory.usedSize/1048576)})
   };
   await name('3배속');await p.waitForTimeout(4500);await shot('shops');
   await name('옆창 보기');await shot('side');await p.setViewportSize(tall);await shot('portrait');
   await name('앞창 보기');await shot('portrait-front');await p.setViewportSize(wide);
   await p.waitForFunction(()=>parseInt(document.querySelector('.busPane .railStatus span')?.textContent)<1860,null,{timeout:48000});
   await shot('bridge-sign');
   await p.waitForFunction(()=>parseInt(document.querySelector('.busPane .railStatus span')?.textContent)<1440,null,{timeout:48000});
   await shot('tower-sign');
   await p.waitForFunction(()=>parseInt(document.querySelector('.busPane .railStatus span')?.textContent)<1240,null,{timeout:96000});
   await metrics('강북');await shot('midspan');await tap('#openPhoto');await savePhoto('노을버스 앞창');
   await name('옆창 보기');await shot('river');await tap('#openPhoto');await savePhoto('노을버스 옆창');
   assert.deepEqual((await diary()).realLast,last);await name('앞창 보기');
   await p.waitForSelector('.busPane',{state:'detached',timeout:98000});
   await metrics('강남');await shot('arrival');const d=await diary();console.log('arrival',d.realLast);
   assert(Math.hypot(d.realLast.x-17576,d.realLast.z-8395.4)<3.5);
   assert(d.collection.includes('노을버스 자양동 → 잠실역 승차권'));assert.deepEqual(d.realCourses,[]);
   await tap('#openMenu');await name('여행 앨범');await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===2);await shot('album');
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');await shot('resume');
   assert.deepEqual((await diary()).realLast,d.realLast);
   await p.setViewportSize(tall);await depart('songpabus','잠실역','자양동',20);
   await name('3배속');await p.waitForTimeout(2900);await shot('night');await p.setViewportSize(wide);await name('옆창 보기');await shot('night-side');
   await name('바로 도착');await p.waitForSelector('.busPane',{state:'detached'});await shot('home');
   const a=await diary();assert(a.collection.includes('노을버스 잠실역 → 자양동 승차권'));
   assert(Math.hypot(a.realLast.x-16416.8,a.realLast.z-6423.8)<3.5);assert.deepEqual(a.realCourses,[]);
   assert.deepEqual(errors,[]);console.log('PASS',url,'touch, scenic ride, portrait, two photos, tickets, restore, return via skip')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
