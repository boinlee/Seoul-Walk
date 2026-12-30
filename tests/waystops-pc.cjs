/* Keyboard input then uninterrupted in-game follow mode. No coordinate or time overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/waystops-pc',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const key='saemunan';
   await p.goto(url+'?street='+key);await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   await p.waitForSelector('#trail');await p.click('#climateBtn');await click('18시');await click('이 풍경으로 걷기');
   await p.keyboard.down('w');await p.waitForTimeout(860);await p.keyboard.up('w');await shot('start');
   await p.keyboard.press('m');await click('코스 전체');
   await p.selectOption('.wayStops','서울역사박물관 앞');await shot('course');await click('계속 걷기');
   const start=Date.now();
   await p.click('#runBtn');await p.click('#trail');
   for(const m of [2000,1900,1800,1750,1700,1660,1620,1580,1550,1510,1480,1450,1420,1380,1340,1300,1270]){
     await p.waitForFunction(m=>{
       const s=document.querySelector('#routeName').textContent.match(/([.\d]+) (k?m)$/);
       return s&&Number(s[1])*(s[2]==='km'?1000:1)<=m
     },m,{timeout:45000});
     const q=(await saved()).realLast;assert.equal(q.id,key);
     console.log((Date.now()-start)/1000,m,Math.round(q.x),Math.round(q.z),q.step);
     await shot('to-'+m)
   }
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast.nearby);
   await shot('branch');await p.waitForTimeout(3700);await shot('plaza');
   await p.waitForFunction(()=>!JSON.parse(localStorage.getItem('wander.v2')).realLast.nearby,null,{timeout:23000});
   await p.waitForTimeout(2900);await shot('car');
   const q=(await saved()).realLast;console.log('at museum',q);
   assert.match(await p.locator('#nearby').innerText(),/전차/);
   await p.click('#nearby');await p.waitForTimeout(750);await shot('photo');await p.click('#exitPhoto');
   await p.click('#trail');await p.waitForTimeout(2500);await shot('rejoin');
   await p.waitForFunction(i=>JSON.parse(localStorage.getItem('wander.v2')).realLast.step>i,q.step,{timeout:25000});
   await shot('continued');assert.deepEqual((await saved()).realCourses,[]);
   assert.deepEqual(errors,[]);console.log('PASS',url,key,(Date.now()-start)/1000)
 }catch(e){await shot('error');console.error(errors,(await saved())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
