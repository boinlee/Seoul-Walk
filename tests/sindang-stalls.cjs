// Walk the real return leg without assigning game coordinates.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/sindang-carts',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},snow=!!process.env.SNOW;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 const start=async id=>{
   await p.goto(url+'?street='+id);await ready();await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR||20)+'시');if(snow)await name('눈');await name('이 풍경으로 걷기')
 };
 try{
   await start('ribbonwalkback');await tap('#runBtn');
   for(const [key,label,item] of [['odeng','꼬치 어묵','가래떡 꼬치'],['cake','찹쌀떡','딸기 찹쌀떡'],['patch','조각보','남빛 조각보']]){
     await tap('#trail');const action=btn(label+' 구경하기');
     await action.waitFor({timeout:60000});await action.tap({timeout:1700});
     await shot(key+'-offer');await name(item);await name('산책 계속하기');
     assert((await diary()).collection.includes(item));await shot(key);
     console.log('PASS',key,item,(await diary()).realLast.x)
   }
   await p.setViewportSize(tall);await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:65000});
   await shot('finish');const saved=await diary();assert(saved.collection.includes('신당 → 동대문 DDP · 퇴계로 수예길 산책 도장'));
   assert.deepEqual(errors,[]);console.log('PASS',url,'reverse walk and three carts')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
