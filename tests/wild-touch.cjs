/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/wild-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(14000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 let packs=0;
 p.on('response',r=>{if(r.url().endsWith('/woodland.glb')&&r.ok())packs++});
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
 const take=async()=>{await tap('#shutter');await p.waitForSelector('#shot');await name('앨범에 담기')};
 const journal=async()=>{await tap('#openMenu');await name('산책 수첩')};
 const spots=['squirrel','duck','fawn','owl'];
 const buttons=['도토리 보기','물결 따라가기','꽃향기 기다리기','눈 맞추기'];
 const book=async()=>{await journal();await p.getByRole('button',{name:/남산 숲 도감/}).tap();await p.waitForSelector('.natureBook canvas')};
 try{
   for(const [j,key] of spots.entries()){
     await start(key);await time(j===3?20:18);await shot(key+'-path');
     await tap('#nearby');await p.waitForSelector('#shutter');await shot(key+'-close');
     await name(buttons[j]);await p.waitForTimeout(790);
     await shot(key+'-action');await take();
     await name('함께 찍기');await shot(key+'-wide');
     assert(await p.locator('#toast').isHidden());
     await name('인물 숨기기');await name('인물 보이기');await p.setViewportSize(wide);
     await shot(key+'-portrait');await name('가까이');assert(await p.locator('#toggleHero').isHidden());await shot(key+'-animal');
     await name('한 번 더');await p.waitForTimeout(664);await take();
     await tap('#exitPhoto');await p.setViewportSize(tall);
     assert((await diary()).wildFrames[key])
   }
   assert(packs>=4,'Blender model failed to load');
   await start('wildtea');await time(18);await shot('tea');await name('하람과 차 우리기');await name('매화차');
   await name('물 붓기');await p.waitForTimeout(1900);await shot('cup');await name('마시고 도감에 꽃 붙이기');
   await p.reload();await ready();await p.waitForSelector('#osmCredit');await book();
   await shot('book');await p.setViewportSize(wide);await shot('book-wide');
   const download=p.waitForEvent('download');await p.getByText('도감 저장',{exact:true}).tap();
   await (await download).saveAs(dir+'/fieldbook.jpg');await name('돌아가기');
   const d=await diary();assert.equal(d.herbalTea,1);assert.equal(Object.keys(d.wildFrames).length,4);
   assert(d.collection.includes('남산 숲 도감 · 네 동물 사진 도장'));
   await name('여행 앨범');await p.locator('.albumGrid button').first().tap();await name('삭제');await name('정말 삭제할까요?');
   await p.waitForSelector('.albumGrid button');await tap('#exit');await book();await shot('deleted');
   assert.deepEqual(errors,[]);console.log('PASS',url,'4 animal actions, portraits, album, tea, field book export and reload')
 }catch(e){
   await shot('error').catch(()=>{});console.log(errors);throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
