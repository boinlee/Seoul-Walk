/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/sf-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 async function visit(stop){
   await tap('#openMap');await p.locator('.starts button').nth(8).tap();await name(stop);
   await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForTimeout(900)
 }
 try{
   await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(8).tap();
   await name('뚝섬역 → 서울숲호수');await p.waitForSelector('#trail');await time(18);
   await p.setViewportSize(tall);await shot('station');
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x,y-49]);await p.waitForTimeout(1300);
   await touch('touchEnd');await tap('#trail');await p.waitForTimeout(1750);await tap('#trail');
   await tap('#openMap');await name('코스 전체');await shot('course');
   assert((await p.locator('#content canvas').first().getAttribute('aria-label')).includes('뚝섬역 → 거울연못 → 서울숲호수'));
   const save=(await diary()).realLast;assert.equal(save.id,'forest');assert(save.x<12953);
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#trail');await shot('resume');assert.deepEqual((await diary()).realLast,save);
   console.log('touch and resume',save);
   await visit('서울숲 꽃사슴 길');await shot('deer');await name('꽃사슴 사진 찍기');await shot('stag');
   await savePhoto('꽃사슴과 아기 사슴');await p.setViewportSize(wide);
   await visit('서울숲 거울연못');await time(20);await shot('pond');await name('수련등 색 고르기');await shot('colors');
   await name('옥빛');await shot('jade');await savePhoto('옥빛 · 수련등과 반딧불');assert.equal((await diary()).lotus,1);
   await name('수련등 색 고르기');await name('라일락빛');await p.setViewportSize(tall);await shot('violet');await tap('#exitPhoto');
   await visit('서울숲 호수 다리');await time(18);await name('오리 가족 사진 찍기');await shot('family');
   await p.setViewportSize(wide);await shot('lake');await savePhoto('오리 가족의 소풍');
   await p.goto(url+'?street=mirror');await ready();await p.waitForSelector('#osmCredit');
   assert.equal((await diary()).lotus,2);await name('수련등 색 고르기');
   assert(await p.getByRole('button',{name:'라일락빛'}).evaluate(b=>b.classList.contains('selected')));
   await tap('#exit');await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   await tap('#openMenu');await name('여행 앨범');await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===3);await shot('album');
   assert.deepEqual((await diary()).landmarkPhotos,['서울숲 꽃그늘길','서울숲 거울연못','서울숲 호수']);
   assert.deepEqual((await diary()).realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'touch walk, route resumption, 3 portrait/landscape compositions, saved tint, album')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
