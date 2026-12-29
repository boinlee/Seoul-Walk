/* Chromium rendering and input checks for the real streets. FAST_STEPS adds
   simulation ticks between rendered frames. It never assigns player positions. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const dir=process.env.SHOTS||'/tmp/seoul-streets',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
const errors=[];
const fast=Number(process.env.FAST_STEPS||1);
const touch=process.env.MOBILE==='1',linked=process.env.LINKED==='1';
const courses=process.env.COURSES||'0-4 4-2 2-5 7-6 8-9';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
 const p=await browser.newPage({viewport:touch?{width:412,height:860}:{width:1120,height:684},hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?1.35:1});
 const cdp=await p.context().newCDPSession(p);
 const finger=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,160));console.error(errors.at(-1))}});
 p.setDefaultTimeout(20000);
 await p.route('**/game.js',async r=>{
   const file=await r.fetch();
   const body=(await file.text()).replace('move(dt);updateCamera(dt)',`
     if(window.extraSteps&&extra?.following&&!data.tab&&!data.photo){
       for(let i=1;i<window.extraSteps;i++)move(.08)
     }
     move(dt);updateCamera(dt)`);
   await r.fulfill({response:file,body:body+'\nwindow.qa={pos,diary,time,yaw:()=>yaw,room:()=>room,space:()=>extra,stats:()=>[renderer.info.render.calls,renderer.info.render.triangles,renderer.info.memory.geometries,renderer.info.memory.textures,...(extra?.counts||[])]};'});
 });
 const shot=async n=>{await p.waitForTimeout(180);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const click=async s=>touch?s.tap():s.click();
 const hit=s=>click(p.locator(s));
 const open=async()=>{
   await hit('#openMap');
   if(await p.locator('.realLink').isVisible())await hit('.realLink');
   await p.waitForSelector('.starts button')
 };
 const ready=async()=>{
   await p.waitForSelector('body[data-ready=true]',{timeout:40000});await p.waitForSelector('#loader',{state:'hidden'});
   await p.evaluate(()=>Object.assign(qa.time,{mode:'fixed',minutes:1068,weather:0,season:2}))
 };
 await p.goto(url);await ready();
 const names=['북촌','광화문','청계천','남산','익선동','을지로','한강','홍대','성수','잠실'];
 const coords=()=>p.evaluate(()=>[qa.pos.x,qa.pos.z,qa.yaw()]);
 const origin=await coords();
 if(touch){
   await hit('#openMap');await shot('map');await hit('.realLink');await p.waitForSelector('.starts button');await shot('atlas');
   await click(p.locator('.starts button').nth(5));await hit('.courseList .main');await p.waitForSelector('#osmCredit',{state:'visible'});
   await p.waitForTimeout(480);await shot('touch-start');
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   const first=await coords();await finger('touchStart',[x,y]);await finger('touchMove',[x,y-47]);await p.waitForTimeout(1350);
   await finger('touchStart',[x,y-47],[286,415]);await finger('touchMove',[x,y-47],[245,424]);await p.waitForTimeout(520);
   await shot('touch-walk');await finger('touchEnd');
   const [a,c,d]=await coords();
   assert(Math.hypot(first[0]-a,first[1]-c)>2&&Math.abs(first[2]-d)>.08);
   console.log('touch',first,[a,c,d]);await open();await shot('atlas-here');
   await p.setViewportSize({width:860,height:412});await shot('landscape-atlas');
   await hit('#exit');await shot('landscape');await hit('#return');
   assert.deepEqual(await coords(),origin);
   await p.setViewportSize({width:412,height:860});await p.reload();await ready();await open();
   await click(p.getByText(/마지막 위치에서 이어 걷기/));await p.waitForSelector('#osmCredit');const resumed=await coords();
   assert(Math.hypot(resumed[0]-a,resumed[1]-c)<.1);console.log('resumed',resumed);await hit('#return');
 }
 for(const pair of courses.split(' ')){
   const [from,to]=pair.split('-').map(Number);
   await open();await click(p.locator('.starts button').nth(from));
   if(linked){
     await p.selectOption('.destination',String(to));await shot(pair+'-plan');
     await hit('.depart')
   }else await click(p.locator('.course').filter({hasText:names[to]}));
   await p.waitForSelector('#trail');
   await p.waitForFunction(()=>qa.space()?.route?.to!==undefined);
   if(!(await p.evaluate(()=>document.getElementById('runBtn').getAttribute('aria-pressed')==='true')))await hit('#runBtn');
   await p.waitForTimeout(520);await shot(pair+'-start');
   if(!touch){
     const before=await coords();await p.keyboard.down('w');await p.waitForTimeout(1050);await p.keyboard.up('w');
     const [a,b]=await coords();console.log('keyboard',pair,Math.hypot(before[0]-a,before[1]-b).toFixed(2),'m');
   }
   await hit('#trail');await p.waitForTimeout(1000);await shot(pair+'-walk');
   if(touch){
     await p.setViewportSize({width:860,height:412});await shot('landscape-route');
     await p.setViewportSize({width:412,height:860});await shot('portrait-route')
   }
   await p.evaluate(n=>{window.extraSteps=n},fast);
   const {length,legs,stops}=await p.evaluate(()=>qa.space().route);
   console.log('stops',pair,stops.join(' → '),length);
   let stage=0;
   let checkpoint=0,stuck=0,previous=Infinity,peak=[0,0,0,0,0,0,0,0];
   while(true){
     await p.waitForTimeout(330);
     const [remaining,following,done,stats,x,z]=await p.evaluate(()=>[qa.space().remaining,qa.space().following,!qa.space().route,qa.stats(),qa.pos.x,qa.pos.z]);
     peak=peak.map((q,i)=>Math.max(q,stats[i]));
     if(done)break;
     if(linked){
       const leg=await p.evaluate(()=>qa.space().leg);
       if(leg>stage){
         stage=leg;
         console.log('via',pair,stage,names[stops[leg]],Math.round(remaining),stats.join('/'));
         const earned=await p.evaluate(()=>qa.diary.realCourses);
         assert(legs.slice(0,leg).every(l=>earned.includes(l.id)));
         await shot(pair+'-via'+leg)
       }
     }
     if(Math.abs(remaining-previous)<.015)stuck++;else stuck=0;
     if(!following||stuck>25){await shot(pair+'-stuck');throw Error('stalled '+JSON.stringify([pair,x,z,remaining,following,stats]))}
     if(1-remaining/length>checkpoint/6){
       console.log('course',pair,Math.round(remaining),stats.join('/'));await shot(pair+'-p'+checkpoint);checkpoint++
     }
     previous=remaining
   }
   await p.evaluate(()=>window.extraSteps=1);
   await shot(pair+'-arrival');console.log('complete',pair,length,peak.join('/'));
   assert(await p.evaluate(()=>document.getElementById('trail').hidden));
   if(linked){
     const {realCourses,realVisited,realLast,collection}=await p.evaluate(()=>qa.diary);
     assert(!realLast.id);assert(legs.every(l=>realCourses.includes(l.id)));
     assert(stops.every(i=>realVisited.includes(i)));
     if(legs.length>1)assert(collection.some(item=>item.startsWith(names[from]+' → '+names[to]+' · ')))
   }
 }
 await hit('#return');assert.deepEqual(await coords(),origin);assert.deepEqual(errors,[]);
 console.log('OK',await p.evaluate(()=>[qa.diary.realCourses,qa.diary.realVisited]));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
