/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/namyeong-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(14000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 const shot=async n=>{await p.waitForTimeout(375);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const time=async h=>{
  await tap('#climateBtn');await name(h+'시');await name('이 풍경으로 걷기');await p.waitForTimeout(650)
 };
 const cdp=await p.context().newCDPSession(p);
 const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
 const walk=async (ms,d)=>{
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x,y+d*46]);await p.waitForTimeout(ms);await touch('touchEnd')
 };
 async function savePhoto(title){
   await tap('#shutter');await p.waitForSelector('#shot');
   assert((await p.locator('#modalTitle').innerText()).includes(title));await shot(title);
   await name('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto')
 }
 try{
   await p.goto(url+'?street=namyeong');await ready();
   await time(18);await shot('sunset');await walk(1730,-1);await shot('approach');
   await name('전동차 사진 찍기');await shot('frame');await p.setViewportSize(tall);await shot('portrait');
   await savePhoto('남영역 철길');await p.setViewportSize(wide);
   const first=(await diary()).realLast;console.log('Bridge',first);
   assert(Math.hypot(first.x-6338.2,first.z-5342.6)>3);
   await tap('#openMap');await p.waitForSelector('canvas[aria-label*="남영역 철길 사진"]');await shot('map');await tap('#exit');
   await time(22);await shot('night');
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
   await p.waitForTimeout(620);await shot('restored');
   assert.equal(await p.locator('#nearby.bridgeView').count(),0);
   await tap('#openMenu');await name('산책 수첩');await p.getByText('남영역 철길 ✓',{exact:true}).scrollIntoViewIfNeeded();await shot('journal');
   await name('여행 앨범');await p.waitForSelector('.albumGrid button');await shot('album');
   assert.match(await p.locator('.albumGrid').innerText(),/불 켜진 전동차/);
   await tap('#exit');await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   assert.deepEqual(errors,[]);console.log('PASS ·',url,'Namyeong touch walk, photo, map, resume, journal, return')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
