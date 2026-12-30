/* Touch input then follow across all five legs. No changes to the game,
   player coordinates, clock or animation frame scheduling. */
const {checkPreview,legs,distance}=require('./city-length.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-across';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1.4});
 const cdp=await p.context().newCDPSession(p);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=s=>p.screenshot({path:dir+'/'+s+'.jpg',quality:91});
 const tap=s=>p.locator(s).tap(),back=!!process.env.REVERSE;
 const weather=process.env.WEATHER;
 const choice=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 try{
   await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:65000});
   await p.locator('.starts button').nth(back?9:7).tap();await p.selectOption('.destination',back?'7':'9');
   await shot('plan');await checkPreview(p);
   await tap('.depart');await p.waitForSelector('#trail');
   if(weather){
     const snow=weather==='snow';assert(snow||weather==='rain');
     await tap('#climateBtn');await choice(snow?'18시':'22시');await choice(snow?'겨울':'여름');
     await choice(snow?'눈':'비');await choice('이 풍경으로 걷기');await p.waitForTimeout(650);
     await shot(weather+'-start')
   }
   const r=await p.locator('#joystick').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
   const drag=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x,y,id:0}]:[]});
   await drag('touchStart',y);await drag('touchMove',y-42);await p.waitForTimeout(940);await shot('joystick');await drag('touchEnd');
   await tap('#runBtn');await tap('#trail');
   const start=Date.now(),stamps=legs.slice();
   if(back)stamps.reverse();
   await p.evaluate(()=>{
     let prev;window.acrossFrames=[];
     const sample=t=>{if(prev)window.acrossFrames.push(t-prev);prev=t;requestAnimationFrame(sample)};
     requestAnimationFrame(sample)
   });
   let previous,stuck=0,last=-1,next=0,lastCount=-1,finished=false;
   for(let i=0;Date.now()-start<3000000;i++){
     await p.waitForTimeout(3250);
     const d=await state(),{realLast:q,realCourses:legs}=d,elapsed=Date.now()-start;
     assert.deepEqual(legs,stamps.slice(0,legs.length));
     const moved=previous?Math.hypot(previous.x-q.x,previous.z-q.z):999;
     stuck=moved<.01?stuck+1:0;previous=q;
     if(elapsed>=next||legs.length!==last||stuck>1){
       const frames=await p.evaluate(()=>{
         const f=window.acrossFrames.splice(0).sort((a,b)=>a-b);
         return [Math.round(f.length*10000/f.reduce((a,b)=>a+b,0))/10,Math.round(f[Math.floor(f.length*.95)]),f.filter(n=>n>100).length];
       });
       const heap=await cdp.send('Runtime.getHeapUsage'),label=String(i).padStart(4,'0');
       const info={label,sec:Math.round(elapsed/1000),x:+q.x.toFixed(1),z:+q.z.toFixed(1),step:q.step,legs,frames,heapMB:Math.round(heap.usedSize/1048576)};
       console.log(JSON.stringify(info));fs.appendFileSync(dir+'/samples.jsonl',JSON.stringify(info)+'\n');
       await shot(label);next=elapsed+19600;last=legs.length
     }
     if(legs.length===5){finished=true;break}
     assert(stuck<4,'no movement for 13 seconds');assert.deepEqual(errors,[])
   }
   assert(finished);await p.waitForSelector('#trail',{state:'hidden'});await shot('arrival');
   const d=await state();assert.deepEqual(d.realCourses,stamps);assert(d.collection.includes((back?'잠실 → 홍대':'홍대 → 잠실')+' · '+distance));
   assert.deepEqual(errors,[]);console.log('PASS',url,distance,'in',Math.round((Date.now()-start)/1000),'s')
 }catch(e){await shot('error').catch(()=>{});console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
