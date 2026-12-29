/* End-to-end browser check. No request interception or changes to game state. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const dir=process.env.SHOTS||'/tmp/seoul-street-ui',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:412,height:860},deviceScaleFactor:1.35,hasTouch:true,isMobile:true});
  const errors=[],tiles=new Set();
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',res=>{
    const path=new URL(res.url()).pathname;
    if(path.includes('/assets/seoul/')&&res.ok())tiles.add(path);
    if(res.status()>=400&&path!=='/favicon.ico')errors.push(path+' '+res.status())
  });
  const shot=async name=>{await p.waitForTimeout(290);await p.screenshot({path:dir+'/'+name+'.jpg',quality:93})};
  const tap=s=>p.locator(s).tap(),text=t=>p.locator('#content').getByText(t,{exact:true}).tap();
  const ready=async()=>{await p.waitForSelector('body[data-ready=true]',{timeout:55000});await p.waitForSelector('#loader',{state:'hidden'})};
  const atlas=async()=>{await tap('#openMap');await tap('.realLink');await p.waitForSelector('.starts button')};
  const go=async i=>{
    await p.locator('.starts button').nth(i).tap();await tap('.courseList .main');
    await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForSelector('#osmCredit');await p.waitForTimeout(420)
  };
  await p.goto(url);await ready();await atlas();await shot('map');await go(4);
  await tap('#talkBtn');await p.waitForSelector('.reply button');await shot('talk');
  await p.locator('.reply button').first().tap();await text('산책 계속하기');
  await tap('#climateBtn');await text('18시');await text('가을');await text('이 풍경으로 걷기');
  await shot('ikseon');
  const cdp=await p.context().newCDPSession(p);
  const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
  const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
  await touch('touchStart',[x,y]);await touch('touchMove',[x,y-44]);await p.waitForTimeout(2200);
  await shot('ikseon-walk');await p.waitForTimeout(2350);
  await touch('touchStart',[x,y-44],[240,390]);await touch('touchMove',[x,y-44],[267,375]);await touch('touchEnd');
  await shot('ikseon-lane');await tap('#openMap');await go(5);await tap('#climateBtn');await text('22시');
  await text('여름');await text('이 풍경으로 걷기');await shot('euljiro');
  await p.setViewportSize({width:860,height:412});await shot('landscape');
  await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
  await p.setViewportSize({width:412,height:860});await atlas();await p.locator('.starts button').first().tap();
  await p.locator('.course').first().tap();await p.waitForSelector('#trail');
  await tap('#runBtn');await tap('#trail');
  await p.waitForFunction(()=>document.getElementById('district').textContent.includes('📷'),null,{timeout:18000});
  await tap('#trail');await shot('photo-point');await tap('#openPhoto');await tap('#shutter');await text('앨범에 담기');
  await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto');
  await p.reload();await ready();await tap('#openMenu');await text('산책 수첩');
  assert.match(await p.locator('#content').innerText(),/골목 사진 1\/10/);
  await text('여행 앨범');await p.waitForSelector('.albumGrid button');await shot('album');
  await tap('#exit');await atlas();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#trail');
  await shot('resume');await tap('#return');
  assert(tiles.size>=4);assert.deepEqual(errors,[]);console.log('PASS',url,tiles.size,'map requests, dialogue, touch, rain, photo, album and resume')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
