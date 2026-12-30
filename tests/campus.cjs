// Phone UI, real walking clock, album and next leg at the bridge.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/campus-art',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},direct=!!process.env.DIRECT,snow=!!process.env.SNOW;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 const start=async id=>{
   if(!direct){
     await p.goto(url+'?map=seoul');await ready();
     await p.locator('.starts button').nth(5).tap();await name('행당동 → 대학가 골목 → 성동교')
   }else{await p.goto(url+'?street='+id);await ready()}
   await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR|| (direct?18:20))+'시');if(snow)await name('눈');await name('이 풍경으로 걷기')
 };
 const title='행당 색연필길';
 try{
   await start('pencils');
   if(!direct){
     await tap('#openMap');
     if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
     await p.selectOption('.wayStops',title);await shot('plan');
     await name('계속 걷기');await tap('#trail');
     await name('과일청 구경하기');await shot('cart');await name('유자차');
     await name('산책 계속하기');assert((await diary()).collection.includes('유자차'));
     await tap('#runBtn');
     if((await p.locator('#follow').innerText()).includes('따라 걷기'))await tap('#trail');
     await p.waitForFunction(n=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(n),title,{timeout:48000})
   }
   await p.waitForTimeout(870);await shot('walk');
   const before=(await diary()).realLast;
   await name('색연필길 사진 찍기');await shot('wide');
   await p.setViewportSize(tall);await shot('tall');await tap('#shutter');await p.waitForSelector('#shot');
   assert((await p.locator('#modalTitle').innerText()).includes(title));await shot('album');
   await name('앨범에 담기');await tap('#exitPhoto');
   const v=(await diary()).realLast;
   assert(Math.hypot(v.x-before.x,v.z-before.z)<.1);
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await shot('return');
   const d=await diary();assert(d.landmarkPhotos.includes(title));assert(d.collection.some(t=>t.startsWith(title+' · ')));
   assert(Math.hypot(d.realLast.x-before.x,d.realLast.z-before.z)<.1);
   if(!direct){
     assert.equal(d.realLast.id,'campuswalk');
     if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
     await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:94000});await shot('finish');
     await tap('#openMap');const link=p.locator('.continuations button').filter({hasText:'성수 방면'});
     await link.waitFor();await shot('join');await link.tap();
     const s=await diary();assert.equal(s.realLast.id,'airmail');
     assert(s.collection.includes('행당동 → 성동교 · 행당 대학가 산책 도장'))
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,direct?'photo link':'walk and join','gallery photo, stamp and restoration')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
