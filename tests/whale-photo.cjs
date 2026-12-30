// Check the theatre from a fresh browser with no location or clock overrides.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/whale-photo',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844},pc=!!process.env.PC;
 const p=await browser.newPage(pc?{viewport:{width:1200,height:730}}:{viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(12000);
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))});
 const hit=l=>pc?l.click():l.tap(),tap=s=>hit(p.locator(s)),press=name=>hit(p.getByRole('button',{name,exact:true}));
 const shot=async name=>{await p.waitForTimeout(430);await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 try{
   const walk=!!process.env.WALK;
   await p.goto(url+'?street='+(walk?'ilgam':'orca'));await ready();
   if(walk){
     assert(!pc);
     await p.waitForSelector('#trail');await tap('#runBtn');await shot('approach');
     const cdp=await p.context().newCDPSession(p);
     const box=await p.locator('#joystick').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
     const touch=(type,dy,dx=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dy===undefined?[]:[{x:x+dx,y:y+dy,id:0}]});
     const confirm=async()=>{
       await tap('#openMap');await press('계속 걷기');
       await p.waitForSelector('#overlay',{state:'hidden'});
       const q=(await read()).realLast;
       assert.equal(q.id,'ilgam');
       return q
     };
     const {whale}=await import('../site/dist/districts/whalepath.js');
     const [u,v]=whale.spot,distance=q=>Math.hypot(q.x-u,q.z-v);
     await touch('touchStart',0);await touch('touchMove',-47);
     // Locator retries can sleep for half a second between checks. Observe
     // the interaction prompt on the next frame, with the stick still down.
     await p.waitForFunction(()=>{
       const n=document.getElementById('nearby');
       return !n.hidden&&n.textContent==='고래와 사진 찍기'
     },null,{polling:'raf',timeout:20000});
     await p.waitForTimeout(530);await touch('touchEnd');
     let q=await confirm();
     for(let i=0;i<3&&distance(q)>.8;i++){
       const a=Math.atan2(q.x-u,q.z-v)-q.yaw;
       await touch('touchStart',0);await touch('touchMove',-47*Math.cos(a),-47*Math.sin(a));
       await p.waitForTimeout(distance(q)*1000/11.2);
       await touch('touchEnd');q=await confirm()
     }
     console.log('joystick',q.id,q.x,q.z,'error (m)',distance(q).toFixed(2));
     assert(distance(q)<.9)
   }
   if(process.env.NIGHT){await tap('#climateBtn');await press('22시');await press('비');await press('이 풍경으로 걷기')}
   await shot('start');const origin=(await read()).realLast;
   await press('고래와 사진 찍기');await shot('stage');
   const stamp='건대입구역 고래극장 · 범고래 가족사진 도장';
   await tap('#shutter');await p.waitForSelector('#shot');await press('앨범에 담기');await tap('#exitPhoto');
   assert(!(await read()).collection.includes(stamp));
   await press('고래와 사진 찍기');await press('아기 고래 부르기');
   await p.waitForTimeout(1330);await shot('family');await tap('#toggleHero');await shot('pod');await tap('#toggleHero');
   if(!pc){await p.setViewportSize(tall);await shot('tall');await press('물방울 보내기');await p.waitForTimeout(1510);await shot('bubbles')}
   // A second burst must not reset the calf pose or the earned family stamp.
   await press('물방울 보내기');await tap('#shutter');await p.waitForSelector('#shot');await shot('save');await press('앨범에 담기');await tap('#exitPhoto');
   assert.equal(await p.locator('.whaleCall').count(),0);
   const d=await read();assert(d.landmarkPhotos.includes('건대입구역 고래극장'));
   assert.equal(d.collection.filter(s=>s===stamp).length,1);
   assert(Math.hypot(d.realLast.x-origin.x,d.realLast.z-origin.z)<.1);
   if(walk)await p.goto(url+'?street=orca');else await p.reload();
   await ready();assert((await read()).collection.includes(stamp));assert.deepEqual((await read()).landmarkPhotos,d.landmarkPhotos);
   await press('고래와 사진 찍기');await shot('restored');await tap('#exitPhoto');
   assert.deepEqual(errors,[]);console.log('PASS',url)
 }catch(e){console.error(errors);await shot('error');throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
