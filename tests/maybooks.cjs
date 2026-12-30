/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/maybooks-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 const enter=async()=>{
   await name('책방 구경하기');await shot('welcome');await name('책방에 들어가기');
   await p.getByText('골목으로 나가기').waitFor();await p.waitForTimeout(600);await shot('room');
   await forward('책 펼치기');await shot('counter');await name('책 펼치기')
 };
 try{
   await p.goto(url+'?map=seoul');await ready();
   await p.locator('.starts button').nth(7).tap();await name('신촌 오월서림 앞');
   await p.waitForSelector('#osmCredit');await time(18);await shot('street');
   await tap('#openMap');await shot('map');assert.match(await p.locator('.pinList').textContent(),/오월서림/);await name('계속 걷기');
   await forward('책방 구경하기');await shot('door');await enter();await shot('shelf');
   for(const [i,choices] of [['어제로 갈래요','내일로 갈래요'],['편지를 열어 봐요','답장을 써요'],['걸음을 멈춰요','다리를 건너요']].entries()){
     await p.locator('.bookChoice').nth(i).tap();await shot('first-'+i);
     for(const [j,choice] of choices.entries()){
       await name(choice);await shot('end-'+i+'-'+j);
       if(i===1&&j===0)await p.setViewportSize(wide);
       await name('그림 카드 만들기');await shot('card-'+i+'-'+j);
       await name('다시 읽기');
       if(!j)await name('다른 결말 읽기')
     }
     await name('책장으로');await shot('shelf-'+i)
   }
   const d=await diary();assert(d.collection.includes('오월서림 · 여섯 이야기 독서 도장'));
   assert.equal(d.collection.filter(s=>s.startsWith('오월서림 ·')).length,7);
   await p.setViewportSize(tall);await p.locator('.bookChoice').nth(1).tap();
   await name('편지를 열어 봐요');await name('그림 카드 만들기');await name('앨범에 담기');
   await p.waitForSelector('#overlay',{state:'hidden'});await tap('#return');await p.waitForSelector('#osmCredit');
   await shot('back');const at=(await diary()).realLast;
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await p.getByText('책방 구경하기').waitFor();
   const again=(await diary()).realLast;assert(Math.hypot(again.x-at.x,again.z-at.z)<.15);
   await enter();await shot('saved');assert.match(await p.locator('#content').innerText(),/읽은 결말 6 \/ 6/);
   await name('책 덮기');await tap('#return');await p.waitForSelector('#osmCredit');await tap('#return');
   await p.waitForSelector('#osmCredit',{state:'hidden'});await tap('#openMenu');await name('여행 앨범');
   await p.locator('.albumGrid button').first().tap();await shot('album');
   assert.match(await p.locator('#content').innerText(),/고양이의 약도/);
   assert.deepEqual(errors,[]);assert.deepEqual((await diary()).realCourses,[]);
   console.log('PASS',url,'touch, store, six endings, print, reload, album')
 }catch(e){console.error(errors,(await diary())?.realLast);await shot('error');throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
