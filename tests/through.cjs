/* Actual mobile controls on the public build. No game script changes or clock acceleration. */
const {checkPreview,distance}=require('./city-length.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-through';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
 const portrait={width:412,height:860},wide={width:844,height:390};
 const p=await browser.newPage({viewport:portrait,hasTouch:true,isMobile:true,deviceScaleFactor:1.35});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(20000);
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const start=i=>p.locator('.starts button').nth(i).tap();
 const select=i=>p.selectOption('.destination',String(i));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:55000});
 const shot=async key=>{await p.waitForTimeout(280);await p.screenshot({path:dir+'/'+key+'.jpg',quality:94})};
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const route='홍대 → 광화문 → 청계천 → 을지로 → 성수 → 잠실';
 await p.goto(url+'?map=seoul');await ready();await start(7);await shot('choices');
 assert.equal(await p.locator('.destination option').count(),10);
 await select(9);await shot('plan');
 assert.equal(await p.locator('.tripPath').innerText(),route);
 await checkPreview(p);
 await select('');assert(await p.locator('.depart').isHidden());
 await start(9);await select(7);assert.equal(await p.locator('.tripPath').innerText(),route.split(' → ').reverse().join(' → '));
 await start(7);await select(9);await p.setViewportSize(wide);await shot('landscape');
 await tap('.depart');await p.waitForSelector('#trail');
 await p.keyboard.down('w');await p.waitForTimeout(2400);await p.keyboard.up('w');await shot('walk');
 await tap('#openMap');await name('코스 전체');await shot('route');
 assert.equal(await p.locator('.tripProgress .upcoming').innerText(),'광화문');
 await p.setViewportSize(portrait);await shot('progress');await name('계속 걷기');
 const cdp=await p.context().newCDPSession(p);
 const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
 const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
 await touch('touchStart',[x,y]);await touch('touchMove',[x,y-44]);await p.waitForTimeout(1850);await touch('touchEnd');
 await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
 const before=(await diary()).realLast;assert.equal(before.id,'via/7/1/2/5/8/9');
 await p.reload();await ready();
 await p.getByText(/마지막 위치에서 이어 걷기.*잠실/).tap();await p.waitForSelector('#trail');
 const resume=(await diary()).realLast;
 assert.equal(resume.id,before.id);assert.equal(resume.step,before.step);assert(Math.hypot(resume.x-before.x,resume.z-before.z)<.12);
 await shot('resume');await tap('#openMap');await name('코스 전체');
 await select(0);await name('내 주변');assert(await p.locator('.depart').isHidden());
 await name('안내 종료');assert(!(await diary()).realLast.id);assert.deepEqual((await diary()).realCourses,[]);
 await tap('#openMap');await start(2);await select(5);await tap('.depart');await p.waitForSelector('#trail');
 assert.equal((await diary()).realLast.id,'2-5');
 assert.deepEqual(errors,[]);console.log('PASS ·',distance,'preview, reverse, walk, restore, cancel, direct route',url)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
