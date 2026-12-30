// Touch only. Use the game's own running speed, route follower and camera.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/glass-train',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const {glassShops,glassStamp}=await import('../site/dist/districts/glasswalk.js');
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 p.on('console',e=>{if(e.type()==='error'){errors.push(e.text().slice(0,520));console.error(errors.at(-1))}});
 p.setDefaultTimeout(19500);
 const tap=s=>p.locator(s).tap(),button=name=>p.getByRole('button',{name,exact:true}),btn=name=>button(name).tap();
 const shot=async id=>{await p.waitForTimeout(415);await p.screenshot({path:dir+'/'+id+'.jpg',quality:94})};
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=async()=>{await p.waitForSelector('#loader',{state:'hidden',timeout:82000});await p.waitForSelector('#osmCredit')};
 const start=async key=>{
   await p.goto(url+'?street='+key);await ready();await tap('#climateBtn');await btn((process.env.HOUR||18)+'시');
   if(process.env.SNOW)await btn('눈');if(process.env.RAIN)await btn('비');await btn('이 풍경으로 걷기')
 };
 const run=async()=>{if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn')};
 const back=!!process.env.REVERSE,direct=!!process.env.DIRECT,choice=process.env.ALT?1:0;
 const shops=back?glassShops.slice().reverse():glassShops,walk=back?'globewalkback':'globewalk';
 const cdp=await p.context().newCDPSession(p);
 const drag=async()=>{
   const box=await p.locator('.globeStage').boundingBox();
   for(let j=0;j<=18;j++)await cdp.send('Input.dispatchTouchEvent',{type:j?'touchMove':'touchStart',touchPoints:[{id:3,x:box.x+box.width*(.37+j*.016),y:box.y+box.height*.52}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 };
 try{
   if(!direct){
     await start(walk);await run();await tap('#openMap');
     if(!await p.locator('.wayStops').isVisible())await btn('코스 전체');
     assert.equal(await p.locator('.wayStops').inputValue(),shops[0].title);await shot('map');
     if(process.env.MANUAL){
       await p.selectOption('.wayStops','');await btn('계속 걷기');assert.equal((await diary()).realLast.glassTour,false);
       await p.goto(url+'?map=seoul');await p.getByText(/마지막 위치에서 이어 걷기/).tap();await ready();await tap('#openMap');
       if(!await p.locator('.wayStops').isVisible())await btn('코스 전체');
       assert.equal(await p.locator('.wayStops').inputValue(),'');
       console.log('PASS manual override after reload');return
     }
     await btn('계속 걷기')
   }
   for(const [j,shop] of shops.entries()){
     const {key,title,options,index}=shop;
     if(direct)await start(key);
     else{
       if(j===3){
         await p.goto(url+'?map=seoul');await p.getByText(/마지막 위치에서 이어 걷기/).tap();await ready();
         const saved=(await diary()).realLast;assert(saved.glassTour&&saved.stopName===title&&saved.visitedStops.length===3);
         await shot('resume');await run()
       }
       await tap('#trail');await p.waitForFunction(title=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(title),title,{timeout:100000})
     }
     await button(title+' 구경하기').waitFor({timeout:10500});await shot(key+'-door');
     const before=(await diary()).realLast;await btn(title+' 구경하기');
     await button(options[0]).waitFor();
     if(!j){
       await btn(options[1]);await shot('alternate');await tap('#exit');
       assert(!(await diary()).glassTrain);await btn(title+' 구경하기')
     }
     await btn(options[choice]);await shot(key+'-preview');
     await p.setViewportSize(tall);await shot(key+'-tall');
     if(!j){await drag();await shot('turned')}
     await btn('이 장식으로 정하기');await shot(key+'-made');
     const state=await diary();assert.equal(state.glassTrain[index],choice);assert.equal(state.collection.includes(glassStamp),j===5);
     if(j===5){await btn('앨범에 담기');await button('저장 완료').waitFor();await shot('printed')}
     await p.setViewportSize(wide);await btn('같이 사진 찍기');await shot(key+'-photo');
     const z=await p.locator('#zoom').boundingBox();
     await p.locator('#zoom').tap({position:{x:z.width*.95,y:z.height*.5}});await shot(key+'-close');
     if(j===1){await tap('#shutter');await p.waitForSelector('#shot');await btn('앨범에 담기');await p.waitForSelector('#modal',{state:'hidden'})}
     await tap('#exitPhoto');const after=(await diary()).realLast;assert(Math.hypot(after.x-before.x,after.z-before.z)<.01);
     console.log('PASS',title,options[choice],after.stopName);
   }
   if(!direct){await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:80000});await shot('arrival')}
   const arrival=(await diary()).realLast;
   await p.reload();
   // A resumed course retains ?map=seoul, so re-enter via the saved pin.
   if(!direct)await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await ready();const here=(await diary()).realLast;
   assert(Math.hypot(here.x-arrival.x,here.z-arrival.z)<.01);
   assert.deepEqual((await diary()).glassTrain,Array(6).fill(choice));await tap('#openMenu');await btn('내 스노볼');
   await shot('complete');await btn('공방 목록');await shot('list');await btn('스노볼로 돌아가기');await btn('기차 멈추기');await btn('기차 출발');await btn('흔들기');await shot('shake');
   await tap('#exit');await tap('#openMenu');await btn('산책 수첩');await btn('왕십리 눈꽃열차  ·  6/6');await btn('수첩으로');await shot('journal');
   await btn('여행 앨범');const gallery=p.locator('.albumGrid button');await gallery.nth(1).waitFor();assert.equal(await gallery.count(),2);
   await gallery.first().tap();await p.waitForSelector('#shot');await shot('print');
   const img=await p.locator('#shot').evaluate(v=>[v.naturalWidth,v.naturalHeight,v.src]);
   assert.deepEqual(img.slice(0,2),[1080,1222]);fs.writeFileSync(dir+'/souvenir.jpg',Buffer.from(img[2].split(',')[1],'base64'));
   assert.deepEqual(errors,[]);console.log('PASS',url,direct?'links':walk,'six shops, rotation, print, journal and restore')
 }catch(e){console.error((await diary())?.realLast);await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
