/* Unmodified game. Walk from the summit trailhead to the photograph marker
   on the city wall trail, using a phone joystick and camera drag. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/summit-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const glb=p.waitForResponse(r=>r.url().endsWith('/palgakjeong.glb')&&r.ok(),{timeout:65000});
   await p.goto(url+'?street=namsan');await ready();await glb;
   await time(18);await shot('sunset');await p.setViewportSize(tall);await time(22);await shot('night');
   await p.setViewportSize(wide);await p.waitForTimeout(420);await walk(1330,1);await shot('back');
   await name('팔각정 사진 찍기');await shot('frame');await p.setViewportSize(tall);await shot('portrait');
   await savePhoto('남산팔각정');await p.setViewportSize(wide);
   const first=(await diary()).realLast;console.log('Pavilion',first);
   assert(Math.hypot(first.x-7737.54,first.z-4246.11)>2.8);
   await tap('#openMap');await p.waitForSelector('canvas[aria-label*="남산 봉수대 사진"]');await shot('map');await tap('#exit');
   await time(18);
   await touch('touchStart',[178,240]);await touch('touchMove',[602,167]);await touch('touchEnd');
   await walk(4940,-1);await shot('beacon');await name('봉수대 사진 찍기');
   await shot('beacon-frame');await savePhoto('남산 봉수대');
   const end=(await diary()).realLast;console.log('Beacon',end);
   assert(Math.hypot(end.x-7731.9,end.z-4220.3)<4.26);
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
   await p.waitForTimeout(620);await shot('restored');
   assert.equal(await p.locator('#nearby.bridgeView').count(),0);
   await tap('#openMenu');await name('산책 수첩');await p.getByText('남산 봉수대 ✓',{exact:true}).scrollIntoViewIfNeeded();
   await p.getByText('남산팔각정 ✓',{exact:true}).waitFor();await shot('journal');
   await name('여행 앨범');await p.waitForSelector('.albumGrid button');await shot('album');
   const album=await p.locator('.albumGrid').innerText();assert.match(album,/다섯 연기 굴뚝/);assert.match(album,/처마 위 서울타워/);
   await tap('#exit');await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   assert.deepEqual(errors,[]);console.log('PASS ·',url,'Namsan touch walk, 2 photos, map, resume, journal, return')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
