/* Keyboard input then uninterrupted in-game follow mode. No coordinate or time overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/sinchon-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const back=!!process.env.REVERSE,key=back?'sinchonback':'sinchon';
   await p.goto(url+'?street='+key);await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   await p.waitForSelector('#trail');await p.click('#climateBtn');await click(back?'20시':'18시');await click('이 풍경으로 걷기');
   await p.keyboard.down('w');await p.waitForTimeout(790);await p.keyboard.up('w');await shot('start');
   await p.keyboard.press('m');await click('코스 전체');
   if(!back)await p.selectOption('.wayStops','오월서림');
   await shot('course');await click('계속 걷기');
   const start=Date.now(),cdp=await p.context().newCDPSession(p),heap=[];
   await p.evaluate(()=>{
     const samples=[];let prev;
     function tick(t){
       if(prev)samples.push(t-prev);
       prev=t;requestAnimationFrame(tick)
     }
     requestAnimationFrame(tick);window.walkFrames=samples
   });
   await p.click('#runBtn');await p.click('#trail');
   for(const m of [1110,1052,980,915,870,849,826,812,781,741,671,632,550,490,402,330,285,218,154,101,55,19]){
     await p.waitForFunction(m=>{
       const s=document.querySelector('#routeName').textContent.match(/([.\d]+) (k?m)$/);
       return s&&Number(s[1])*(s[2]==='km'?1000:1)<=m
     },m,{timeout:24000});
     const q=(await saved()).realLast;assert.equal(q.id,key);
     console.log((Date.now()-start)/1000,m,Math.round(q.x),Math.round(q.z),q.step);await shot('to-'+m);
     heap.push(Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576));
     if(!back&&m===812){
       await p.waitForFunction(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes('오월서림'));
       await p.waitForTimeout(1000);await shot('bookstore');
       assert.match(await p.locator('#nearby').innerText(),/책방/);
       await p.click('#nearby');await shot('hello');await p.keyboard.press('Escape');await p.click('#trail')
     }
   }
   await p.waitForSelector('#trail',{state:'hidden'});await p.waitForTimeout(600);await shot('arrival');
   const d=await saved();assert.deepEqual(d.realCourses,[]);assert.deepEqual(errors,[]);
   assert(d.collection.includes((back?'이대 옷장길 → 신촌':'신촌 → 이대 옷장길')+' · 대학가 산책 도장'));
   const frames=await p.evaluate(()=>{
     const f=window.walkFrames.sort((a,b)=>a-b);
     return {count:f.length,fps:(f.length*1000/f.reduce((a,b)=>a+b,0)).toFixed(1),p95:Math.round(f[Math.floor(f.length*.95)]),long:f.filter(n=>n>=100).length}
   });
   console.log('PASS',url,key,(Date.now()-start)/1000,frames,heap)
 }catch(e){await shot('error');console.error(errors,(await saved())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
