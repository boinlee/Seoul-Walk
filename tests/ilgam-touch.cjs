/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/ilgam-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
     await p.locator('.starts button').nth(8).tap();await name(title);await p.waitForSelector('#osmCredit');
     await p.waitForSelector('#overlay',{state:'hidden'})
   };
   const save=async label=>{
     await tap('#shutter');await p.waitForSelector('#shot');assert.match(await p.locator('#modalTitle').innerText(),label);
     await name('앨범에 담기');await tap('#exitPhoto')
   };
   const scenes=[
     ['일감호 서쪽 물가','달토끼 별 잇기',9,'달토끼의 종이배','가을','맑음',18],
     ['일감호 동쪽 물가','가오리연 별 잇기',7,'바람을 탄 가오리연','여름','비',20],
     ['일감호 섬 전망길','고래 별 잇기',9,'은하를 헤엄치는 고래','겨울','눈',22]
   ];
   for(const [i,[place,button,n,title,season,weather,h]] of scenes.entries()){
     if(i)await p.setViewportSize(tall);
     await enter(place);
     await tap('#climateBtn');await name(h+'시');await name(season);await name(weather);await name('이 풍경으로 걷기');
     await p.waitForTimeout(740);await shot('view-'+i);
     if(i===1)await p.setViewportSize(wide);
     await name(button);await shot('start-'+i);
     await name('1번 별');await name('3번 별');assert.match(await p.locator('.starProgress').innerText(),/2번 별/);
     await name('다시 잇기');
     for(let j=1;j<=n;j++){
       await name(j+'번 별');
       if(j===4)await shot('drawing-'+i)
     }
     const bounds=await p.locator('.nightBoard').boundingBox(),line=await p.locator('.nightBoard polyline').boundingBox();
     assert(line.width>bounds.width*.55&&line.height>bounds.height*.54);
     await shot('done-'+i);await name('별빛 사진 찍기');await shot('sky-'+i);
     if(i===1){await p.setViewportSize(tall);await shot('rain')}
     if(i===2){await p.setViewportSize(wide);await shot('snow')}
     await save(new RegExp(title));
     const progress=await diary();assert(progress.landmarkPhotos.includes(place));
     assert(progress.collection.includes(title+' · 별자리 완성'));
     console.log('saved',place,title);
     if(i!==2){
       await tap('#openMap');await p.waitForSelector('.starts')
     }
   }
   await p.setViewportSize(tall);
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await shot('reload');await name('고래 별 잇기');
   await name('별빛 사진 찍기');await tap('#exitPhoto');
   const d=await diary();assert.equal(d.climate.minutes,1320);
   assert.equal(d.collection.filter(t=>t==='일감호 별빛길 · 세 별자리 도장').length,1);
   assert.equal(d.collection.filter(t=>t.endsWith(' · 별자리 완성')).length,3);
   await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   await tap('#openMenu');await name('여행 앨범');await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===3);
   await shot('album');assert.deepEqual(errors,[]);
   console.log('PASS',url,'three star charts, rain, snow, album, stamp and reload')
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
