/* Visit all three Songpa studios in one ordinary walk from the lake. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/songpa-stops',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 const saved=async()=> (await diary()).realLast;
 try{
   await p.goto(url+'?street=hanwalkback');await ready();await p.waitForSelector('#trail');
   const visited=[];
   for(const [title,entry] of [['산책 엽서','엽서 가게에 들어가기'],['노을 사진관','사진관에 들어가기'],['나루 서점','서점에 들어가기']]){
     await tap('#openMap');
     if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
     await p.selectOption('.wayStops',title);await shot(title+'-plan');await name('계속 걷기');
     if(!visited.length)await tap('#runBtn');
     await tap('#trail');
     await p.waitForFunction(q=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(q),title,{timeout:110000});
     await p.waitForTimeout(900);await shot(title+'-arrival');
     const there=await saved();visited.push(title);assert.equal(there.id,'hanwalkback');
     assert.deepEqual(there.visitedStops,visited);
     await tap('#nearby');await name(entry);await p.getByText('골목으로 나가기').waitFor();await shot(title+'-inside');
     await tap('#return');await p.waitForSelector('#trail');assert.equal((await saved()).step,there.step);
     console.log('PASS',title,there.step,there.visitedStops)
   }
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#trail');await shot('resumed');const again=await saved();
   assert.equal(again.id,'hanwalkback');assert.deepEqual(again.visitedStops,visited);
   await tap('#trail');await p.waitForFunction(n=>JSON.parse(localStorage.getItem('wander.v2')).realLast.step>n,again.step,{timeout:45000});
   await tap('#trail');await shot('continued');assert.deepEqual((await diary()).realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'three stops, re-entry and route resume')
 }catch(e){await shot('error');console.error(errors,await saved());throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
