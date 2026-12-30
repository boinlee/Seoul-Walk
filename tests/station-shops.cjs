// Visit Seongsu station or Achasan-ro merchants on a walk or via each share link.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/ss-shops',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const direct=!!process.env.DIRECT,craft=!!process.env.CRAFT,sea=!!process.env.SEA,back=(sea||craft)&&!!process.env.REVERSE;
   const {railWork,craftStamp}=await import('../site/dist/districts/railwork.js');
   const {seaBays,seaStamp}=await import('../site/dist/districts/seabays.js');
   if(!direct){await start(craft?(back?'railwalkback':'railwalk'):back?'yeonmuback':sea?'aquarium':'stationwalk');await tap('#runBtn')}
   const cases=sea||craft?(craft?railWork:seaBays).map(b=>[b.key,b.title,b.goods.dialog[process.env.ALT?4:3][0]]):process.env.ALT?
     [['watchmaker','반달 시계점','하늘색 손목시계'],['caseshop','여행자 가방점','초록 차표 지갑'],['threeframes','세 칸 사진관','막차 세 컷']]:
     [['watchmaker','반달 시계점','황동 회중시계'],['caseshop','여행자 가방점','버찌색 여행 가방'],['threeframes','세 칸 사진관','노을 세 컷']];
   if(back)cases.reverse();
   for(const [key,title,item] of cases){
     if(direct)await start(key);
     else{
       await tap('#openMap');
       if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
       await p.selectOption('.wayStops',title);await shot(key+'-plan');await name('계속 걷기');
       await tap('#trail');await p.waitForFunction(n=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(n),title,{timeout:112000})
     }
     await btn(title+' 구경하기').waitFor({timeout:10500});await shot(key+'-door');const before=(await diary()).realLast;
     await name(title+' 구경하기');await shot(key+'-offer');await name(item);await shot(key+'-receipt');
     assert((await diary()).collection.includes(item));await name('같이 사진 찍기');await shot(key+'-photo');
     await p.setViewportSize(tall);await shot(key+'-tall');await p.setViewportSize(wide);
     const zoom=p.locator('#zoom'),rect=await zoom.boundingBox();
     await zoom.tap({position:{x:rect.width*.95,y:rect.height*.5}});
     assert(Number(await zoom.inputValue())>1.7);await shot(key+'-close');
     await tap('#shutter');await p.waitForSelector('#shot');assert((await p.locator('#modalTitle').innerText()).includes(item));
     await name('앨범에 담기');await tap('#exitPhoto');
     const after=(await diary()).realLast;
     assert(Math.hypot(before.x-after.x,before.z-after.z)<.01);console.log('PASS',key,item)
   }
   if(!direct&&!sea){
     await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:45000});await shot('finish')
   }
   await p.reload();await ready();
   for(const [,,item] of cases)assert((await diary()).collection.includes(item));
   if(craft)assert((await diary()).collection.includes(craftStamp));
   if(sea)assert((await diary()).collection.includes(seaStamp));
   assert.deepEqual(errors,[]);console.log('PASS',url,direct?'share links':sea?'four sea shop visits':'three mapped detours and arrival','restore')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
