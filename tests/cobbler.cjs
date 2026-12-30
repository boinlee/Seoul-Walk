/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/cobbler-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 async function enter(){
   await name('수제화 구경하기');await shot('welcome');
   await name('수제화 공방에 들어가기');await p.getByText('골목으로 나가기').waitFor();
   await p.waitForTimeout(650);await shot('room');
   await forward('구두 만들기');await shot('counter');await name('구두 만들기')
 }
 async function selected(label){
   assert.equal(await p.getByRole('button',{name:label,exact:true}).getAttribute('aria-pressed'),'true')
 }
 try{
   await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(8).tap();
   await name('성수 한 켤레');await p.waitForSelector('#osmCredit');await time(18);await shot('street');
   await tap('#openMap');await shot('map');assert.match(await p.locator('.pinList').textContent(),/성수 한 켤레/);await name('계속 걷기');
   await forward('수제화 구경하기');await shot('door');await enter();await shot('fit');
   await name('청록 가죽');await name('레몬 끈');await selected('청록 가죽');await selected('레몬 끈');
   const spin=p.getByLabel('돌려 보기');
   await spin.press('End');await shot('heel');await spin.press('Home');await spin.press('ArrowRight');
   assert.equal(await spin.inputValue(),'-179');
   await tap('#exit');await shot('cancel');assert(!(await diary()).shoes);
   await name('구두 만들기');await selected('산호 가죽');await selected('민트 끈');
   await name('청록 가죽');await name('레몬 끈');
   const r=await spin.boundingBox();await p.touchscreen.tap(r.x+r.width*.63,r.y+r.height/2);
   await shot('teal');await name('완성해서 신기');await shot('done');assert.equal((await diary()).wearing,7);
   await name('한 켤레 더 만들기');await p.setViewportSize(wide);await name('라일락 가죽');await name('크림 끈');await shot('wide');
   await name('완성해서 신기');await name('구두 사진 찍기');await shot('camera');
   await tap('#shutter');await p.waitForSelector('#shot');assert.match(await p.locator('#modalTitle').innerText(),/라일락 가죽/);
   await name('앨범에 담기');await tap('#exitPhoto');await p.setViewportSize(tall);await shot('worn');
   await tap('#return');await p.waitForSelector('#osmCredit');await shot('street-again');
   const d=await diary();assert.deepEqual(d.shoes,[7,12]);assert.equal(d.wearing,12);
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await p.getByText('수제화 구경하기').waitFor();
   const again=(await diary()).realLast;assert(Math.hypot(again.x-d.realLast.x,again.z-d.realLast.z)<.15);
   await tap('#openMenu');await name('내 신발장');await selected('라일락 가죽 · 크림 끈');await shot('rack');
   await name('처음 신던 갈색 구두');assert.equal((await diary()).wearing,null);
   await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   await tap('#openMenu');await name('내 신발장');await selected('처음 신던 갈색 구두');await name('청록 가죽 · 레몬 끈');
   assert.equal((await diary()).wearing,7);await shot('daily');
   await tap('#openMenu');await name('여행 앨범');await p.locator('.albumGrid button').first().tap();await shot('album');
   assert.match(await p.locator('#content').innerText(),/라일락 가죽/);assert.deepEqual(errors,[]);
   console.log('PASS',url,'joystick, fitting, rotation, cancel, wear, shoe rack, album and reload')
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
