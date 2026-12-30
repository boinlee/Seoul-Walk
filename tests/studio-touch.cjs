/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/studio-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   await p.goto(url+'?map=seoul');await ready();await p.setViewportSize(tall);
   await street(1,'돈의문 골목 → 서대문 사진관');await p.waitForSelector('#trail');await time(20);
   await shot('entrance');
   await tap('#trail');await p.waitForTimeout(4200);await shot('gallery');
   await p.waitForTimeout(11200);await shot('corner');
   await p.waitForTimeout(4100);await shot('theatre');
   await p.waitForSelector('#trail',{state:'hidden',timeout:24500});
   await shot('arrival');assert((await diary()).collection.includes('돈의문 골목 → 서대문 사진관 · 돈의문 산책 도장'));
   await name('사진관 구경하기');await shot('host');await name('사진관에 들어가기');
   await p.getByRole('button',{name:'골목으로 나가기'}).waitFor();await shot('inside');
   await walkTo('네 컷 사진 찍기');await shot('counter');
   for(const [i,film] of ['손채색 필름','은빛 흑백','세피아'].entries()){
     if(i===1)await p.setViewportSize(wide);
     if(i===2)await p.setViewportSize(tall);
     await name('네 컷 사진 찍기');await shot('choose-'+i);await name(film);
     if(i===1)await name('혼자 찍기');
     if(i===2)await name('같이 찍기');
     await shot('pose-'+i);await tap('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(film+' 네 컷'));
     fs.writeFileSync(dir+'/print-'+i+'.jpg',Buffer.from((await p.locator('#shot').getAttribute('src')).split(',')[1],'base64'));
     await shot('review-'+i);await name('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto');
     assert.equal(await p.locator('#game').evaluate(e=>e.style.filter),'')
   }
   await exit();await shot('back');await p.goto(url+'?street=photostudio');await ready();
   await p.waitForSelector('#osmCredit');await walkTo('사진관 구경하기');
   await name('사진관 구경하기');await name('사진관에 들어가기');
   await p.getByRole('button',{name:'골목으로 나가기'}).waitFor();await walkTo('네 컷 사진 찍기');await name('네 컷 사진 찍기');
   assert.equal(await p.getByRole('button',{name:'세피아'}).getAttribute('aria-pressed'),'true');
   await tap('#exit');await exit();await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   await tap('#openMenu');await name('여행 앨범');await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===3);
   await shot('album');assert.deepEqual((await diary()).realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'Donuimun, studio, duo and solo contact sheets, three films, exit, re-entry and album')
 }catch(e){console.error(e,errors);await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
