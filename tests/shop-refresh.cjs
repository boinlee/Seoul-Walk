/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/shop-refresh',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844};
 const p=await browser.newPage({viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(14000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 const shot=async n=>{await p.waitForTimeout(375);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const cdp=await p.context().newCDPSession(p);
 const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
 async function forward(prompt){
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x,y-48]);
   try{await p.getByRole('button',{name:prompt,exact:true}).waitFor({timeout:7200})}
   finally{await touch('touchEnd')}
   await p.waitForTimeout(450)
 }

 // Finish the transit request with the shop dialog open. This causes
 // previously built street blocks to be replaced during the conversation.
 let release;
 const readyToSend=new Promise(r=>release=r);
 await p.route('**/assets/seoul/transit.json*',async r=>{
   const response=await r.fetch();await readyToSend;await r.fulfill({response})
 });
 try{
   const arrived=p.waitForResponse(r=>r.url().includes('/transit.json'),{timeout:60000});
   await p.goto(url+'?street=maybooks');await ready();await p.waitForSelector('#osmCredit');
   await forward('책방 구경하기');await name('책방 구경하기');await shot('before');
   release();await arrived;await p.waitForTimeout(2100);await shot('refreshed');
   await name('책방에 들어가기');await p.getByText('골목으로 나가기').waitFor({timeout:6500});
   await shot('inside');await forward('책 펼치기');await name('책 펼치기');await name('책 덮기');
   await tap('#return');await p.waitForSelector('#osmCredit');await shot('back');
   await name('책방 구경하기');await name('책방에 들어가기');await p.getByText('골목으로 나가기').waitFor();
   assert.deepEqual(errors,[]);console.log('PASS',url,'delayed transit, one tap entry, reading, exit and return')
 }catch(e){console.error(errors,e);await shot('error');throw e}
 finally{release();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
