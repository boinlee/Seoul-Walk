/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/jong-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 async function savePhoto(title){
   await tap('#shutter');await p.waitForSelector('#shot');
   assert((await p.locator('#modalTitle').innerText()).includes(title));await shot(title);
   await name('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto')
 }
 async function walkTo(label,limit=10500){
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x,y-49]);
   try{await p.getByRole('button',{name:label,exact:true}).waitFor({timeout:limit})}
   finally{await touch('touchEnd')}
   await p.waitForTimeout(250)
 }
 async function street(i,title){
   await p.locator('.starts button').nth(i).tap();await name(title);
   await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForSelector('#osmCredit')
 }
 async function exit(){
   await tap('#return');await p.waitForSelector('#osmCredit')
 }
 try{
   await p.goto(url+'?map=seoul');await ready();await street(4,'종로 달극장 가는 길');await time(20);await shot('jongno');
   await tap('#openMap');await shot('map');
   assert.match(await p.locator('#content canvas').first().getAttribute('aria-label'),/종로 달극장/);
   await name('계속 걷기');await tap('#runBtn');await walkTo('극장 구경하기');
   await shot('ticket');await name('극장 구경하기');await shot('host');await name('극장에 들어가기');
   await name('영화 관람');await name('영화 보기');await shot('opening');
   await p.waitForTimeout(4570);await shot('film');await name('상영 일시정지');
   await shot('pause');await p.setViewportSize(wide);await name('계속 보기');
   await tap('#openPhoto');await shot('frame');await savePhoto('종로 달극장 · 달을 따라가는 전차');
   await p.waitForTimeout(10600);await shot('night');
   await p.getByRole('button',{name:'상영 종료',exact:true}).waitFor({timeout:14000});
   assert((await diary()).collection.includes('종로 달극장 · 달을 따라가는 전차 관람권'));
   await name('상영 종료');await name('자리에서 일어나기');await shot('cinema');await exit();
   const q=(await diary()).realLast;console.log('theatre',q);assert(q.x<7609&&q.x>7598);await shot('back');
   await tap('#openMap');await street(5,'을지 활판 골목');await time(18);await shot('lane');
   await walkTo('활판소 구경하기',16000);await shot('print-door');await name('활판소 구경하기');await name('인쇄소에 들어가기');
   await p.getByText('골목으로 나가기').waitFor();await shot('room');await walkTo('엽서 인쇄하기');
   await name('엽서 인쇄하기');await shot('editor');await name('앨범 사진 고르기');
   await p.locator('.albumGrid button').first().tap();await p.getByLabel('엽서 문구').fill('그날 종로에서 만난 노을');await name('청록색');
   await shot('preview');await p.setViewportSize(tall);await shot('proof');
   await name('한 장 인쇄하기');await p.waitForTimeout(900);await shot('output');await name('다시 편집');
   assert.equal(await p.getByLabel('엽서 문구').inputValue(),'그날 종로에서 만난 노을');
   await name('한 장 인쇄하기');await name('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await exit();
   const last=(await diary()).realLast;console.log('print shop',last);assert(last.x>7658&&last.x<7672);
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await p.getByRole('button',{name:'활판소 구경하기'}).waitFor();
   assert.deepEqual((await diary()).realLast,last);await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   await tap('#openMenu');await name('여행 앨범');await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===2);
   await shot('album');await p.locator('.albumGrid button').first().tap();await shot('saved');
   assert.match(await p.locator('#content').innerText(),/을지 활판소 · 청록색 엽서/);
   assert.match(await p.locator('#content').innerText(),/그날 종로에서 만난 노을/);
   assert.equal((await diary()).pressCount,1);assert.deepEqual((await diary()).realCourses,[]);
   assert.deepEqual(errors,[]);console.log('PASS',url,'joystick, ticket, film, freeze, photo, press, edited postcard, reload')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
