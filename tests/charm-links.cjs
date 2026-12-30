// Start from the real map and join the toy walk at the far end of a feeder.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/sc-join',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390};
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,540))});
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:96000});
 try{
   const {companionStarts}=await import('../site/dist/districts/companionwalk.js');
   const back=!!process.env.REVERSE,leg=back?'easttoyback':'westtoy',id=back?'charmwalkback':'charmwalk';
   const end=back?'동교동 방면':'명물길 방면',shop=back?'오늘의 공책':'강의실 레코드';
   await p.goto(url+'?map=seoul');await ready();
   await p.locator('.starts button').nth(7).tap();
   const start=btn(companionStarts.find(([k])=>k===leg)[1]);
   await start.scrollIntoViewIfNeeded();await shot('menu');await start.tap();
   await p.waitForSelector('#osmCredit');await p.waitForSelector('#trail');
   if((await p.locator('#runBtn').getAttribute('aria-pressed'))!=='true')await tap('#runBtn');
   await tap('#climateBtn');await name(back?'20시':'18시');if(back)await name('비');await name('이 풍경으로 걷기');
   await shot('first');await tap('#trail');
   await p.waitForFunction(()=>{const d=JSON.parse(localStorage.getItem('wander.v2'));return d.realLast?.step>=10},null,{timeout:85000});
   await shot('middle');await p.waitForSelector('#trail',{state:'hidden',timeout:155000});await shot('arrival');
   const d=await diary(),before=d.realLast;
   const stamp=(back?'이대 옷장길 → 명물길':'홍대 → 동교동')+' · 신촌 인형길 산책 도장';
   assert(d.collection.includes(stamp));console.log('PASS',stamp);
   await tap('#openMap');const option=p.locator('.continuations button').filter({hasText:end});
   await option.scrollIntoViewIfNeeded();await shot('onward');await option.tap();
   await p.waitForSelector('#trail');await tap('#openMap');const next=(await diary()).realLast;
   assert.equal(next.id,id);assert(next.charmTour);assert.equal(next.stopName,shop);
   assert(Math.hypot(next.x-before.x,next.z-before.z)<.01);await name('계속 걷기');
   await tap('#trail');await btn(shop+' 구경하기').waitFor({timeout:62000});await shot('next');
   assert.deepEqual(errors,[]);console.log('PASS',url,leg,'to',id,'at the same point, first shop',shop)
 }catch(e){await shot('error');console.error(errors.slice(0,3),(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
