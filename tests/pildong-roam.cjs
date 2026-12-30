// Free movement using Chromium touch events. No route follower or coordinate changes.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/pd-roam',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},snow=!!process.env.SNOW;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:96000});
 const start=async id=>{
   await p.goto(url+'?street='+id);await ready();await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR||18)+'시');if(snow)await name('눈');await name('이 풍경으로 걷기')
 };
 try{
   const cdp=await p.context().newCDPSession(p);
   await start('boriflora');await tap('#runBtn');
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

   const trade=async(nameText,item,shotName)=>{
     await name(nameText+' 들르기');await name(item);await name('이 장면 담기');
     await shot(shotName);await name('산책 계속하기')
   };
   await trade('필동 들꽃집','분홍 튤립','flower');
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
   const targets=[
    [8482,3190.3,'flowerlane',-3.105],[8484.97,3272,'letters',-3.105],
    [8486.3,3310,'corner',-3.105],[8495.8,3312.9,'cross',-1.63],
    [8499.2,3363.4,'paper',-3.055],[8500.6,3403.9,'lanterns',-3.1],
    [8499.2,3448.8,'lastturn',-3.18],[8489.59,3448.8,'counter',1.571]
   ];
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

   }
   const {times,mem}=await p.evaluate(()=>window.readPerf());
   const fps=times.length*1000/times.reduce((a,b)=>a+b);
   times.sort((a,b)=>a-b);
   console.log('browser frames',times.length,'fps',fps.toFixed(1),'p95',times[Math.floor(times.length*.95)].toFixed(1),'JS heap MiB',Math.floor(Math.min(...mem)),Math.ceil(Math.max(...mem)));
   await trade('느티 만화책방','책방 고양이','last');
   await p.reload();await ready();await tap('#openMenu');await name('산책 수첩');
   await name('보리의 첫 배달  ·  2/6');await shot('partial');
   assert.deepEqual((await diary()).bori,[null,null,null,null,1,1]);
   assert.deepEqual(errors,[]);console.log('PASS',url,covered.toFixed(1),'m, two stops and partial book using touch only')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
