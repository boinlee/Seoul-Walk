/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/cycle-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const north=!!process.env.NORTH,approach=!!process.env.APPROACH;
   const ride=north?'잠실대교 북단 → 자양 둔치':'물빛광장 → 여의나루';
   await p.goto(url+'?street='+(north?approach?'hanwalk':'northbike':'bike'));
   await ready();await time(20);await shot('middle');
   if(north&&approach){
     await tap('#openMap');
     if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
     const stop='잠실대교 북단 자전거';
     await p.selectOption('.wayStops',stop);await shot('course');await name('계속 걷기');
     await tap('#runBtn');await walk(870,-1);await tap('#trail');
     await p.waitForFunction(key=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(key),stop,{timeout:127000});
     await p.waitForTimeout(730)
   }else if(!north)await walk(2260,-1);
   await shot('near');await name('자전거 빌리기');
   await name('물빛 민트');await shot('rental');
   if(north)assert.equal(await p.getByRole('button',{name:/여의나루까지 타기/}).count(),0);
   await p.getByRole('button',{name:north?/자양 둔치까지 타기/:/여의나루까지 타기/}).tap();
   await p.waitForSelector('#trail');await shot('mounted');await tap('#trail');await p.waitForTimeout(4100);
   await walk(260,-1);await shot('manual');
   assert((await p.locator('#follow').innerText()).includes('따라 타기'));
   await p.setViewportSize(tall);await shot('portrait');await tap('#openMap');await shot('map');
   await name('계속 타기');await tap('#openPhoto');await name('자전거 구도');await shot('photo');
   await name('반대편 구도');await shot('other-side');await savePhoto(ride+' · 물빛 민트 자전거');
   const old=(await diary()).realLast;
   assert.equal(old.id,north?'cycle/6/5':'cycle/1/2');assert.equal(old.from,north?9:6);assert(old.step>=2);
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 타기/).tap();
   await p.waitForSelector('#dismount');await shot('restored');
   assert((await p.locator('#follow').innerText()).includes('따라 타기'));
   assert(Math.hypot(old.x-(await diary()).realLast.x,old.z-(await diary()).realLast.z)<6);
   await tap('#trail');await p.waitForTimeout(10200);await shot('lamps');
   await p.setViewportSize(wide);await p.waitForTimeout(2900);await shot('bridge');
   await p.waitForSelector('#trail',{state:'hidden',timeout:88000});await shot('arrival');
   const item=ride+' 자전거 기념표';
   assert((await diary()).collection.includes(item));assert.equal((await diary()).paint,0);
   await name('자전거 빌리기');await name('동백 빨강');await p.getByRole('button',{name:north?/뚝섬 나루까지 타기/:/서강 나루까지 타기/}).tap();
   await tap('#trail');await p.waitForTimeout(1400);await tap('#dismount');await shot('returned');
   assert.equal((await diary()).realLast.id,undefined);assert.deepEqual((await diary()).collection.filter(s=>s.includes('자전거 기념표')),[item]);
   await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   assert.deepEqual((await diary()).realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'touch, manual override, album, reload, completed ride and early return')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
