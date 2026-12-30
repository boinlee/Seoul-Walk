/* Select a stop on the full walk, restore from local storage and follow both ways without warping. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/waystops-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 const from=Number(process.env.FROM||2),to=Number(process.env.TO||9),place=process.env.STOP||'을지 활판소';
 try{
   await p.goto(url+'?map=seoul');await ready();await start(from);await p.selectOption('.destination',String(to));
   await p.selectOption('.wayStops',place);
   assert.match(await p.locator('.stampmap').getAttribute('aria-label'),new RegExp(place));
   await shot('plan');
   await tap('.depart');await p.waitForSelector('#trail');
   await shot('depart');let first=await saved();console.log('start',first);
   assert.equal(first.stopName||first.nearby?.title,place);
   if(first.stopName){
     await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
     await p.waitForSelector('#trail');await tap('#openMap');await shot('resume');
     assert.equal(await p.locator('.wayStops').inputValue(),place);
     await p.selectOption('.wayStops','');assert.equal((await saved()).stopName,undefined);
     await p.selectOption('.wayStops',place);await shot('whole');await name('계속 걷기')
   }
   await tap('#runBtn');await tap('#trail');
   const started=Date.now();
   if(from===7&&to===9&&place==='홍대 레드로드')for(const metres of [23300,23270,23250,23230]){
     await p.waitForFunction(m=>{
       const s=document.querySelector('#routeName').textContent.match(/([.\d]+) (k?m)$/);
       return s&&Number(s[1])*(s[2]==='km'?1000:1)<=m
     },metres,{timeout:20000});
     await shot('to-'+metres)
   }
   await p.waitForFunction(()=>{const v=JSON.parse(localStorage.getItem('wander.v2')).realLast;
     return !v.stopName&&!v.nearby&&document.querySelector('#follow').textContent.includes('▶')},null,{timeout:110000});
   await shot('arrival');const there=await saved();console.log('arrived',(Date.now()-started)/1000,there,await p.locator('#trail').innerText());
   assert.equal(there.id,first.id);assert.deepEqual((await diary()).realCourses,[]);
   await p.waitForTimeout(2500);await shot('look');
   const prompt=p.locator('#nearby');
   console.log('prompt',await prompt.innerText());
   if(place==='홍대 레드로드'){
     assert.match(await prompt.innerText(),/거리 공연/);
     await tap('#nearby');await shot('concert');await name('공연 사진 찍기');await shot('stage');
     await tap('#exitPhoto');
   }
   if(place==='을지 활판소'){
     assert.match(await prompt.innerText(),/활판|인쇄/);
     await tap('#nearby');await shot('merchant');await name('인쇄소에 들어가기');
     await p.getByText('골목으로 나가기').waitFor();await shot('inside');
     await tap('#return');await p.waitForSelector('#trail');
     assert.equal((await saved()).step,there.step);assert.equal((await saved()).id,first.id)
   }
   assert(there.visitedStops.includes(place));
   await tap('#openMap');await shot('afterVisit');
   assert(!(await p.locator('.wayStops option').allTextContents()).some(t=>t.startsWith(place)));
   await name('계속 걷기');await tap('#trail');await shot('return');
   await p.waitForFunction(s=>{const v=JSON.parse(localStorage.getItem('wander.v2')).realLast;
     return v.step>s&&!v.nearby&&!v.stopName},there.step,{timeout:45000});
   await shot('continued');await tap('#trail');console.log('continued',await saved());
   assert.equal((await saved()).id,first.id);assert.deepEqual(errors,[]);
   console.log('PASS',url,place)
 }catch(e){await shot('error');console.error(errors,await saved());throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
