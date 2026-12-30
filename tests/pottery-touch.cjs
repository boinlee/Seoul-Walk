/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/pottery-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(14000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 const shot=async n=>{await p.waitForTimeout(375);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const time=async h=>{
  await tap('#climateBtn');await name(h+'시');await name('이 풍경으로 걷기');await p.waitForTimeout(650)
 };
 const cdp=await p.context().newCDPSession(p);
 const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
 async function forward(prompt){
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x,y-48]);
   try{await p.getByRole('button',{name:prompt,exact:true}).waitFor({timeout:7200})}
   finally{await touch('touchEnd')}
   await p.waitForTimeout(450)
 }
 const last=async()=> (await diary()).realLast;
 const same=(a,b)=>assert(Math.hypot(a.x-b.x,a.z-b.z)<.1);
 async function print(n,re){
   await p.waitForSelector('#shutter');await p.waitForTimeout(850);await shot(n);
   await tap('#shutter');await p.waitForSelector('#shot');
   const title=await p.locator('#modalTitle').innerText();console.log(n,title);
   assert.match(title,re);await name('앨범에 담기');await tap('#exitPhoto')
 }
 async function travel(i,label){
   await tap('#openMap');await p.locator('.starts button').nth(i).tap();await name(label);
   await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForTimeout(720)
 }
 try{
   await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(0).tap();await name('북촌 달항아리 공방');
   await p.waitForSelector('#osmCredit');await time(18);await shot('front');
   const street=await last();await name('달항아리 구경하기');await shot('hello');await name('도자기 공방에 들어가기');
   await p.getByText('골목으로 나가기').waitFor();await shot('inside');await forward('도자기 빚기');await shot('wheel');
   await name('도자기 빚기');await shot('start');
   await name('청자 유약');await name('매병');await name('비단잉어');await shot('green');
   await p.setViewportSize(wide);await shot('green-wide');
   const bar=p.getByRole('slider',{name:'너비'}),b=await bar.boundingBox(),x=b.x+b.width*.5,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x+b.width*.28,y]);await touch('touchEnd');
   const curve=Number(await bar.inputValue());assert(curve>10);await shot('full');
   await name('가마에 굽기');await p.waitForTimeout(1850);await shot('fired');
   const id=4*84+21+curve;assert.deepEqual((await diary()).pottery,[id]);
   await name('한 점 더 빚기');await name('백자 유약');await name('매화');await name('달항아리');
   await p.setViewportSize(tall);await shot('blossom');
   await name('가마에 굽기');await p.waitForTimeout(1900);await name('도자기 사진 찍기');
   await print('jar-photo',/백자 매화 달항아리/);
   await name('도자기 빚기');await name('쪽빛 유약');await name('산수');await tap('#exit');
   await tap('#return');await p.waitForSelector('#osmCredit');same(street,await last());await shot('back');
   assert.deepEqual((await diary()).pottery,[id,curve]);
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');same(street,await last());
   await travel(0,'안국 달빛 전시');await time(20);await shot('show');const outside=await last();
   await name('도자기 옆에서 찍기');await shot('outdoor');
   await name('내 작품  ·  백자 매화 달항아리');await p.setViewportSize(wide);
   await print('outdoor-fish',/청자 비단잉어 매병/);same(outside,await last());
   await travel(4,'익선 달꽃다실');await shot('tea-front');const again=await last();
   await name('꽃차 구경하기');await name('다실에 들어가기');await p.getByText('골목으로 나가기').waitFor();
   await shot('tea-room');await forward('꽃차 고르기');await name('꽃차 고르기');await shot('tea-table');
   await name('목련차 우리기');await p.setViewportSize(tall);await shot('tea-tall');await name('다른 꽃차 우리기');
   await name('매화차 우리기');await p.setViewportSize(wide);await p.waitForTimeout(1510);
   await name('찻상 사진 찍기');await print('tea-photo',/매화차 · 백자 매화 달항아리/);
   await tap('#return');await p.waitForSelector('#osmCredit');same(again,await last());
   const d=await diary();assert(d.collection.includes('북촌에서 익선까지 · 나의 첫 찻상'));
   assert(d.collection.includes('안국 달빛 전시 · 내가 빚은 도자기'));assert.equal(d.displayPot,id);
   assert.deepEqual(errors,[]);console.log('PASS',url,d.pottery,'album, street, save and return')
 }catch(e){
   await shot('error').catch(()=>{});console.log(errors);throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
