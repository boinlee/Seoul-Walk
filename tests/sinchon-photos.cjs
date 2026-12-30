/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/sinchon-murals',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   for(const [id,title,button,photo] of [
     ['whale','동교동 별고래 벽화','별고래 사진 찍기','동교동 별고래'],
     ['pear','이대 배꽃길 벽화','배꽃 사진 찍기','이대 배꽃길']
   ]){
     await p.locator('.starts button').nth(7).tap();await name(title);await p.waitForSelector('#osmCredit');
     await p.waitForSelector('#overlay',{state:'hidden'});await time(18);
     await p.setViewportSize(tall);await shot(id+'-tall');
     await name(button);await tap('#toggleHero');await shot(id+'-portrait');
     await p.setViewportSize(wide);await shot(id+'-wide');
     await tap('#shutter');await p.waitForSelector('#shot');await name('앨범에 담기');await tap('#exitPhoto');
     assert((await diary()).landmarkPhotos.includes(photo));
     await time(20);await name(button);await shot(id+'-night');await tap('#exitPhoto');
     await tap('#openMap')
   }
   assert((await diary()).collection.includes('대학가 두 벽화 · 고래와 배꽃 도장'));
   assert.deepEqual(errors,[]);console.log('PASS',url,'two compositions at dusk and night, portrait and landscape, album')
 }catch(e){console.error(e,errors,(await diary())?.realLast);await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
