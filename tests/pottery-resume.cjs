// Start in the public atlas and exercise both persistence and opting out.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/pottery-resume';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true,deviceScaleFactor:1.45});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(22000);
 const tap=s=>p.locator(s).tap(),name=s=>p.getByRole('button',{name:s,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 const last=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
 const snap=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:92});
 async function resume(){
   const a=await last();await p.reload();await ready();
   await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#trail');await p.waitForTimeout(460);
   const b=await last();
   for(const key of ['from','id','step','pottery','stopName','visitedStops'])assert.deepEqual(b[key],a[key]);
   assert(Math.hypot(b.x-a.x,b.z-a.z)<.1);
   await tap('#openMap');await name('코스 전체')
 }
 try{
   await p.goto(url+'?map=seoul');await ready();
   await p.locator('.starts button').first().tap();await snap('list');
   await name('도자기 산책 · 북촌 → 안국 → 익선동');await p.waitForSelector('#trail');
   await tap('#runBtn');await tap('#trail');
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes('북촌 달항아리 공방'),null,{timeout:80000});
   assert.equal((await last()).stopName,'안국 달빛 전시');assert.equal((await last()).pottery,true);
   await resume();await snap('resumed');
   assert.equal(await p.locator('.wayStops').inputValue(),'안국 달빛 전시');
   await p.selectOption('.wayStops','');await name('계속 걷기');
   assert(!(await last()).pottery);assert(!(await last()).stopName);
   await resume();await snap('manual');assert.equal(await p.locator('.wayStops').inputValue(),'');
   assert.deepEqual(errors,[]);console.log('PASS',url,'north tour, resumed at shop, opted out, retained free choice')
 }catch(e){console.log(errors);await snap('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
