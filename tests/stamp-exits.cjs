// Both short walks continue from the garden without changing position.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const dir=process.env.SHOTS||'/tmp/stamp-exits',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1.55});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(13500);
 const shot=async n=>{await p.waitForTimeout(310);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap();
 const ready=async()=>{await p.waitForSelector('#loader',{state:'hidden',timeout:75000});await p.waitForSelector('#osmCredit')};
 const last=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
 const back=!!process.env.REVERSE;
 const id=back?'stampoffice':'stampstation';
 try{
   await p.goto(url+'?street=stampgarden');await ready();
   await tap('#openMap');await p.waitForSelector('.continuations');
   const start=await last();
   await p.locator('.continuations button').filter({hasText:back?'숲 우체국 앞':'뚝섬역'}).tap();
   await p.waitForSelector('#trail');const route=await last();
   assert.equal(route.id,id);assert(Math.hypot(start.x-route.x,start.z-route.z)<.01);
   await tap('#runBtn');await tap('#trail');await p.waitForTimeout(2800);await shot('moving');
   await p.waitForSelector('#trail',{state:'hidden',timeout:44000});await shot('end');
   await tap('#openMap');await p.waitForSelector('.continuations');
   await shot('handoff');
   await p.locator('.continuations button').filter({hasText:back?'성동교 북단':'서울숲호수'}).tap();
   assert.equal((await last()).id,back?'kitewalkback':'forest');
   await p.goto(url+'?street='+id);await ready();await p.waitForSelector('#trail');
   assert.equal((await last()).id,id);assert.deepEqual(errors,[]);
   console.log('PASS',url,id,'continuous start, onward walk, direct link')
 }catch(e){await shot('error');console.error(errors,await last());throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
