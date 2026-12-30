// Touch events only. Read progress from ordinary map saves after each turn.
// No injected game code or state, no route-following button or clock changes.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/eulji-stick';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const {marketTrail}=await import('../site/dist/districts/bangsan-data.js');
 const {connect,restoreRoute}=await import('../site/dist/courseplan.js');
 const {courses}=require('../site/dist/assets/seoul/courses.json');
 const pair=process.env.PAIR||(process.env.SAMIL?'2-5':'');
 const [from,to]=pair.split('-').map(Number);
 const street=process.env.STREET;
 assert(!street||!pair,'use one of STREET or PAIR');
 const city=street?restoreRoute(courses,{from:Number(process.env.DISTRICT),id:street}):pair&&connect(courses,from,to);
 if(street)assert(city?.grove,'supply a local STREET and DISTRICT');
 const path=city?city.points:marketTrail;
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1.65});
 const cdp=await p.context().newCDPSession(p);
 const tap=s=>p.locator(s).tap(),shot=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:94});
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:0}]});
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 p.setDefaultTimeout(12000);
 try{
   await p.goto(url+(street?'?street='+encodeURIComponent(street):city?'?map=seoul':'?street=bangsan'));await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   if(street){
     await p.waitForSelector('#trail');await tap('#openMap');
     if(!await p.locator('.wayStops').isVisible())await p.getByRole('button',{name:'코스 전체',exact:true}).tap();
     if(await p.locator('.wayStops').isVisible())await p.selectOption('.wayStops','');
     await p.getByRole('button',{name:'계속 걷기',exact:true}).tap();
   }else if(city){
     await p.locator('.starts button').nth(from).tap();await p.selectOption('.destination',String(to));await tap('.depart')
   }
   await p.waitForSelector('#trail');await tap('#runBtn');
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   const confirm=async()=>{
     await tap('#openMap');await p.getByRole('button',{name:'계속 걷기',exact:true}).waitFor();const q=await read();
     await p.getByRole('button',{name:'계속 걷기',exact:true}).tap();
     await p.waitForSelector('#overlay',{state:'hidden'});
     assert.equal(q.id,city?city.id:'bangsan');return q
   };
   // Sample only while touching the joystick, excluding screenshots and
   // the map reads between bends. Do not touch the game loop or its clock.
   const sample=process.env.FRAMES&&await p.evaluateHandle(()=>{
     let previous,request;
     const times=[],stick=document.getElementById('joystick');
     const frame=t=>{
       if(previous!==undefined)times.push(t-previous);
       previous=t;request=requestAnimationFrame(frame)
     };
     const stop=()=>{cancelAnimationFrame(request);previous=undefined};
     stick.addEventListener('pointerdown',()=>{stop();request=requestAnimationFrame(frame)});
     for(const event of ['pointerup','pointercancel'])window.addEventListener(event,stop,true);
     return ()=>{
       stop();times.sort((a,b)=>a-b);
       return {intervals:times.length,seconds:times.reduce((a,b)=>a+b,0)/1000,
         p95:times[Math.floor(times.length*.95)],max:times.at(-1),over100:times.filter(x=>x>=100).length}
     }
   });
   const heaps=[];
   const heap=async()=>{if(sample)heaps.push(Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576))};
   let q=await confirm(),total=0;
   await heap();
   const start=Date.now();
   const corner=!!process.env.MARKET,red=!!process.env.RED;
   const end=red?path.findIndex(([x,z])=>x===2482.9&&z===3682.3):
     corner?path.findIndex(([x,z])=>x===8755.5&&z===2573.3):
     city?path.length-2:path.findIndex(([a,b])=>a===8609.7&&b===2562.4);
   assert(street?end>0:end>20);
   for(let i=1;i<=end;i++){
     const [u,v]=path[i];
     let tries=0;
     while(Math.hypot(u-q.x,v-q.z)>.82){
       assert(++tries<=4,'walk stuck at bend '+i);
       const yaw=Math.atan2(q.x-u,q.z-v),delta=wrap(yaw-q.yaw);
       // A drag on the scene turns the camera. Avoid HUD and joystick.
       if(tries===1&&Math.abs(delta)>.038){
         const amount=delta/.0058,origin=422-amount/2;
         await touch('touchStart',origin,152);
         for(let j=1;j<=5;j++)await touch('touchMove',origin+amount*j/5,152);
         await touch('touchEnd');q=await confirm()
       }
       const a=wrap(yaw-q.yaw),distance=Math.hypot(q.x-u,q.z-v);
       const old=q;
       await touch('touchStart',x,y);
       await touch('touchMove',x-Math.sin(a)*47,y-Math.cos(a)*47);
       await p.waitForTimeout(Math.max(28,distance/11.2*1000-9));
       await touch('touchEnd');await p.waitForTimeout(90);
       if(street||red||i>=15||i%4===1||(!city&&i<=5))await shot(i+'-'+tries);
       q=await confirm();
       total+=Math.hypot(q.x-old.x,q.z-old.z);
       console.log(i,tries,q.step,Math.round(total),q.x.toFixed(2),q.z.toFixed(2),Math.hypot(u-q.x,v-q.z).toFixed(2));
       assert.deepEqual(errors,[])
     }
     await heap();assert(q.step>=i,'did not reach '+i)
   }
   assert(q.step>end);
   if(city&&!corner&&!red){
     const [u,v]=path.at(-1),a=wrap(Math.atan2(q.x-u,q.z-v)-q.yaw);
     await touch('touchStart',x,y);
     await touch('touchMove',x-Math.sin(a)*47,y-Math.cos(a)*47);
     await p.waitForSelector('#trail',{state:'hidden',timeout:15000});
     await touch('touchEnd');await shot('arrival');
     const data=await p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
     if(street){
       assert(data.collection.includes(city.grove.labels[0]+' → '+city.title+' · '+city.grove.area+' 산책 도장'));
       assert.deepEqual(data.realCourses,[])
     }else assert.deepEqual(data.realCourses,[city.id]);
     assert.equal(data.realLast.id,undefined);
     assert(Math.hypot(data.realLast.x-u,data.realLast.z-v)<1.85);
     total+=Math.hypot(data.realLast.x-q.x,data.realLast.z-q.z);
     assert.deepEqual(errors,[])
   }
   assert(total>(red?570:corner?1020:city?city.length*.955:815));
   if(sample){
     const stats=await sample.evaluate(readStats=>readStats());
     assert(stats.intervals>0);await heap();
     console.log('Joystick frame intervals (ms)',{...stats,heapMiB:heaps})
   }
   console.log('PASS',url,street||pair||'bangsan',red?'past Hongdae Red Road':corner?'to Euljiro 33-gil':'','touch only',total.toFixed(2),'m',end,'waypoints',(Date.now()-start)/1000,'s')
 }catch(e){await shot('error');console.log(await read(),errors);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
