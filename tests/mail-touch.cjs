/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/mail-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 const start=async key=>{
  await p.goto(url+'?street='+key);await ready();await p.waitForSelector('#osmCredit');await p.waitForTimeout(530)
 };
 try{
   await start('woodpost');await time(18);await shot('wood');await name('밤우편 창구');
   await name('우체통에 넣기');assert(!(await diary()).mailbag);
   await p.locator('textarea').fill('노을을 끝까지 보느라 한 정거장 더 걸었어. 늦게 와도 괜찮아.');
   await name('별밤 우표');await shot('write');await name('우체통에 넣기');
   await name('밤우편 창구');await shot('sent');await name('산책 계속하기');
   await start('airfield');assert.equal((await diary()).mailbag.color,1);
   await shot('airfield');await name('우편 비행기 타기');await shot('pilot');
   await name('이륙하기');await p.waitForTimeout(1450);await name('착륙하기');
   await p.waitForTimeout(2130);assert(!(await diary()).mailbag.air);
   await name('이륙하기');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('wander.v2')).mailbag.air);
   await p.waitForTimeout(2170);await shot('flying-tall');
   await p.setViewportSize(wide);await shot('flight');
   await tap('#toggleHero');await shot('empty');await tap('#toggleHero');
   await tap('#shutter');await p.waitForSelector('#shot');await name('앨범에 담기');
   await tap('#exitPhoto');await shot('return');
   await time(20);await name('우편 비행기 타기');await name('이륙하기');
   await p.waitForTimeout(4930);await shot('night');await tap('#exitPhoto');
   await start('brickpost');await time(20);await shot('brick');
   await name('밤우편 창구');await name('편지 열기');await shot('read-wide');await p.setViewportSize(tall);await shot('read');
   const file=p.waitForEvent('download');await p.getByText('엽서 저장',{exact:true}).tap();
   await (await file).saveAs(dir+'/card.jpg');
   const d=await diary();assert.equal(d.mailbag,undefined);assert.equal(d.letters[0].post.air,true);
   assert(d.collection.includes('뚝섬 밤우편 · 날개 소인'));
   await name('돌아가기');await p.reload();await ready();await p.waitForSelector('#osmCredit');
   await tap('#openMenu');await name('산책 수첩');await shot('journal');
   await p.getByRole('button',{name:/뚝섬 밤우편.*노을/}).tap();await shot('again');
   await name('돌아가기');await tap('#exit');await name('밤우편 창구');
   await p.locator('textarea').fill('걸어서 돌아온 편지');await name('우체통에 넣기');
   await start('woodpost');await name('밤우편 창구');await name('편지 열기');await shot('ground');
   assert.equal((await diary()).letters.length,2);assert((await diary()).collection.includes('뚝섬 밤우편 · 발자국 소인'));
   assert.deepEqual(errors,[]);console.log('PASS',url,'touch, flight controls, album, letters in both directions, download and reload')
 }catch(e){
   await shot('error').catch(()=>{});console.log(errors);throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
