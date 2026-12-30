// Play a rainy evening through public controls. No camera, player, clock,
// weather or storage writes outside the game. Use BEFORE=1 on 9809669.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-rainwalk';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const pc=!!process.env.PC,before=!!process.env.BEFORE;
 const tall={width:360,height:760},wide={width:844,height:390},desktop={width:1280,height:720};
 const p=await browser.newPage(pc?{viewport:desktop}:{viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.7});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.stack));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1800))});
 p.setDefaultTimeout(14000);
 const tap=s=>p.locator(s)[pc?'click':'tap'](),btn=name=>p.getByRole('button',{name,exact:true}),name=t=>btn(t)[pc?'click':'tap']();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const shot=async id=>{await p.waitForTimeout(370);await p.screenshot({path:dir+'/'+id+'.jpg',quality:95})};
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const cdp=await p.context().newCDPSession(p);
 async function forward(wait){
   if(pc)await p.keyboard.down('w');
   else{
     const r=await p.locator('#joystick').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-47,id:0}]})
   }
   try{await wait()}finally{
     if(pc)await p.keyboard.up('w');
     else await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   }
 }
 async function fits(){
   if(before)return;
   const overflow=await p.locator('#modal').evaluate(m=>[m.scrollWidth-m.clientWidth,m.scrollHeight-m.clientHeight]);
   assert(overflow[0]<=1&&overflow[1]<=1,'climate panel scroll '+overflow)
 }
 try{
   await p.goto(url+'?street=euljiprint');await ready();
   await tap('#climateBtn');await name('22시');await name('여름');await name('비');await shot('menu-tall');await fits();
   await name('이 풍경으로 걷기');await p.waitForTimeout(850);await shot('lane');
   if(!before)assert.equal(await p.locator('#district').textContent(),'을지 활판 골목');
   if(!pc)await p.setViewportSize(wide);
   await shot('lane-wide');await tap('#climateBtn');
   if(!before)await name('벚꽃');
   await shot('menu-wide');await fits();await name('이 풍경으로 걷기');await shot('blossom');
   const here=(await saved()).realLast;
   await forward(async()=>{
     await p.waitForTimeout(2220);await shot('on-foot');
     await btn('활판소 구경하기').waitFor({timeout:16500})
   });
   await p.waitForTimeout(300);await shot('door');
   // Street positions are persisted at four-second intervals.
   await p.waitForTimeout(4200);const arrived=(await saved()).realLast;
   const metres=Math.hypot(here.x-arrived.x,here.z-arrived.z);console.log('Euljiro',metres);assert(metres>38&&metres<52);
   await name('활판소 구경하기');await name('인쇄소에 들어가기');await p.getByText('골목으로 나가기').waitFor();
   await shot('inside');await tap('#return');await p.waitForSelector('#osmCredit');await shot('outside');
   await tap('#openPhoto');await shot('portrait');await tap('#toggleHero');await shot('no-walker');
   await tap('#toggleHero');await tap('#shutter');await p.waitForSelector('#shot');await name('앨범에 담기');
   await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto');
   await p.goto(url+'?map=seoul');await ready();
   await p.getByText(/마지막 위치에서 이어 걷기/)[pc?'click':'tap']();await p.waitForSelector('#osmCredit');await shot('restored');
   const d=await saved();assert.equal(d.climate.weather,1);assert.equal(d.climate.minutes,1320);
   assert(Math.hypot(d.realLast.x-arrived.x,d.realLast.z-arrived.z)<.5);
   if(!before)assert.equal(d.umbrella,1);
   await tap('#climateBtn');await name('맑음');
   if(!before)assert.equal(await btn('벚꽃').count(),0);
   await name('이 풍경으로 걷기');await shot('dry');
   await tap('#climateBtn');await name('비');if(!before)await name('소다');await name('이 풍경으로 걷기');
   await shot('soda');
   await tap('#openMap');await p.locator('.starts button').nth(7)[pc?'click':'tap']();
   await p.selectOption('.destination','9');await tap('.depart');await p.waitForSelector('#trail');
   if(!before){
     await tap('#climateBtn');await name('귤빛');await name('이 풍경으로 걷기');
     assert.equal((await saved()).umbrella,3)
   }
   await shot('hongdae');await tap('#runBtn');await tap('#trail');
   const start=(await saved()).realLast;
   const times=await p.evaluate(()=>new Promise(resolve=>{
     const frames=[];let prev;
     function go(t){if(prev)frames.push(t-prev);prev=t;
       if(frames.length===600)return resolve(frames);requestAnimationFrame(go)}
     requestAnimationFrame(go)
   }));
   await tap('#trail');await shot('red-road');
   const q=(await saved()).realLast;
   assert(Math.hypot(q.x-start.x,q.z-start.z)>48);
   console.log('Hongdae',q.step,Math.round(600000/times.reduce((a,b)=>a+b,0)*10)/10,'rAF/s, p95',Math.round(times.sort((a,b)=>a-b)[569]),'ms, >100ms',times.filter(v=>v>100).length);
   if(!pc)await p.setViewportSize(tall);
   await tap('#openMenu');await name('산책 수첩');await name('여행 앨범');await p.waitForSelector('.albumGrid button');await shot('album');
   if(!before)assert.match(await p.locator('.albumGrid').innerText(),/을지 활판 골목/);
   assert.deepEqual(errors,[]);console.log('PASS',url,pc?'keyboard':'touch','rain, indoor, photo, return, weather, follow')
 }catch(e){await shot('error').catch(()=>{});console.error(errors,e);throw e}finally{await browser.close()}
})().catch(()=>{process.exitCode=1})
