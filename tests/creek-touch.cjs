/* Real atlas clicks and touch photos in fresh browser storage. No location overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/creek-touch';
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
   ['moonhare','청계광장 달토끼등','달토끼와 떡 찧기',...(process.env.NIGHT?['겨울','눈',20]:['가을','맑음',18])],
   ['silkwings','광통교 나비등','나비 날개 물들이기',...(process.env.NIGHT?['여름','비',20]:['봄','맑음',18])],
   ['bluedragon','청계천 청룡등','청룡과 여의주 놀이',...(process.env.NIGHT?['가을','맑음',22]:['여름','맑음',18])]
 ];
 try{
   await p.goto(url+'?map=seoul');await ready();
   for(const [i,[key,title,button,season,weather,hour]] of scenes.entries()){
     await p.setViewportSize(tall);
     if(i)await tap('#openMap');
     await p.locator('.starts button').nth(2).tap();await name(title);
     await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForSelector('#osmCredit');
     await tap('#climateBtn');await name(hour+'시');await name(season);await name(weather);await name('이 풍경으로 걷기');
     await shot(key);
     const before=(await diary()).realLast;
     await name(button);await p.waitForSelector('#shutter');await shot(key+'-first');
     for(let j=0;j<[3,2,2][i];j++){
       await tap('.gondolaView');await p.waitForTimeout(167);await shot(key+'-play-'+j)
     }
     await p.waitForTimeout(1320);await shot(key+'-photo');
     await p.setViewportSize(wide);await shot(key+'-wide');
     await tap('#toggleHero');await shot(key+'-none');await tap('#toggleHero');
     if(i===1)assert.equal((await diary()).creekWing,2);
     if(process.env.NIGHT){await p.setViewportSize(tall);await p.waitForTimeout(420)}
     await tap('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(title));
     await name('앨범에 담기');await tap('#exitPhoto');await shot(key+'-resume');
     assert.equal(await p.locator('.gondolaView').count(),0);
     const d=await diary();assert(d.landmarkPhotos.includes(title));assert(Math.hypot(d.realLast.x-before.x,d.realLast.z-before.z)<.1);
     console.log('PASS',key,d.realLast.x,d.realLast.z)
   }
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
   await p.getByRole('button',{name:scenes[2][2],exact:true}).waitFor();
   const d=await diary();assert(d.collection.includes('청계천 등불길 · 물 위의 세 친구'));
   await tap('#openMenu');await name('산책 수첩');await name('청계천 세 컷  ·  3/3');
   await p.waitForSelector('.creekPrint canvas');await shot('journal-film');
   const size=await p.locator('.creekPrint canvas').evaluate(c=>[c.width,c.height]);
   assert.deepEqual(size,[1500,process.env.NIGHT?1410:1630]);
   const [download]=await Promise.all([p.waitForEvent('download'),tap('.creekPrint a')]);
   await download.saveAs(dir+'/triptych.jpg');
   await name('돌아가기');await tap('#exit');
   await tap('#openMap');await p.locator('.starts button').nth(2).tap();await name('청계 등불 사진관');
   await p.waitForSelector('#nearby');await shot('studio');
   await name('은호의 등불 사진관');await name('청계천 세 컷 만들기');await p.waitForSelector('.creekPrint canvas');
   assert((await p.locator('#overlay small').innerText()).includes('내 사진 3장'));
   await p.setViewportSize(process.env.NIGHT?wide:tall);await shot('studio-film');
   await name('돌아가기');await name('청계천 세 컷 만들기');await p.waitForSelector('.creekPrint canvas');await tap('#exit');
   assert((await diary()).collection.includes('청계천 등불 사진관 · 내가 찍은 세 컷'));
   assert.deepEqual(d.realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'creek lanterns, album, saved ground position and reload')
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
