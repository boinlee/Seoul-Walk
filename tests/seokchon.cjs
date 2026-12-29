/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/seokchon-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const asset=p.waitForResponse(r=>r.url().endsWith('/jamsil.glb')&&r.ok(),{timeout:60000});
   await p.goto(url+'?street=jamsil');await ready();await asset;
   await time(18);await shot('sunset');
   await walk(1680,-1);await shot('at-rail');await name('분수 빛 고르기');await shot('choice');
   await name('여름 비취');await shot('mint');await p.setViewportSize(tall);await shot('mint-portrait');
   await savePhoto('달빛 분수');await p.setViewportSize(wide);
   const first=(await diary()).realLast;console.log('Water',first);
   assert(Math.hypot(first.x-17854.36,first.z-8858.92)>3);
   assert.equal((await diary()).fountain,1);
   await time(22);await name('분수 빛 고르기');await name('벚꽃 분홍');await shot('pink');await tap('#exitPhoto');
   await walk(1680,1);await shot('back');await walk(4820,0,1);await shot('tower');
   await name('타워 사진 찍기');await p.setViewportSize(tall);await shot('tower-portrait');
   await savePhoto('롯데월드타워');const second=(await diary()).realLast;console.log('Tower',second);
   assert(Math.hypot(second.x-17837.2,second.z-8847.1)<6.8);
   await tap('#openMap');await p.waitForSelector('canvas[aria-label*="롯데월드타워 사진"]');await shot('map');await tap('#exit');
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
   await p.waitForTimeout(580);await shot('restored');assert.equal((await diary()).fountain,0);
   assert.equal(await p.locator('#nearby.bridgeView').count(),0);
   await tap('#openMenu');await name('산책 수첩');await p.getByText('달빛 분수 ✓',{exact:true}).scrollIntoViewIfNeeded();
   await p.getByText('롯데월드타워 ✓',{exact:true}).waitFor();await shot('journal');
   await name('여행 앨범');await p.waitForSelector('.albumGrid button');await shot('album');
   const album=await p.locator('.albumGrid').innerText();assert.match(album,/여름 비취/);assert.match(album,/하늘로 열린 두 날개/);
   await tap('#exit');await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   assert.deepEqual(errors,[]);console.log('PASS ·',url,'Seokchon touch walk, fountain, tower, 2 photos, map, journal, resume, return')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
