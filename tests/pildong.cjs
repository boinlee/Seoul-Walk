// Visit the six illustrated shops via the street guide or direct links.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/pd-story',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},snow=!!process.env.SNOW;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:96000});
 const start=async id=>{
   await p.goto(url+'?street='+id);await ready();await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR||20)+'시');if(snow)await name('눈');await name('이 풍경으로 걷기')
 };
 try{
   const {storyShops,bookTitle,bookStamp}=await import('../site/dist/districts/pildong.js');
   const direct=!!process.env.DIRECT,back=!!process.env.REVERSE,alt=!!process.env.ALT;
   const shops=back?storyShops.slice().reverse():storyShops;
   const walk=back?'pildongback':'pildong';
   const resume=async()=>{
     await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
     await p.waitForSelector('#trail');const v=(await diary()).realLast;assert.equal(v.id,walk);return v
   };
   const run=async()=>{if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn')};
   if(!direct){
     await start(walk);await run();await tap('#openMap');
     if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
     await shot('map');assert.equal(await p.locator('.wayStops').inputValue(),shops[0].title);
     if(process.env.MANUAL){
       await p.selectOption('.wayStops','');await name('계속 걷기');const saved=await resume();
       assert.equal(saved.storyTour,false);assert(!saved.stopName);console.log('PASS manual override');return
     }
     await name('계속 걷기')
   }
   for(const [j,b] of shops.entries()){
     const {key,title,scene,goods}=b,n=alt?1:0,label=goods.dialog[n+3][0];
     if(direct)await start(key);
     else{
       if(j===3){
         const saved=await resume();assert(saved.storyTour&&saved.stopName===title);
         assert.equal(saved.visitedStops.length,3);await run();await shot('resume')
       }
       await tap('#trail');
       await p.waitForFunction(name=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(name),title,{timeout:100000})
     }
     await btn(title+' 들르기').waitFor({timeout:8500});await shot(key+'-door');
     const before=(await diary()).realLast;await name(title+' 들르기');await name(label);
     await shot(key+'-art');await p.setViewportSize(tall);await shot(key+'-small');await p.setViewportSize(wide);
     await name('이 장면 담기');await shot(key+'-receipt');
     const record=await diary();assert.equal(record.bori[scene],n);assert.equal(record.collection.includes(bookStamp),j===5);
     if(j===5){
       await name('그림책 펼치기');await shot('finish');
       const [file]=await Promise.all([p.waitForEvent('download'),p.getByText('기기에 저장',{exact:true}).tap()]);
       await file.saveAs(dir+'/print.jpg');
       await name('앨범에 담기');await btn('앨범에 담았어요').waitFor();await name('돌아가기');await name('이 장면으로 저장')
     }
     await name('같이 사진 찍기');await shot(key+'-photo');
     await p.setViewportSize(tall);await shot(key+'-tall');await p.setViewportSize(wide);
     const z=p.locator('#zoom'),rect=await z.boundingBox();
     await z.tap({position:{x:rect.width*.95,y:rect.height*.5}});await shot(key+'-close');
     await tap('#shutter');await p.waitForSelector('#shot');assert((await p.locator('#modalTitle').innerText()).includes(label));
     await name('앨범에 담기');await tap('#exitPhoto');
     const after=(await diary()).realLast;
     assert(Math.hypot(before.x-after.x,before.z-after.z)<.01);console.log('PASS',key,label,after.stopName)
   }
   if(!direct){await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:80000});await shot('end')}
   await p.reload();await ready();const saved=await diary();assert(saved.collection.includes(bookStamp));
   assert.deepEqual(saved.bori,Array(6).fill(alt?1:0));
   // Resume links reopen the map on reload. Close it before using the HUD.
   if(!direct)await tap('#exit');
   await tap('#openMenu');await name('산책 수첩');await name(bookTitle+'  ·  6/6');
   await p.setViewportSize(tall);await shot('journal');await name('그림책 크게 보기');await shot('big');
   await name('그림책으로');await name('돌아가기');await name('여행 앨범');
   const grid=p.locator('.albumGrid button');await grid.nth(6).waitFor();assert.equal(await grid.count(),7);
   await grid.filter({hasText:bookTitle}).tap();await shot('album');assert.deepEqual(errors,[]);
   console.log('PASS',url,direct?'links':walk,'six scenes, portraits, print, journal and album')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
