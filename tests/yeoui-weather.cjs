// Select the walks from the actual Seoul map, then check both directions,
// signs, saved stamps and the nearby menu on a phone-sized viewport.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/park-weather',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390};
 const p=await browser.newPage({viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(17500);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(270);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true});
 const open=async()=>{
   await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   await p.locator('.starts button').nth(6).tap()
 };
 const dock='여의나루 대여소',park='여의도한강공원';
 const plans=[[dock,park,'여름','비','20시',tall],[park,dock,'겨울','눈','22시',wide]];
 try{
  for(const [a,b,s,w,h,screen] of plans){
   await p.setViewportSize(screen);await open();
   const item=btn(a+' → '+b);await item.scrollIntoViewIfNeeded();await shot(s+'-choice');await item.tap();
   await p.waitForSelector('#trail');await tap('#climateBtn');
   for(const key of [h,s,w,'이 풍경으로 걷기'])await btn(key).tap();
   await p.waitForTimeout(480);
   if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
   await tap('#trail');
   for(const m of [85,60,28]){
     await p.waitForFunction(m=>parseFloat(document.querySelector('#routeName').lastChild.textContent)<=m,m);
     await shot(s+'-'+m)
   }
   await p.waitForSelector('#trail',{state:'hidden'});await shot(s+'-arrival');
   await tap('#openMap');await p.locator('.continuations').waitFor();
   const heading=(await p.locator('#content').innerText()).replace(/\s+/g,' ');
   assert(heading.includes('내 위치 · '+b),heading.slice(0,90));
   await shot(s+'-links')
  }
  await open();
  for(const [a,b] of plans)assert.match(await btn(a+' → '+b).getAttribute('aria-description'),/완주/);
  await btn(dock+' → '+park).scrollIntoViewIfNeeded();await shot('stamps');
  assert.deepEqual(errors,[]);console.log('PASS',url,'rain, snow, both park stamps after reload')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
