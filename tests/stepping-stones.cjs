// Touch only, using the public entrances and the camera drag/joystick.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/stepping-stones',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1.35});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,270))});p.setDefaultTimeout(15000);
 const shot=async key=>{await p.waitForTimeout(250);await p.screenshot({path:dir+'/'+key+'.jpg',quality:94})};
 const cdp=await p.context().newCDPSession(p);
 const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
 await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:55000});
 await p.locator('.starts button').nth(2).tap();await p.tap('.courseList .main');
 await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForTimeout(650);
 const drag=async (v,h=0)=>{
  const start=v>0?140:694;
  await touch('touchStart',[start,182]);await touch('touchMove',[start+v,182+h]);await touch('touchEnd');await p.waitForTimeout(400)
 };
 const time=async h=>{
  await p.tap('#climateBtn');await p.getByRole('button',{name:h+'시',exact:true}).tap();
  await p.getByRole('button',{name:'이 풍경으로 걷기',exact:true}).tap();await p.waitForTimeout(750)
 };
 await time(18);
 const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
 const walk=async ms=>{
   await touch('touchStart',[x,y]);await touch('touchMove',[x,y-46]);await p.waitForTimeout(ms);await touch('touchEnd')
 };
 // Free walk initially faces down the street. Follow the bank, turn north,
 // then use the same heading for the entire crossing. No position override.
 await drag(505,-35.63);await walk(5400);
 await drag(-228.8);await shot('bank');
 await walk(2110);await shot('middle');await walk(1820);await shot('across');
 // pagehide persists the final in-game coordinates for an independent check.
 await p.reload();await p.waitForSelector('#loader',{state:'hidden',timeout:55000});
 const end=await p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
 console.log('on the far bank',end);
 assert(Math.abs(end.x-7529.5)<1.4&&end.z<2385.6,'did not reach the other side');
 await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
 await p.tap('#openMap');await p.waitForSelector('canvas[aria-label*="징검다리"]');await shot('map');
 assert.deepEqual(errors,[]);console.log('PASS · touch walk across Cheonggyecheon and resume',url)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
