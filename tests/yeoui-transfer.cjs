// Ride to the eastern rack, then walk to the park and pick a city route.
// BEFORE=1 stops at the old map so that the same view can be compared.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/yeoui-transfer',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390};
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.5});
 p.setDefaultTimeout(15000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(490);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const choose=async (label,key)=>{
   const a=(await diary()).realLast;
   await p.locator('.continuations button').filter({hasText:label+' 방면'}).tap();
   await p.waitForSelector('#trail');const v=(await diary()).realLast;
   assert.equal(v.id,key);assert(Math.hypot(a.x-v.x,a.z-v.z)<.01)
 };
 try{
   await p.goto(url+'?street=bike');await ready();
   await tap('#climateBtn');await name('18시');await name('이 풍경으로 걷기');
   await p.waitForTimeout(650);
   const cdp=await p.context().newCDPSession(p),box=await p.locator('#joystick').boundingBox();
   const x=box.x+box.width/2,y=box.y+box.height/2;
   const touch=(type,dy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dy==null?[]:[{x,y:y+dy,id:0}]});
   await touch('touchStart',0);await touch('touchMove',-44);
   try{await p.getByRole('button',{name:'자전거 빌리기',exact:true}).waitFor({timeout:6500})}
   finally{await touch('touchEnd');await cdp.detach()}
   await name('자전거 빌리기');await name('물빛 민트');
   await p.getByRole('button',{name:/여의나루까지 타기/}).tap();
   await tap('#trail');await p.waitForTimeout(6400);await shot('ride');
   await p.setViewportSize(tall);
   await p.waitForSelector('#trail',{state:'hidden',timeout:82000});
   await shot('rack');assert((await diary()).collection.includes('물빛광장 → 여의나루 자전거 기념표'));
   await tap('#openMap');await shot('rack-map');
   if(process.env.BEFORE){assert.equal(await p.locator('.continuations').count(),0);return}
   await choose('여의도한강공원','narugate');
   if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
   await tap('#trail');await p.waitForTimeout(3900);await shot('walk');
   await p.waitForSelector('#trail',{state:'hidden',timeout:25000});
   await shot('park');
   const d=await diary();assert(d.collection.some(s=>s.includes('여의나루 대여소 → 여의도한강공원 · 나루 산책길 산책 도장')));
   await tap('#openMap');const links=p.locator('.continuations button');
   await links.first().waitFor();assert.equal(await links.count(),5);
   await p.locator('.continuations').scrollIntoViewIfNeeded();await shot('park-map');
   await choose('홍대','7-6');await tap('#trail');await p.waitForTimeout(4300);await shot('hongdae');
   const now=(await diary()).realLast;
   assert(Math.hypot(now.x-d.realLast.x,now.z-d.realLast.z)>15);
   assert.deepEqual(errors,[]);console.log('PASS',url,'ride, return, walk, stamp, five onward links, Hongdae departure')
 }catch(e){console.error(errors,(await diary())?.realLast);await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
