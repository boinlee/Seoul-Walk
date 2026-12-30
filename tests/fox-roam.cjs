// Free movement using Chromium touch events. No route follower or coordinate changes.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/fox-roam',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const back=!!process.env.REVERSE;
 const wide={width:844,height:390},snow=!!process.env.SNOW;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:96000});
 try{
   const cdp=await p.context().newCDPSession(p);
   const {foxWalk,fox}=await import('../site/dist/districts/foxpath.js');
   const a=foxWalk(back?'foxeight':'foxwalk'),b=foxWalk(back?'foxwalkback':'foxeightback');
   await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(5).tap();
   const label=a.grove.labels[0]+' → '+fox.name;
   await btn(label).scrollIntoViewIfNeeded();await shot('map-start');await name(label);
   await p.waitForSelector('#trail',{timeout:70000});
   await tap('#climateBtn');await name((process.env.HOUR||18)+'시');
   if(snow){await name('겨울');await name('눈')}
   await name('이 풍경으로 걷기');await tap('#runBtn');
   // Check the read-only save after each turn. The map refreshes the save
   // and never starts the route guide. Touch input provides all motion.
   async function here(){
     await tap('#openMap');await btn('계속 걷기').waitFor();
     const v=(await diary()).realLast;await name('계속 걷기');
     return v
   }
   const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:
     [{x,y,id:0,radiusX:2,radiusY:2}]});
   let pos=await here(),covered=0;
   const turn=async angle=>{
     const amount=Math.atan2(Math.sin(angle),Math.cos(angle))/.0058;
     if(Math.abs(amount)<2)return;
     const x=422-amount*.5;await touch('touchStart',x,179);
     for(let j=1;j<=13;j++)await touch('touchMove',x+amount*j/13,179);
     await touch('touchEnd')
   };
   console.log('start',pos.x,pos.z,pos.yaw);
   const speed=(await p.locator('#runBtn').getAttribute('aria-pressed'))==='true'?11.2:4.28;
   const box=await p.locator('#joystick').boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2;

   await p.evaluate(()=>{
     const times=[],mem=[];
     let last;
     function tick(t){
       if(last)times.push(t-last);
       if(times.length%120===0&&performance.memory)mem.push(performance.memory.usedJSHeapSize/1048576);
       last=t;requestAnimationFrame(tick)
     }
     window.readPerf=()=>({times,mem});requestAnimationFrame(tick)
   });
   for(const walk of [a,b]){
     assert.equal(pos.id,walk.id);
     for(let i=1;i<walk.points.length;i++){
       const [tx,tz]=walk.points[i],key=walk.id+'-'+i;
       const face=Math.atan2(pos.x-tx,pos.z-tz);
       if(Math.abs(pos.yaw-face)>.04){await turn(face-pos.yaw);pos=await here()}
       for(let step=0;step<6;step++){
         const dx=tx-pos.x,dz=tz-pos.z,d=Math.hypot(dx,dz);
         if(d<.65)break;
         const c=Math.cos(pos.yaw),s=Math.sin(pos.yaw);
         await touch('touchStart',cx,cy);
         await touch('touchMove',cx+49*(c*dx-s*dz)/d,cy+49*(s*dx+c*dz)/d);
         try{await p.waitForTimeout(1000*d/speed)}finally{await touch('touchEnd')}
         await p.waitForTimeout(180);
         const next=await here();covered+=Math.hypot(next.x-pos.x,next.z-pos.z);pos=next;
         console.log(key,pos.x,pos.z,pos.yaw,'gap',Math.hypot(tx-pos.x,tz-pos.z))
       }
       await shot(key);assert(Math.hypot(tx-pos.x,tz-pos.z)<.9,key);
     }
     await p.waitForSelector('#trail',{state:'hidden',timeout:5500});
     await shot(walk.id+'-arrival');
     if(walk===a){
       await turn(Math.atan2(pos.x-fox.target[0],pos.z-fox.target[1])-pos.yaw);
       await shot('garden');await name(fox.button);await tap('.foxAction');
       await p.waitForTimeout(570);await shot('wish');await tap('#exitPhoto');
       await tap('#openMap');const link=p.locator('.continuations button').filter({hasText:b.title+' 방면'});
       await link.waitFor();await shot('continuation');await link.tap();await p.waitForSelector('#trail');
       const prev=pos;pos=await here();assert(Math.hypot(prev.x-pos.x,prev.z-pos.z)<.05)
     }
   }
   const {times,mem}=await p.evaluate(()=>window.readPerf());
   const fps=times.length*1000/times.reduce((a,b)=>a+b);
   times.sort((a,b)=>a-b);
   console.log('browser frames',times.length,'fps',fps.toFixed(1),'p95',times[Math.floor(times.length*.95)].toFixed(1),'JS heap MiB',Math.floor(Math.min(...mem)),Math.ceil(Math.max(...mem)));
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');const restored=await here();
   assert(Math.hypot(restored.x-pos.x,restored.z-pos.z)<.02);
   assert.equal((await diary()).collection.filter(q=>q.includes('별여우 산책 도장')).length,2);
   assert.equal((await diary()).foxStars,1);
   assert.deepEqual(errors,[]);console.log('PASS',url,covered.toFixed(1),'m using touch only, two walks, six crossings and resumed position')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
