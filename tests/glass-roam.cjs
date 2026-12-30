// Free movement using Chromium touch events. No route follower or coordinate changes.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/globe-roam',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const full=!!process.env.FULL,back=!!process.env.REVERSE;
 const wide={width:844,height:390},snow=!!process.env.SNOW;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:96000});
 const start=async id=>{
   if(full){
     await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(5).tap();
     const route=back?'왕십리 시계탑 → 꽃열차 → 신당':'신당 → 꽃열차 → 왕십리 시계탑';
     await btn(route).scrollIntoViewIfNeeded();await shot('map-start');await name(route)
   }else{await p.goto(url+'?street='+id);await ready()}
   await p.waitForSelector('#osmCredit',{timeout:85000});
   await tap('#climateBtn');await name((process.env.HOUR||18)+'시');if(snow)await name('눈');await name('이 풍경으로 걷기')
 };
 try{
   const cdp=await p.context().newCDPSession(p);
   const {glassShops}=await import('../site/dist/districts/glasswalk.js');
   const {restoreRoute}=await import('../site/dist/courseplan.js'),{wayStops}=await import('../site/dist/waystops.js');
   const {courses}=JSON.parse(fs.readFileSync(__dirname+'/../site/dist/assets/seoul/courses.json'));
   const path=restoreRoute(courses,{id:back?'globewalkback':'globewalk',from:5}),stops=wayStops(path);
   const startIndex=process.env.EAST?3:0;
   const shops=full?glassShops.slice():glassShops.slice(startIndex,startIndex+3);
   if(back)shops.reverse();
   await start(shops[0].key);
   await tap('#runBtn');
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

   const order=async(shop,j)=>{
     await shot(shop.key+'-door');await name(shop.title+' 구경하기');
     await name(shop.options[(j+1)%2]);await shot(shop.key+'-choice');
     await name('이 장식으로 정하기');await name('산책 계속하기');
     const d=await diary();
     assert.equal(d.glassTrain[shop.index],(j+1)%2);
     if(full){
       const {nearby,visitedStops,stopName}=d.realLast;
       console.log('visited',j+1,shop.title,'next',stopName,'detour',nearby?.title);
       assert(!nearby);assert.equal(stopName,shops[j+1]?.title);
       assert.deepEqual(visitedStops,shops.slice(0,j+1).map(q=>q.title))
     }
   };
   if(full)await shot('start');else await order(shops[0],0);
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
   const targets=[];
   const stretch=shops.map(site=>stops.find(s=>s.pin.title===site.title));
   if(full){
     stretch.unshift({anchor:path.points[0],step:1});
     stretch.push({anchor:path.points.at(-1),step:path.points.length-1})
   }
   for(let i=0;i<stretch.length-1;i++){
     const a=stretch[i],b=stretch[i+1];
     // Use the mapped turns as targets, never as player positions.
     const line=[a.anchor,...path.points.slice(a.step,b.step),b.anchor];
     for(let j=0;j<line.length;j++){
       const pt=line[j],prev=line[Math.max(0,j-1)],next=line[Math.min(line.length-1,j+1)];
       targets.push([...pt,'leg-'+i+'-'+j,Math.atan2(prev[0]-next[0],prev[1]-next[1])])
     }
     const shop=shops[full?i:i+1];if(!shop)continue;
     const {door:[x,z]}=shop;
     targets.push([x+(b.anchor[0]-x)*1.92/b.gap,z+(b.anchor[1]-z)*1.92/b.gap,shop.key,shop.angle])
   }
   for(const [tx,tz,key,face] of targets){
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
     const index=shops.findIndex(q=>q.key===key);if(index>=0)await order(shops[index],index);

   }
   if(full){
     await p.waitForSelector('#trail',{state:'hidden',timeout:4300});
     await shot('arrival');await tap('#openMap');await p.locator('.continuations button').first().waitFor();
     await shot('continuation');await name('계속 걷기')
   }
   const {times,mem}=await p.evaluate(()=>window.readPerf());
   const fps=times.length*1000/times.reduce((a,b)=>a+b);
   times.sort((a,b)=>a-b);
   console.log('browser frames',times.length,'fps',fps.toFixed(1),'p95',times[Math.floor(times.length*.95)].toFixed(1),'JS heap MiB',Math.floor(Math.min(...mem)),Math.ceil(Math.max(...mem)));
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');const restored=await here();
   assert(Math.hypot(restored.x-pos.x,restored.z-pos.z)<.02);
   await tap('#openMenu');await name('내 스노볼');await name('공방 목록');await shot('list');
   assert.equal((await diary()).glassTrain.filter(x=>x!=null).length,shops.length);
   assert.deepEqual(errors,[]);console.log('PASS',url,covered.toFixed(1),'m using touch only,',shops.length,'shops and resumed position')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
