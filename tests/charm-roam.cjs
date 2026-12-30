// Free movement using Chromium touch events. No route follower or coordinate changes.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/sc-roam',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   if(process.env.HANBOK){
     // Isolate the costume fixture in a fresh, disposable browser context.
     await p.addInitScript(()=>{const d=JSON.parse(localStorage.getItem('wander.v2')||'{}');d.style='hanbok';localStorage.setItem('wander.v2',JSON.stringify(d))})
   }
   await start('catrecord');if(process.env.HANBOK)assert.equal((await diary()).style,'hanbok');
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

   const trade=async(nameText,item,shotName)=>{
     await name(nameText+' 구경하기');await name(item);
     await shot(shotName);await name('산책 계속하기')
   };
   await trade('강의실 레코드','새벽 고양이','cat');
   if(process.env.INTERRUPT){
     await p.setViewportSize({width:390,height:844});
     const before=await here();await shot('walking');
     await tap('#openMenu');await name('내 인형 상자');await name('뒷모습 찍기');
     await touch('touchStart',294,391);
     for(let i=1;i<=18;i++)await touch('touchMove',294-12*i,391+4*i);
     await touch('touchEnd');await shot('rotated');
     await p.goto(url+'?map=seoul');await ready();
     await p.getByText(/마지막 위치에서 이어 걷기/).tap();
     await p.waitForSelector('#osmCredit');await shot('restored');
     const next=await here();
     for(const k of ['x','z','yaw','pitch'])assert(Math.abs(next[k]-before[k])<.0001,k+' changed on resume');
     assert.deepEqual(errors,[]);console.log('PASS portrait touch drag, leave during photo and resume',url);return
   }
   async function portrait(style,back,photo){
     const before=await here();
     await tap('#openMenu');await name('내 인형 상자');await name(back?'뒷모습 찍기':'인형 안고 찍기');
     await shot(photo);
     await tap('#toggleHero');await shot(photo+'-hide');await tap('#toggleHero');
     await p.setViewportSize({width:390,height:844});await shot(photo+'-tall');
     await tap('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(style));
     await name('앨범에 담기');await tap('#exitPhoto');await p.setViewportSize(wide);
     const next=await here();
     for(const k of ['x','z','yaw','pitch'])assert(Math.abs(next[k]-before[k])<.0001,k+' changed')
   }
   await portrait('새벽 고양이',true,'back');
   if(process.env.SHORT){await portrait('새벽 고양이',false,'front');assert.deepEqual(errors,[]);console.log('PASS costume, two poses');return}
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
    [2896.3,3690.9,'flower',-2.012],[2907,3695.7,'corner',-1.99],
    [2917.87,3700.61,'street',-1.99],[2919.11,3696.93,'comic',-.394],
    [2924.5,3703.6,'crossing',-2.01],[2943.5,3711.8,'row',-1.984],
    [2977.8,3728,'bakery',-2.0],[2990.8,3734.1,'record',-1.965],
    [3005.6,3739.58,'guitar',-1.926],[3006.9,3735.33,'counter',-.442]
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
     if(key==='comic')await trade('파랑 만화방','딸기 토끼','bunny');

   }
   const {times,mem}=await p.evaluate(()=>window.readPerf());
   const fps=times.length*1000/times.reduce((a,b)=>a+b);
   times.sort((a,b)=>a-b);
   console.log('browser frames',times.length,'fps',fps.toFixed(1),'p95',times[Math.floor(times.length*.95)].toFixed(1),'JS heap MiB',Math.floor(Math.min(...mem)),Math.ceil(Math.max(...mem)));
   await trade('하교 기타','눈송이 곰','bear');
   await portrait('눈송이 곰',false,'front');
   await p.reload();await ready();assert.equal((await diary()).charm,'눈송이 곰');
   await tap('#openMenu');await name('내 인형 상자');await shot('partial');
   assert.equal(await p.locator('.toyShelf .plushTile').count(),3);
   await tap('#exit');await tap('#openMenu');await name('여행 앨범');
   const grid=p.locator('.albumGrid button');await grid.nth(1).waitFor();assert.equal(await grid.count(),2);
   await shot('album');
   assert.deepEqual(errors,[]);console.log('PASS',url,covered.toFixed(1),'m, three counters and two poses using touch only')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
