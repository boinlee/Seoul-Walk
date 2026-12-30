/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/lightcourt',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 try{
   await p.goto(url+'?street=lightcourt');await ready();await time(20);await shot('entry');
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x,y-49]);
   try{
     await p.waitForTimeout(2150);await shot('passage');
     await p.getByRole('button',{name:'별빛 고르기'}).waitFor({timeout:8500});await p.waitForTimeout(2050)
   }finally{await touch('touchEnd')}
   await shot('fair');await name('별빛 고르기');await name('바다별');await shot('portrait');
   await p.setViewportSize(wide);await shot('sea');await savePhoto('을지로 빛마당 · 바다별');
   await name('별빛 고르기');await name('보랏빛 별');await shot('purple');await tap('#exitPhoto');
   await tap('#openMap');await shot('map');
   const q=(await diary()).realLast;
   assert(q.z>2470&&q.z<2478);assert((await diary()).landmarkPhotos.includes('을지로 빛마당'));
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await name('별빛 고르기');assert(await p.getByRole('button',{name:'보랏빛 별'}).evaluate(b=>b.classList.contains('selected')));
   assert.deepEqual(errors,[]);console.log('PASS',url,'light market walk, colour, photos and reload',q);
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
