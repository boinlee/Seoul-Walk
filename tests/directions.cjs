const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const dir=process.env.SHOTS||'/tmp/seoul-directions',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
 const p=await browser.newPage({viewport:{width:412,height:860},hasTouch:true,isMobile:true,deviceScaleFactor:1.35});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async name=>{await p.waitForTimeout(290);await p.screenshot({path:dir+'/'+name+'.jpg',quality:93})};
 const tap=s=>p.locator(s).tap();
 const nearby=async()=>{
   await p.waitForSelector('.mapModes button');
   assert.equal(await p.locator('.mapModes .selected').innerText(),'내 주변');
   assert.match(await p.locator('.atlasView canvas').getAttribute('aria-label'),/240m/)
 };
 const mode=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const memory=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
 const hint=()=>p.locator('#turnHint').innerText();
 await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:50000});
 await mode('출발지 확대');
 await p.locator('.starts button').nth(9).tap();
 assert.equal(await p.locator('.mapModes .selected').innerText(),'출발지 확대');
 assert.match(await p.locator('.courseList .main').innerText(),/석촌호수/);
 await p.locator('.starts button').nth(0).tap();await p.locator('.course').filter({hasText:'익선동'}).tap();
 await p.waitForSelector('#trail');await tap('#openMap');await nearby();await shot('start');
 assert.match(await p.locator('.atlasView canvas').getAttribute('aria-label'),/37 m 앞 오른쪽/);
 await mode('코스 전체');await shot('course');await mode('서울 전체');await shot('city');
 await mode('내 주변');await tap('#exit');
 assert.match(await hint(),/37 m 앞 오른쪽/);
 const cdp=await p.context().newCDPSession(p);
 const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
 const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
 await touch('touchStart',[x,y]);await touch('touchMove',[x,y-44]);await p.waitForTimeout(3550);await touch('touchEnd');
 await shot('walking');
 const remaining=parseInt(await hint());assert(remaining>12&&remaining<34);
 await tap('#openMap');await nearby();await shot('after');
 await p.setViewportSize({width:860,height:412});await shot('landscape');
 await p.setViewportSize({width:412,height:860});
 const before=await memory();assert.equal(before.id,'0-4');
 await mode('안내 종료');await p.waitForSelector('#trail',{state:'hidden'});
 const stopped=await memory();assert(!stopped.id);assert(stopped.x>before.x-1);
 await tap('#openMap');await nearby();
 assert.equal(await p.locator('.mapModes button').count(),2);
 await mode('계속 걷기');await p.waitForSelector('#overlay',{state:'hidden'});await tap('#return');
 await p.reload();await p.waitForSelector('#loader',{state:'hidden',timeout:50000});
 await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
 assert(await p.locator('#trail').isHidden());const resume=await memory();
 assert(Math.hypot(resume.x-stopped.x,resume.z-stopped.z)<.12);
 await tap('#openMap');await nearby();await p.locator('.starts button').nth(2).tap();
 await tap('.courseList .main');await p.waitForSelector('#overlay',{state:'hidden'});
 await tap('#openMap');await nearby();await shot('stream');
 await p.locator('.starts button').nth(4).tap();await p.locator('.course').filter({hasText:'북촌'}).tap();
 await p.waitForSelector('#trail');await tap('#openMap');await nearby();await shot('reverse');
 await mode('코스 전체');await shot('reverse-full');await mode('계속 걷기');
 await tap('#trail');await p.waitForTimeout(1100);await tap('#openMap');await nearby();
 await mode('안내 종료');await p.waitForSelector('#trail',{state:'hidden'});
 const stationary=await memory();await p.waitForTimeout(4400);
 const later=await memory();assert.equal(later.x,stationary.x);assert.equal(later.z,stationary.z);
 console.log('PASS · local street plan, heading, turn countdown, reverse route, stop in place and restore',url);
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
