// Free movement using Chromium touch events. No route follower or coordinate changes.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/ss-roam',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},snow=!!process.env.SNOW;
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
   const sea=!!process.env.SEA;
   const {seaBays,seaStamp}=await import('../site/dist/districts/seabays.js');
   await start(sea?'rayprint':'stationwalk');
   if(sea)await tap('#runBtn');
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
   async function visit(b){
     await turn(b.angle-pos.yaw);pos=await here();
     await shot(b.key+'-counter');await name(b.title+' 구경하기');
     await name(b.goods.dialog[3+(b.sea%2)][0]);
     await shot(b.key+'-item');await name('산책 계속하기');
     pos=await here()
   }
   if(sea)await visit(seaBays[0]);
   // Walk around the staggered crossing, then back to the south pavement.
   const east=[
     [14341.6,5265.3,'gallery'],[14400.6,5287.4,'lights'],[14418.8,5298.6,'corner'],
     [14450.5,5311.1,'otterbrew'],[14461.4,5315.6,'kerb'],[14464.3,5322.1,'crossing'],
     [14490.2,5334,'return'],[14501.3,5330,'pavement'],[14574.1,5361.5,'arch'],
     [14573.3,5364,'jellyglow'],[14574.1,5361.5,'back'],[14694.6,5413.6,'print'],
     [14799,5458.3,'starbake']
   ].map(([x,z,n])=>[x,z,n,-1.965]);
   for(const [tx,tz,key,face] of sea?east:[
     [13696.1,5051.7,'alley',-.351],[13705.4,5026.3,'corner',-.351],
     [13734,5037.7,'clock',-1.95],[13776,5054.4,'leather',-1.95],
     [13819.19,5071.64,'rail',-1.95]
   ]){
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
     const b=sea&&seaBays.find(b=>b.key===key);if(b)await visit(b)
   }
   if(sea){
     assert((await diary()).collection.includes(seaStamp));
     assert(covered>490&&covered<565);
     assert.deepEqual(errors,[]);
     console.log('PASS',url,covered.toFixed(1),'m and four stops using touch only');return
   }
   await turn(-.354-pos.yaw);await shot('train');
   await name('모형 기차 출발시키기');await name('한강행');await name('기차와 사진 찍기');
   await shot('souvenir');await tap('#shutter');await name('앨범에 담기');await tap('#exitPhoto');
   assert((await diary()).collection.includes('성수역 작은 기차 · 한강행'));
   assert.deepEqual(errors,[]);console.log('PASS',url,covered.toFixed(1),'m with joystick and camera drag')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
