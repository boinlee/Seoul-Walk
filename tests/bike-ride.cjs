/* Real keyboard walk from a rental kiosk, guided ride with every frame using ordinary game collisions. No modifications to the game. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/bicycle-pc',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const north=!!process.env.NORTH;
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(20000);
 const shot=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:94});
 const click=t=>p.getByRole('button',{name:t,exact:true}).click();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 try{
   await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   await p.locator('.starts button').nth(north?9:6).click();await click(north?'잠실대교 북단 자전거':'서강 나루 자전거');
   await p.waitForSelector('#overlay',{state:'hidden'});
   await p.click('#climateBtn');await click('18시');await click('이 풍경으로 걷기');
   await p.waitForTimeout(620);await shot('west');
   if(!north)await p.keyboard.down('w');
   await p.getByText('자전거 빌리기',{exact:true}).waitFor({timeout:6500});await p.keyboard.up('w');
   await p.keyboard.press('e');await click('은행 노랑');await shot('rental');
   await p.getByRole('button',{name:north?/성수 강변까지 타기/:/여의나루까지 타기/}).click();await p.waitForSelector('#trail');
   await p.waitForTimeout(670);await shot('ride');
   assert.equal((await saved()).realLast.id,north?'cycle/6/3':'cycle/0/2');
   await p.keyboard.down('w');await p.waitForTimeout(330);await p.keyboard.up('w');
   await p.keyboard.press('m');await click('코스 전체');await shot('route');await click('계속 타기');
   await p.evaluate(()=>{
     const profile=window.profile={gaps:[]};let prev=performance.now();
     function sample(t){
       profile.gaps.push(t-prev);prev=t;
       if(!document.querySelector('#trail').hidden)requestAnimationFrame(sample)
     }
     requestAnimationFrame(sample)
   });
   const cdp=await p.context().newCDPSession(p),heap=[];
   await p.click('#trail');
   for(const m of north?[4380,4210,3950,3620,3400,3060,2800,2550,2350,2150,1920,1640,1420,1200,970,670,430,220,34]:[1200,980,760,590,531,507,475,435,421,310,143,87,25]){
     await p.waitForFunction(m=>{
       const value=document.querySelector('#routeName').lastChild.textContent.trim();
       return parseFloat(value)*(value.includes('km')?1000:1)<=m
     },m,{timeout:42000});
     heap.push(Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576));
     const last=(await saved()).realLast;console.log(m,last.id,last.step,Math.round(last.x),Math.round(last.z));await shot('remaining-'+m)
   }
   await p.waitForSelector('#dismount',{state:'hidden',timeout:12000});await p.waitForTimeout(430);await shot('arrival');
   const q=await saved();assert(q.collection.includes(north?'잠실대교 북단 → 성수 강변 자전거 기념표':'서강 나루 → 여의나루 자전거 기념표'));
   assert.equal(q.realLast.id,undefined);assert.deepEqual(q.realCourses,[]);
   const [u,v]=north?(await import('../site/dist/districts/northbank.js')).northDocks[0].door:[3039.13,6892.22];
   assert(Math.hypot(q.realLast.x-u,q.realLast.z-v)<.1);
   assert.deepEqual(errors,[]);
   console.log('PASS',url,{sampledMiB:heap},await p.evaluate(()=>{
     const {gaps}=window.profile;gaps.sort((a,b)=>a-b);
     return {frames:gaps.length,median:gaps[Math.floor(gaps.length/2)],p95:gaps[Math.floor(gaps.length*.95)]}
   }))
 }catch(e){await shot('error');console.error(errors,(await saved())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
