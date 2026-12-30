/* Real atlas clicks and touch photos in fresh browser storage. No location overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/glasswing';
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
 const title='서울숲 나비 정원';
 try{
   await p.goto(url+'?map=seoul');await ready();
   await p.locator('.starts button').nth(8).tap();await name(title);
   await p.waitForSelector('#osmCredit');
   for(const [hour,season,weather] of [[18,'가을','맑음'],[20,'여름','비'],[22,'겨울','눈']]){
     await p.setViewportSize(tall);
     await tap('#climateBtn');await name(hour+'시');await name(season);await name(weather);await name('이 풍경으로 걷기');
     await shot(hour+'-entry');await name('유리 나비 사진 찍기');await p.waitForSelector('#shutter');
     await shot(hour+'-portrait');await p.setViewportSize(wide);await shot(hour+'-wide');
     await tap('#toggleHero');await shot(hour+'-garden');await tap('#toggleHero');
     await tap('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(title));
     await name('앨범에 담기');await tap('#exitPhoto');
     assert((await diary()).landmarkPhotos.includes(title));console.log('PASS',hour,season,weather)
   }
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#osmCredit');
   await p.getByRole('button',{name:'유리 나비 사진 찍기',exact:true}).waitFor();
   assert((await diary()).landmarkPhotos.includes(title));assert.deepEqual(errors,[]);
   console.log('PASS',url,'map, butterfly photos, album and reload')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
