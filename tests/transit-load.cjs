/* Throttle only the optional city detail layer. Loaded land and collision
   must remain usable both before and after the late layer is displayed. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:412,height:860},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const url=process.env.BASE_URL||'http://127.0.0.1:8945/';
  let release,attempts=0;
  const hold=new Promise(r=>release=r);
  const file='**/assets/seoul/transit.json';
  const map=async()=>{
   await p.tap('#openMap');
   const canvas=p.locator('canvas.stampmap');await canvas.waitFor();
   const title=await canvas.getAttribute('aria-label');await p.tap('#exit');return title
  };
  const start=async()=>{
   await p.goto(url+'?street=bukchon');await p.waitForSelector('#loader',{state:'hidden',timeout:55000});
   await p.waitForSelector('#osmCredit')
  };
  await p.route(file,async r=>{attempts++;await hold;await r.continue()});
  await start();assert.doesNotMatch(await map(),/버스/);assert.equal(attempts,1);
  await p.keyboard.down('w');await p.waitForTimeout(1350);
  const response=p.waitForResponse(file);release();await (await response).finished();
  await p.waitForTimeout(630);await p.keyboard.up('w');
  assert.match(await map(),/버스 · 안국선원/);
  await p.keyboard.down('w');await p.waitForSelector('#nearby.transit',{timeout:9000});await p.keyboard.up('w');
  await p.unroute(file);attempts=0;
  await p.route(file,async r=>{attempts++;await r.abort('connectionreset')});
  await start();await p.waitForTimeout(700);assert.equal(attempts,2);
  const fallback=await map();assert.match(fallback,/240m/);assert.doesNotMatch(fallback,/버스/);
  await p.unroute(file);await p.tap('#openMap');await p.locator('.starts button').first().tap();
  await p.tap('.courseList .main');await p.waitForSelector('#overlay',{state:'hidden'});
  await p.waitForTimeout(820);assert.match(await map(),/버스 · 안국선원/);
  assert.deepEqual(errors,[]);console.log('PASS · delayed overlay mid-walk, failed requests, base map, retry')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
