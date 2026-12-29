/* Use the touch joystick to reach the bus stop by Bukchon, then ride to
   Seongsu. Ordinary production UI, no injected game state or faster clock. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/walk-bus';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:412,height:860},hasTouch:true,isMobile:true,deviceScaleFactor:1.35});
 const shot=async n=>{await p.waitForTimeout(240);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 try{
  p.setDefaultTimeout(17000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const tap=s=>p.locator(s).tap(),text=t=>p.getByRole('button',{name:t,exact:true}).tap();
  const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:55000});
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
  await p.goto(url+'?map=seoul');await ready();
  await p.locator('.starts button').first().tap();await p.locator('.course').filter({hasText:'익선동'}).tap();
  await p.waitForSelector('#trail');await tap('#openMap');await shot('nearby');
  assert.match(await p.locator('canvas.stampmap').getAttribute('aria-label'),/버스 · 안국선원/);
  await tap('#exit');
  const cdp=await p.context().newCDPSession(p);
  const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
  const joy=await p.locator('#joystick').boundingBox(),x=joy.x+joy.width/2,y=joy.y+joy.height/2;
  await touch('touchStart',[x,y]);await touch('touchMove',[x,y-46]);
  await p.waitForTimeout(3600);await shot('walk');
  await p.waitForSelector('#nearby.transit',{timeout:5500});await touch('touchEnd');await shot('stop');
  await tap('#nearby.transit');await p.waitForSelector('.boarding .stops');
  assert.match(await p.locator('#modalTitle').innerText(),/안국선원/);
  await text('성수');await shot('portrait');await text('계속 걷기');
  assert.equal((await saved()).realLast.id,'0-4');
  await tap('#nearby.transit');await p.setViewportSize({width:844,height:390});
  await text('성수');await shot('landscape');await text('성수에서 내리기');
  await p.waitForSelector('#overlay',{state:'hidden',timeout:30000});
  await p.waitForFunction(()=>document.querySelector('#district').innerText.includes('성수'));
  await shot('arrived');const data=await saved();
  assert(!data.realLast.id);assert.equal(data.realLast.from,8);assert.deepEqual(data.realCourses,[]);
  assert.deepEqual(data.realVisited,[0,8]);assert(data.collection.includes('성수행 버스 승차권'));
  await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
  await p.waitForSelector('#osmCredit');await tap('#openMenu');await text('산책 수첩');
  await p.getByText('성수행 버스 승차권',{exact:true}).scrollIntoViewIfNeeded();await shot('ticket');
  assert.deepEqual(errors,[]);console.log('PASS ·',url,'touch joystick, stop, cancel, ride, stamp safety and reload')
 }catch(err){await shot('error');throw err}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
