// Start in the public atlas and exercise both persistence and opting out.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/wild-resume';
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
   for(const key of ['from','id','step','wildTour','stopName','visitedStops'])assert.deepEqual(b[key],a[key]);
   assert(Math.hypot(b.x-a.x,b.z-a.z)<.1);
   await tap('#openMap');await name('코스 전체')
 }
 try{
   await p.goto(url+'?map=seoul');await ready();
   await p.locator('.starts button').nth(3).tap();await snap('list');
   await name('남산 북쪽 숲 · 필동 입구 → 솔바람 고개');await p.waitForSelector('#trail');
   await tap('#climateBtn');await name('여름');await name('20시');await name('이 풍경으로 걷기');
   await tap('#runBtn');await tap('#trail');
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes('필동 다람쥐 숲'),null,{timeout:80000});
   assert.equal((await last()).stopName,'북측순환로 원앙 연못');assert.equal((await last()).wildTour,true);
   await p.waitForTimeout(3200);await snap('rain');await tap('#nearby');await name('도토리 보기');await p.waitForTimeout(720);
   await tap('#shutter');await p.waitForSelector('#shot');await name('앨범에 담기');await tap('#exitPhoto');
   await resume();await snap('resumed');
   assert.equal(await p.locator('.wayStops').inputValue(),'북측순환로 원앙 연못');
   await p.selectOption('.wayStops','');await name('계속 걷기');
   assert(!(await last()).wildTour);assert(!(await last()).stopName);
   await resume();await snap('manual');assert.equal(await p.locator('.wayStops').inputValue(),'');
   await name('계속 걷기');
   assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).wildFrames.squirrel));
   await tap('#climateBtn');await name('겨울');await name('16시');await name('이 풍경으로 걷기');
   await p.waitForTimeout(2060);await snap('snow');
   await tap('#openMap');await name('서울 전체');await p.locator('.starts button').nth(3).tap();
   await name('남산 남쪽 숲 · 솔바람 고개 → 남산 정상');await p.waitForSelector('#trail');
   assert.equal((await last()).id,'wildsouth');
   await tap('#openMap');await name('안내 종료');await tap('#openMap');
   const links=p.locator('.continuations button');assert.equal(await links.count(),2);
   await snap('join');await links.filter({hasText:'필동 입구'}).tap();await p.waitForSelector('#trail');
   assert.equal((await last()).id,'wildnorthback');await snap('fork');
   assert.deepEqual(errors,[]);console.log('PASS',url,'wildlife, photo, resume, manual route, weather, north/south connection')
 }catch(e){console.log(errors);await snap('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
