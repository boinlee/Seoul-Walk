/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/jungnang-views',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   await enter('살곶이다리 백로 여울');await time(18);await shot('egret');
   await name('백로 사진 찍기');await shot('birds');await tap('#toggleHero');await shot('hero');
   await tap('#toggleHero');await p.setViewportSize(wide);await shot('birds-wide');await save(/물억새/);
   assert((await diary()).landmarkPhotos.includes('살곶이다리'));
   await time(20);await name('백로 사진 찍기');await shot('birds-night');await tap('#exitPhoto');
   await tap('#openMap');await enter('성동교 바람개비 길');await shot('bridge');
   for(const [i,color] of ['산호 노을','옥빛 물결','라일락 밤'].entries()){
     if(i===2)await p.setViewportSize(tall);
     await name('바람개비 물들이기');if(!i)await shot('choice');
     await name(color);await shot('wind-'+i);assert.equal((await diary()).windPaper,i);
     if(i===1)await save(/옥빛 물결/);else await tap('#exitPhoto')
   }
   assert((await diary()).landmarkPhotos.includes('성동교'));
   assert((await diary()).collection.includes('중랑천 두 다리 · 백로와 바람개비 도장'));
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await name('바람개비 물들이기');
   assert.equal(await p.locator('.lotus .selected').innerText(),'라일락 밤');await name('라일락 밤');await shot('restored');
   await tap('#exitPhoto');await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   await tap('#openMenu');await name('여행 앨범');await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===2);
   await shot('album');assert.deepEqual(errors,[]);
   console.log('PASS',url,'egret, portrait and landscape, all three colors, restore, two prints and stamp')
 }catch(e){console.error(e,errors,(await diary())?.realLast);await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
