// Direct visits and walks use ordinary UI controls. Only observe local
// save data, the exported image and the DOM exposed by the game.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-breadtrain';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const pc=!!process.env.PC;
 const tall={width:360,height:760},wide={width:844,height:390},desktop={width:1280,height:720};
 const p=await browser.newPage(pc?{viewport:desktop}:{viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.7});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.stack||e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1800))});
 p.setDefaultTimeout(14000);
 const tap=s=>p.locator(s)[pc?'click':'tap'](),btn=name=>p.getByRole('button',{name,exact:true}),name=t=>btn(t)[pc?'click':'tap']();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const shot=async id=>{await p.waitForTimeout(370);await p.screenshot({path:dir+'/'+id+'.jpg',quality:95})};
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const walk=!!process.env.WALK,title='남영 빵열차',station='남영역 철길';
 const visit=async name=>{
   await tap('#openMap');await btn('코스 전체').click();await p.selectOption('.wayStops',name);
   await shot('course-'+name);await btn('계속 걷기').click();
   await tap('#trail');
   await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(t),name,{timeout:tMax(name)});
   await shot('arrive-'+name)
 };
 const tMax=name=>name===title?390000:30000;
 const photo=async()=>{await tap('#shutter');await p.waitForSelector('#shot');await name('앨범에 담기');await tap('#exitPhoto')};
 const book=async()=>{await tap('#openMenu');await name('산책 수첩');await name('남영 빵열차  ·  2장')};
 const selected='빵열차에 빵 싣기';
 try{
   if(walk){
     await p.goto(url+'?map=seoul');await ready();
     await p.locator('.starts button').nth(3).click();await p.selectOption('.destination','6');
     await tap('.depart');await p.waitForSelector('#trail');await tap('#runBtn');await visit(title)
   }else{
     await p.goto(url+'?street=breadtrain');await ready();await p.waitForSelector('#nearby')
   }
   await tap('#climateBtn');await name(pc?'18시':'20시');if(!pc)await name(process.env.SNOW?'눈':'비');
   await name('이 풍경으로 걷기');await shot('street');
   for(const [i,filling] of ['밤빵','딸기빵'].entries()){
     await name(selected);await name(filling);
     const card=p.locator('.folioDesk canvas');
     assert.equal(await card.getAttribute('aria-label'),filling+' 승차권 · 발권');
     await shot('choose-'+i);await name('승차권 받고 사진 찍기');await p.waitForSelector('#shutter');
     await shot('photo-'+i);if(!pc){await p.setViewportSize(wide);await shot('wide-'+i)}
     await photo();await shot('back-'+i)
   }
   await name(selected);await name('단팥빵');await tap('#exit');
   let d=await saved();assert.deepEqual(d.breadPasses,[1,2]);assert.equal(d.breadOrder,2);
   assert(d.landmarkPhotos.includes(title));assert.equal(d.breadPunches,undefined);
   if(walk){
     assert.deepEqual(d.realLast.visitedStops,[title]);
     await name(selected);await name('남영역 철길까지 걷기');await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(t),station,{timeout:30000})
   }else if(!process.env.DIRECT){
     await name(selected);await name('남영역 철길까지 걷기');await p.waitForSelector('#trail');
     await p.waitForTimeout(3240);await shot('walk');
     if(!pc){
       await tap('#openMap');await shot('route');await p.goto(url+'?map=seoul');await ready();
       await p.getByText(/마지막 위치에서 이어 걷기/).click();await p.waitForSelector('#trail');
       assert((await saved()).realLast.nearby?.breadWalk);await tap('#trail')
     }
     await p.waitForSelector('#trail',{state:'hidden',timeout:39000});await shot('arrive');
     assert.deepEqual((await saved()).realCourses,[])
   }else{
     await p.goto(url+'?street=namyeong');await ready();
     const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
     const cdp=await p.context().newCDPSession(p);
     const drag=(type,z)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:z?[{x,y:z,id:0}]:[]});
     if(pc)await p.keyboard.down('w');else{await drag('touchStart',y);await drag('touchMove',y-44)}
     await p.waitForTimeout(1780);
     if(pc)await p.keyboard.up('w');else await drag('touchEnd');
   }
   await name('전동차 사진 찍기');await shot('rail');await photo();await shot('punch');
   await name('전동차 사진 찍기');await photo();
   await tap('#openMap');await p.goto(url+'?map=seoul');await ready();
   await p.getByText(/마지막 위치에서 이어 걷기/).click();await p.waitForSelector('#osmCredit');
   if(walk)await p.waitForSelector('#trail');
   d=await saved();assert.deepEqual(d.breadPunches,[2]);assert(d.landmarkPhotos.includes(station));
   if(walk)assert.deepEqual(d.realLast.visitedStops,[title,station]);
   if(!pc)await p.setViewportSize(tall);
   await book();await shot('journal');
   await name('밤빵');assert(await p.getByLabel('밤빵 승차권 · 발권').isVisible());
   await name('딸기빵 ✓');assert(await p.getByLabel('딸기빵 승차권 · 남영역 도장').isVisible());
   const [file]=await Promise.all([p.waitForEvent('download'),tap('#content a[download]')]);
   assert.equal(file.suggestedFilename(),'남영-빵열차-딸기빵.png');await file.saveAs(dir+'/pass.png');
   const png=fs.readFileSync(dir+'/pass.png');assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),600);
   await name('산책 수첩으로');assert.deepEqual(errors,[]);
   console.log('PASS',url,pc?'desktop':'mobile',walk?'Namsan → bakery → Namyeong':process.env.DIRECT?'direct visits':'bakery → railway walk','2 tickets, repeat station photo, stamp, reload, export')
 }catch(e){await shot('error').catch(()=>{});console.error(errors);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
