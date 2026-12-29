/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/redroad-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   await p.goto(url+'?street=redroad');await ready();await time(18);await shot('entrance');
   assert(!(await diary()).collection.includes('레드로드 공연 티켓'));
   await walk(2280,-1);await shot('stage');
   await name('거리 공연 보기');await shot('concert');
   await name('기타 연주 듣기');
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('wander.v2')).collection.includes('레드로드 공연 티켓'));
   const a=(await diary()).realLast;
   console.log('Approach',a);assert(Math.hypot(a.x-2331.26,a.z-3734.12)>3);
   await shot('performer');await name('거리 공연 보기');await name('연주 멈추기');
   await time(22);await name('거리 공연 보기');await name('기타 연주 듣기');
   await name('거리 공연 보기');await name('공연 사진 찍기');await shot('photo');
   await p.setViewportSize(tall);await shot('portrait');
   const slider=await p.locator('#zoom').boundingBox();
   assert(slider.x>tall.width*.75&&slider.y>0&&slider.x+slider.width<=tall.width);
   await p.touchscreen.tap(slider.x+slider.width/2,slider.y+slider.height*.43);
   assert(Number(await p.locator('#zoom').inputValue())>1);await shot('zoomed');
   await tap('#toggleHero');await shot('solo');await savePhoto('홍대 레드로드');
   assert.equal((await diary()).collection.filter(s=>s==='레드로드 공연 티켓').length,1);
   await tap('#openMap');await p.waitForSelector('canvas[aria-label*="홍대 레드로드 사진"]');await shot('map');await tap('#exit');
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
   await p.waitForTimeout(490);await shot('resume');await name('거리 공연 보기');
   await p.getByRole('button',{name:'기타 연주 듣기'}).waitFor();await tap('#exit');
   await tap('#openMenu');await name('산책 수첩');await p.getByText('홍대 레드로드 ✓',{exact:true}).scrollIntoViewIfNeeded();
   await shot('journal');await name('여행 앨범');await p.waitForSelector('.albumGrid button');await shot('album');
   assert.match(await p.locator('.albumGrid').innerText(),/기타 버스킹/);
   await tap('#exit');await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   assert.deepEqual(errors,[]);console.log('PASS',url,'touch approach, play, stop, photo, map, resume, journal, return')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
