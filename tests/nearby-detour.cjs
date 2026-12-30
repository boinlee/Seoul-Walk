/* Check live mobile hit regions, a bridge detour and returning to a saved
   cross-city route. Read only rendered elements and ordinary save data. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/near-detour',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1.5});
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 p.setDefaultTimeout(14000);
 const shot=async n=>{await p.waitForTimeout(260);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const start=i=>p.locator('.starts button').nth(i).tap();
 const saved=async()=> (await diary()).realLast;
 async function point(metresEast,metresSouth){
   const b=await p.locator('.chooseStreet').boundingBox();
   await p.touchscreen.tap(b.x+(.5+metresEast/240)*b.width,b.y+(.5+metresSouth/124.5)*b.height);
   await p.waitForTimeout(220)
 }
 try{
   await p.goto(url+'?map=seoul');await ready();await start(2);await p.selectOption('.destination','9');
   await tap('.depart');await p.waitForSelector('#trail');await tap('#openMap');
   const first=await saved();assert.equal(first.id,'via/2/5/8/9');
   await shot('start');
   await point(-9,-16);await shot('river');assert(await p.locator('.invalidPin').isVisible());
   await point(0,-31);await shot('across');assert((await p.locator('.nearPanel strong').innerText()).includes('지도에 찍은 곳'));
   await tap('.showWay');await p.waitForSelector('#trail');await shot('guide');
   assert.equal((await saved()).id,first.id);assert.equal((await saved()).nearby.title,'지도에 찍은 곳');
   await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기.*지도에 찍은 곳/).tap();
   await p.waitForSelector('#trail');await shot('resume');await tap('#trail');
   await p.waitForTimeout(2300);await shot('bank');await p.waitForTimeout(2730);await shot('bridge');
   await p.waitForFunction(()=>!JSON.parse(localStorage.getItem('wander.v2')).realLast.nearby,null,{timeout:22000});
   await shot('north');const other=await saved();console.log('arrived',other);
   assert(other.z<2382);assert.equal(other.id,first.id);assert.equal(other.step,first.step);
   assert.deepEqual((await diary()).realCourses,[]);assert.match(await p.locator('#routeName').innerText(),/잠실/);
   if(process.env.AUTO_RETURN){
     assert.match(await p.locator('#follow').innerText(),/코스 복귀/);
     await tap('#trail');await p.waitForTimeout(1900);await shot('way-home');
     assert.equal((await saved()).nearby.returning,true);
     await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기.*걷던 코스/).tap();
     await p.waitForSelector('#trail');await shot('home-resume');await tap('#trail');
     await p.waitForFunction(()=>{
       const s=JSON.parse(localStorage.getItem('wander.v2')).realLast;
       return !s.nearby&&s.step>1&&s.z>2405
     },null,{timeout:35000});
     await shot('joined');assert.equal((await saved()).id,first.id);
     assert.match(await p.locator('#follow').innerText(),/멈춤/);
     assert.deepEqual((await diary()).realCourses,[]);assert.deepEqual(errors,[]);
     console.log('PASS',url,'automatic crossing with reload and continuous follow');return
   }
   await tap('#openMap');await shot('return-map');
   const places=await p.locator('.pinList option').allTextContents();console.log(places);
   const index=places.findIndex(t=>t.startsWith('걷던 코스'));
   assert(index>0);await p.selectOption('.pinList',{index});await shot('return-route');
   await tap('.followPin');await p.waitForFunction(()=>!JSON.parse(localStorage.getItem('wander.v2')).realLast.nearby,null,{timeout:28500});
   const back=await saved();console.log('back',back);assert(back.z>2405);
   assert.equal(back.id,first.id);assert.deepEqual((await diary()).realCourses,[]);
   await tap('#openMap');await name('코스 전체');await shot('summary');
   assert.equal(await p.locator('.upcoming').innerText(),'을지로');
   await name('계속 걷기');await p.keyboard.down('w');await p.waitForTimeout(1500);await p.keyboard.up('w');
   await tap('#openMap');await shot('again');assert.deepEqual(errors,[]);
   console.log('PASS',url,'water refusal, map tap, navigation, crossing and detour restore')
 }catch(e){await shot('error');console.error(errors,await saved());throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
