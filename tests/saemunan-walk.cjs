/* Keyboard input then uninterrupted in-game follow mode. No coordinate or time overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/saemunan-pc',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(20000);
 const shot=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:94});
 const click=t=>p.getByRole('button',{name:t,exact:true}).click();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 try{
   const back=!!process.env.REVERSE,key=back?'saemunanback':'saemunan';
   await p.goto(url+'?street='+key);await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   await p.waitForSelector('#trail');await p.click('#climateBtn');await click('18시');await click('이 풍경으로 걷기');
   await p.waitForTimeout(600);await shot('start');
   await p.keyboard.down('w');await p.waitForTimeout(810);await p.keyboard.up('w');
   await p.keyboard.press('m');await click('코스 전체');await shot('route');await click('계속 걷기');
   const start=Date.now();
   await p.click('#runBtn');await p.click('#trail');
   const cdp=await p.context().newCDPSession(p),heap=[];
   for(const m of [2050,1850,1720,1610,1530,1500,1470,1450,1430,1410,1390,1360,1310,1250,1180,1000,823,692,657,624,607,574,533,425,311,127,35]){
     await p.waitForFunction(m=>{
       const s=document.querySelector('#routeName').textContent.match(/([.\d]+) (k?m)$/);
       return s&&Number(s[1])*(s[2]==='km'?1000:1)<=m
     },m,{timeout:60000});
     heap.push(Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576));
     const q=(await saved()).realLast;assert.equal(q.id,key);
     console.log((Date.now()-start)/1000,m,Math.round(q.x),Math.round(q.z),q.step);
     await shot('to-'+m)
   }
   await p.waitForSelector('#trail',{state:'hidden',timeout:22000});await p.waitForTimeout(500);await shot('arrival');
   const q=await saved();
   assert(q.collection.includes((back?'광화문 → 서대문역':'서대문역 → 광화문')+' · 새문안길 산책 도장'));
   assert.equal(q.realLast.id,undefined);assert.deepEqual(q.realCourses,[]);
   assert.deepEqual(errors,[]);console.log('PASS',url,key,(Date.now()-start)/1000,'s',heap)
 }catch(e){await shot('error');console.error(errors,(await saved())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
