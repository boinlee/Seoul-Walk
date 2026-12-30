/* Real atlas clicks and touch photos in fresh browser storage. No location overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/wow-touch';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(17000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const shot=async n=>{await p.waitForTimeout(470);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const scenes=[
   ['comicwall','홍대 한 컷 만화벽','내 만화 그리기',...(process.env.NIGHT?['겨울','눈',20]:['가을','맑음',18])],
   ['goldfish','신촌 별빛 붕어빵','소미와 붕어빵 굽기',...(process.env.NIGHT?['여름','비',20]:['봄','맑음',18])]
 ];
 try{
   await p.goto(url+'?map=seoul');await ready();
   for(const [i,[key,title,button,season,weather,hour]] of scenes.entries()){
     await p.setViewportSize(tall);
     if(i)await tap('#openMap');
     await p.locator('.starts button').nth(7).tap();await name(title);
     await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForSelector('#osmCredit');
     await tap('#climateBtn');await name(hour+'시');await name(season);await name(weather);await name('이 풍경으로 걷기');
     await shot(key);
     const before=(await diary()).realLast;
     await name(button);
     if(!i){
       await p.locator('.comicDraw textarea').fill('오늘부터 우리 밴드!');
       const cdp=await p.context().newCDPSession(p),box=await p.locator('.comicDraw canvas').boundingBox();
       async function line(pts){
         for(const [i,[x,y]] of pts.entries())await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:box.x+x*box.width,y:box.y+y*box.height,id:0}]});
         await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(100)
       }
       await line([[.33,.58],[.43,.77]]);await name('한 획 지우기');await p.waitForTimeout(210);
       await name('민트');
       await line([[.5,.41],[.55,.54],[.68,.54],[.57,.63],[.62,.78],[.5,.69],[.38,.78],[.43,.63],[.32,.54],[.45,.54],[.5,.41]]);
       await name('크림');await line([[.69,.43],[.73,.37]]);await line([[.72,.47],[.77,.45]]);
       await shot('drawing');await p.setViewportSize(wide);await shot('drawing-wide');await name('벽에 걸고 사진 찍기');
       await p.waitForSelector('#shutter');
       assert.equal((await diary()).comicPanel.strokes.length,3);
       await p.setViewportSize(tall)
     }else{
       await name('함께 굽기');await name('팥 넣기');await shot('redbean');await name('뒤집기');
       await name('한 번 더');await name('슈크림 넣기');await name('뒤집기');await shot('cream');
       await p.setViewportSize(wide);await shot('cream-wide');await name('같이 사진 찍기');await p.setViewportSize(tall)
     }
     await p.waitForSelector('#shutter');await p.waitForTimeout(410);
     await shot(key+'-photo');await p.setViewportSize(wide);await shot(key+'-wide');
     await tap('#toggleHero');await shot(key+'-none');await tap('#toggleHero');
     await tap('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(title));
     await name('앨범에 담기');await tap('#exitPhoto');await shot(key+'-resume');
     const d=await diary();if(!i)assert(d.landmarkPhotos.includes(title));assert(Math.hypot(d.realLast.x-before.x,d.realLast.z-before.z)<.1);
     console.log('PASS',key,d.realLast.x,d.realLast.z)
   }
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
   await p.getByRole('button',{name:scenes[1][2],exact:true}).waitFor();
   const d=await diary();
   for(const choice of ['팥','슈크림'])assert(d.collection.includes('소미와 구운 '+choice+' 붕어빵'));
   assert.equal(d.comicPanel.line,'오늘부터 우리 밴드!');assert.equal(d.comicPanel.strokes.length,3);
   await tap('#openMap');await p.locator('.starts button').nth(7).tap();await name(scenes[0][1]);await name(scenes[0][2]);
   assert.equal(await p.locator('.comicDraw textarea').inputValue(),d.comicPanel.line);
   await shot('restored');
   await name('다시 그리기');await tap('#exit');
   assert.deepEqual((await diary()).comicPanel,d.comicPanel);
   await tap('#openMenu');await name('여행 앨범');await p.waitForSelector('.albumGrid img');
   const labels=await p.locator('.albumGrid img').evaluateAll(items=>items.map(i=>i.alt));
   assert.equal(labels.length,2);assert(labels[0].includes('슈크림 붕어빵'));assert(labels[1].includes(d.comicPanel.line));
   await shot('album');await p.locator('.albumGrid button').last().tap();await p.waitForSelector('#shot');
   await p.locator('#shot').evaluate(img=>img.decode());
   assert(await p.locator('#shot').evaluate(img=>img.naturalWidth>500));await shot('saved-comic');
   assert.deepEqual(d.realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'comic wall, fish pastries, album, saved ground position and reload')
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
