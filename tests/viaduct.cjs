/* Keyboard station walks and adjacent trains. No modifications to the game. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/viaduct-pc',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(20000);
 const shot=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:94});
 const click=t=>p.getByRole('button',{name:t,exact:true}).click();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const shotAt=async n=>{await p.waitForTimeout(390);await shot(n)};
 const weather=async (h,v)=>{
   await p.locator('#climateBtn').click();await click(h+'시');await click(v);await click('이 풍경으로 걷기')
 };
 const board=async station=>{
   await click('지하철 타기');await click(station+'역까지 타기');await p.waitForSelector('.railPane')
 };
 const arrive=async (station,skip=true)=>{
   if(skip)await p.keyboard.press('Escape');
   await p.waitForSelector('.railPane',{state:'detached',timeout:58000});
   const a=await saved();assert(a.collection.some(s=>s.endsWith('→ '+station+'역 승차권')));
   console.log(station,a.realLast);await shotAt('arrival-'+station);
   await p.getByRole('button',{name:'지하철 타기',exact:true}).waitFor()
 };
 try{
   await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   const select=async title=>{
     if(!await p.locator('.starts').isVisible())await p.keyboard.press('m');
     await p.locator('.starts button').nth(8).click();
     await click(title);await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForTimeout(540)
   };
   const walk=async key=>{
     await p.keyboard.down('w');await p.waitForSelector('#nearby.transit',{timeout:7000});await p.keyboard.up('w');
     await shotAt(key)
   };
   await select('뚝섬역 2번 출구');await weather(22,'비');await walk('ttukseom');
   await p.keyboard.press('e');await shotAt('picker');await click('성수역까지 타기');
   await p.waitForSelector('.railPane');await shotAt('ttukseom-platform');
   await p.keyboard.press('v');await click('3배속');await p.waitForTimeout(4620);await shot('rain');
   await arrive('성수',false);await board('뚝섬');await arrive('뚝섬');
   await select('건대입구역 6번 출구');await weather(16,'눈');await walk('konkuk');
   await board('구의');await p.keyboard.press('v');await click('3배속');
   await p.waitForTimeout(7200);await shot('snow');await arrive('구의');
   await board('건대입구');await arrive('건대입구');
   await select('구의역 4번 출구');await shotAt('guui');await p.getByRole('button',{name:'지하철 타기',exact:true}).waitFor();
   await select('아차산로 고가길');await weather(18,'맑음');await shotAt('avenue');
   await p.keyboard.down('w');await p.waitForSelector('#nearby.bridgeView',{timeout:6000});await p.keyboard.up('w');
   await click('고가철도 사진 찍기');await p.getByText('지금 전동차가 지나가요',{exact:true}).waitFor();await shotAt('rail-photo');await p.keyboard.press('Space');await p.waitForSelector('#shot');
   await click('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await p.keyboard.press('p');
   const diary=await saved();
   assert(diary.landmarkPhotos.includes('아차산로 고가길'));
   assert.deepEqual(diary.realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'rain, snow, four directional train rides, four station starts, bridge photo')
 }catch(e){await shot('error');console.error(errors,(await saved())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
