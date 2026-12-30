/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/mulbit-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 const walk=async (ms,d,side=0)=>{
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x+side*46,y+d*46]);await p.waitForTimeout(ms);await touch('touchEnd')
 };
 async function savePhoto(title){
   await tap('#shutter');await p.waitForSelector('#shot');
   assert((await p.locator('#modalTitle').innerText()).includes(title));await shot(title);
   await name('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto')
 }
 try{
   await p.goto(url+'?street=mulbit');await ready();await time(20);await shot('stage');
   await walk(3770,-1);await shot('near');
   await tap('#openMap');await shot('map');await name('계속 걷기');
   for(const [i,label,key] of [[0,'금빛 버들','willow'],[1,'벚꽃 하늘','heart'],[2,'푸른 별비','star']]){
     await name('불꽃놀이 보기');await shot('style-'+key);
     await name(label);await shot(key);await p.waitForTimeout(940);await shot(key+'-group');
     assert.equal((await diary()).mulbit,i);
     if(i===1){await p.setViewportSize(tall);await shot('portrait');await tap('#toggleHero');await shot('sky')}
     await savePhoto('여의도 물빛무대 · '+label);
     assert((await diary()).landmarkPhotos.includes('여의도 물빛무대'));
     if(i===1)await p.setViewportSize(wide)
   }
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await name('불꽃놀이 보기');
   assert.equal(await p.locator('#content button.selected').innerText(),'푸른 별비');
   await tap('#exit');await tap('#openMenu');await name('산책 수첩');await name('여행 앨범');
   await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===3);await shot('album');
   const album=await p.locator('.albumGrid').innerText();
   for(const label of ['금빛 버들','벚꽃 하늘','푸른 별비'])assert(album.includes(label));
   await tap('#exit');await tap('#openMap');await p.locator('.starts button').nth(6).tap();await name('한강 야시장');
   await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForTimeout(880);
   await walk(2620,-1);await shot('market');await name('한강 라면 구경하기');await name('치즈 한강 라면');
   await name('같이 사진 찍기');await shot('ramen');await savePhoto('치즈 한강 라면');
   await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   assert.deepEqual((await diary()).realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'touch walks, night market, three shows, four photos, album and saved position')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
