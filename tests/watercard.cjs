/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/watercard',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 try{
   await p.goto(url+'?map=seoul');await ready();
   const enter=async title=>{
     await p.locator('.starts button').nth(9).tap();await name(title);await p.waitForSelector('#osmCredit');
     await p.waitForSelector('#overlay',{state:'hidden'})
   };
   const save=async label=>{
     await tap('#shutter');await p.waitForSelector('#shot');assert.match(await p.locator('#modalTitle').innerText(),label);
     await name('앨범에 담기');await tap('#exitPhoto')
   };
   const climate=async(season,weather,h)=>{
     await tap('#climateBtn');await name(h+'시');await name(season);await name(weather);await name('이 풍경으로 걷기');
     await p.waitForTimeout(530)
   };
   await enter('잠실대교 수달 여울');await climate('가을','맑음',18);await shot('otters');
   await name('수달 가족 관찰하기');await shot('family');
   await p.setViewportSize(wide);await shot('wide');await tap('#toggleHero');await shot('rail');
   await tap('#toggleHero');await save(/강물 위 수달 가족/);
   await tap('#openMap');await enter('잠실대교 종이배 나루');await climate('여름','비',20);
   await name('종이배 접기');await name('비취 물결');await shot('paper');
   const line='한강에서 만난 우리의 여름';
   await p.locator('#content textarea').fill(line);await name('자줏빛 밤');
   assert.equal(await p.locator('#content textarea').inputValue(),line);
   await name('종이배 띄우기');await shot('purple');
   await p.setViewportSize(tall);await shot('rain');await save(/자줏빛 밤/);
   await climate('가을','맑음',18);await shot('flotilla');await name('종이배 접기');await shot('letter');
   await name('비취 물결');await name('종이배 띄우기');await shot('green');await save(/비취 물결/);
   await climate('겨울','눈',22);await name('종이배 접기');await name('살구 노을');await name('종이배 띄우기');
   await shot('winter');await tap('#exitPhoto');
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await shot('restored');
   const record=await diary();assert.equal(record.boatLine,line);assert.equal(record.paperBoat,0);
   for(const name of ['잠실대교 수달 여울','잠실대교 종이배 나루'])assert(record.landmarkPhotos.includes(name));
   assert.equal(record.collection.filter(s=>s==='잠실대교 · 한강 물빛 사진 도장').length,1);
   await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   await tap('#openMenu');await name('여행 앨범');await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===3);
   await shot('album');assert((await p.locator('.albumGrid').innerText()).includes(line));assert.deepEqual(errors,[]);
   console.log('PASS',url,'otters, 3 sail colors, message, summer rain, winter snow, album, stamp and reload')
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
