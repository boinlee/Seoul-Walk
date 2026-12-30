/* First leg in real time. Only observe rendered frames and the saved diary. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-waypoint';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--enable-precise-memory-info']});
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1.35});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(24000);
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=async()=>{
   try{await p.waitForSelector('#loader',{state:'hidden',timeout:55000})}
   catch(e){console.error(await p.locator('#loader').innerText(),errors);await shot('loader-error');throw e}
 };
 const shot=key=>p.screenshot({path:dir+'/'+key+'.jpg',quality:94});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(2).tap();
 await p.selectOption('.destination','8');await shot('plan');
 assert.equal(await p.locator('.tripPath').innerText(),'청계천 → 을지로 → 성수');
 await tap('.depart');await p.waitForSelector('#trail');await tap('#runBtn');await tap('#trail');
 await p.evaluate(()=>{
   const frames=[],memory=[],data={frames,memory,stop:false};window.walkSample=data;
   let last=0,check=0;
   function frame(t){
     if(last)frames.push(t-last);last=t;
     if(t>=check){check=t+5000;memory.push(Math.round(performance.memory.usedJSHeapSize/1048576))}
     if(!data.stop)requestAnimationFrame(frame)
   }
   requestAnimationFrame(frame)
 });
 const started=Date.now();
 const passed=p.waitForFunction(()=>JSON.parse(localStorage.getItem('wander.v2')).realCourses.includes('2-5'),null,{timeout:145000,polling:150});
 await p.waitForTimeout(4800);await shot('start');await p.waitForTimeout(31000);await shot('midpoint');
 await passed;
 const elapsed=(Date.now()-started)/1000;
 const sample=await p.evaluate(()=>{
   const data=window.walkSample;data.stop=true;
   const {frames,memory}=data,n=frames.length;
   const fps=(n*1000/frames.reduce((a,b)=>a+b,0)).toFixed(1);
   frames.sort((a,b)=>a-b);
   return {fps,median:Math.round(frames[Math.floor(n/2)]),p95:Math.round(frames[Math.floor(n*.95)]),long:frames.filter(f=>f>=100).length,frames:n,memory}
 });
 await shot('arrival');await p.waitForTimeout(2800);await tap('#trail');
 assert.match(await p.locator('#routeName').innerText(),/성수/);
 assert.match(await p.locator('#follow').innerText(),/따라 걷기/);
 await tap('#openMap');await name('코스 전체');await shot('next');
 assert.equal(await p.locator('.tripProgress .upcoming').innerText(),'성수');
 await p.reload();await ready();
 await p.getByText(/마지막 위치에서 이어 걷기.*성수/).tap();await p.waitForSelector('#trail');
 await tap('#openMap');assert.equal(await p.locator('.tripProgress .upcoming').innerText(),'성수');
 await shot('restored');await name('안내 종료');const book=await diary();
 assert.deepEqual(book.realCourses,['2-5']);assert.equal(book.realLast.id,undefined);
 assert.deepEqual(book.realVisited,[2,5]);assert.deepEqual(errors,[]);
 console.log('PASS · 813 m, continued past Euljiro, restored next leg, kept partial stamps',url,elapsed,JSON.stringify(sample))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
