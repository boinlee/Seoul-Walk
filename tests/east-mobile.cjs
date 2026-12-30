/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/east-mobile',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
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
 async function savePhoto(title){
   await tap('#shutter');await p.waitForSelector('#shot');
   assert((await p.locator('#modalTitle').innerText()).includes(title));await shot(title);
   await name('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto')
 }
 async function approach(t){
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x,y-49]);
   try{await p.getByRole('button',{name:t,exact:true}).waitFor({timeout:6200})}
   finally{await touch('touchEnd')}
 }
 try{
   await p.goto(url+'?street=jayang');await ready();await time(18);
   await p.setViewportSize(tall);await shot('avenue');await tap('#openMap');await shot('street-plan');
   assert((await p.locator('#content canvas').first().getAttribute('aria-label')).includes('자양 온실'));
   await name('계속 걷기');await approach('꽃다발 구경하기');await shot('entrance');await name('꽃다발 구경하기');
   await name('가게 안으로 들어가기');await p.getByText('골목으로 나가기').waitFor();
   const last=(await diary()).realLast;assert(last.x>16000);await shot('flower');
   await approach('꽃다발 묶기');await name('꽃다발 묶기');await name('자양 노란 소국');
   await shot('receipt');await name('계산대에서 같이 찍기');await shot('portrait');
   await savePhoto('자양 온실 · 수빈 · 자양 노란 소국');
   await p.setViewportSize(wide);await shot('back');await tap('#openMap');await p.waitForSelector('.starts');
   assert.deepEqual((await diary()).realLast,last);
   await p.locator('.starts button').nth(5).tap();await name('신당 떡볶이 골목');
   await p.waitForSelector('#overlay',{state:'hidden'});await time(20);await shot('snack-street');
   await approach('떡볶이 구경하기');await name('떡볶이 구경하기');await name('가게 안으로 들어가기');
   await p.getByText('골목으로 나가기').waitFor();await shot('snack');
   await approach('떡볶이 담기');await name('떡볶이 담기');await name('신당 밀떡 한 접시');await name('계산대에서 같이 찍기');
   await shot('snack-pose');await savePhoto('신당 밀떡 한 접시');
   const street=(await diary()).realLast;
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await shot('back-at-door');
   assert.deepEqual((await diary()).realLast,street);await name('떡볶이 구경하기');await name('가게 안으로 들어가기');
   await p.getByText('골목으로 나가기').waitFor();await approach('떡볶이 담기');await name('떡볶이 담기');
   assert.equal(await p.locator('#content button.main').innerText(),'신당 밀떡 한 접시');
   await tap('#exit');await tap('#return');await p.waitForSelector('#osmCredit');await tap('#return');
   await p.waitForSelector('#osmCredit',{state:'hidden'});await tap('#openMenu');await name('여행 앨범');
   await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===2);await shot('album');
   assert.deepEqual((await diary()).realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'touch, portrait, landscape, map, 2 products and photos, reload inside, street exit')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
