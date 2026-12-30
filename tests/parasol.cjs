/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/parasol-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 try{
   await p.goto(url+'?map=seoul');await ready();
   const enter=async title=>{
     await p.locator('.starts button').nth(8).tap();await name(title);await p.waitForSelector('#osmCredit');
     await p.waitForSelector('#overlay',{state:'hidden'})
   };
   const save=async label=>{
     await tap('#shutter');await p.waitForSelector('#shot');assert.match(await p.locator('#modalTitle').innerText(),label);
     await name('앨범에 담기');await tap('#exitPhoto')
   };
   await enter('연무장길 우산 정원');await time(18);await shot('entrance');
   await name('우산 정원 사진 찍기');await shot('sunset');
   await p.setViewportSize(wide);await shot('wide');await save(/하늘에 핀 우산/);
   assert((await diary()).landmarkPhotos.includes('연무장길 우산 정원'));
   for(const [i,season,weather,h] of [[0,'여름','비',20],[1,'겨울','눈',16],[2,'가을','맑음',22]]){
     if(i===1)await p.setViewportSize(tall);
     await tap('#climateBtn');await name(h+'시');await name(season);await name(weather);await name('이 풍경으로 걷기');
     await p.waitForTimeout(820);await name('우산 정원 사진 찍기');await shot('weather-'+i);
     if(i===2)await save(/우산 정원/);else await tap('#exitPhoto')
   }
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await shot('reload');
   const d=await diary();assert.equal(d.climate.minutes,1320);assert.equal(d.climate.weather,0);
   assert.equal(d.collection.filter(t=>t.startsWith('연무장길 우산 정원')).length,1);
   await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   await tap('#openMenu');await name('여행 앨범');await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===2);
   await shot('album');assert.deepEqual(errors,[]);
   console.log('PASS',url,'umbrella exhibition, rain, snow, night, album and reload')
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
