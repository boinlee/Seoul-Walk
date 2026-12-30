/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/cinema-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 const take=async()=>{await tap('#shutter');await p.waitForSelector('#shot');await name('앨범에 담기')};
 const journal=async()=>{await tap('#openMenu');await name('산책 수첩')};
 const stub=()=>p.getByRole('button',{name:/별빛극장 시사회 표.*저녁/}).tap();
 try{
   await start('filmshop');await time(18);await shot('stand');await name('윤슬의 필름상회');
   await p.getByLabel('영화 제목').fill('다시 걷고 싶은 저녁');await name('숲길');await shot('empty');
   await name('시사회 표 만들기');await p.waitForSelector('.card canvas');await shot('illustrated');await name('돌아가기');
   assert.deepEqual((await diary()).film.ids,[]);
   await start('carousel');await shot('carousel');await name('회전목마 타기');
   await p.waitForTimeout(881);await name('멈추기');await shot('pony');await take();
   await name('전체 보기');await shot('spire');await take();await name('재생');
   await p.setViewportSize(wide);await shot('horses');await name('가까이');await shot('rider');await take();
   await tap('#toggleHero');await shot('hide');await tap('#exitPhoto');await time(20);
   await name('회전목마 타기');await p.waitForTimeout(1310);await shot('night');await take();await tap('#exitPhoto');
   await start('starlight');await shot('theatre');await name('별빛극장 입장');await name('다시 편집하기');
   const pick=i=>p.locator('.filmRoll button').nth(i).tap();
   for(const i of [2,0,3,1])await pick(i);
   assert.equal(await p.locator('.filmRoll button[aria-pressed=true]').count(),3);
   await pick(2);await pick(1);await shot('editor-wide');await p.setViewportSize(tall);await shot('editor');
   await name('저장하고 상영하기');await p.waitForSelector('#shutter');await name('멈추기');
   await shot('first');await name('다음 컷');await shot('second');await p.setViewportSize(wide);
   await name('다음 컷');await shot('last');await name('재생');await take();await tap('#exitPhoto');
   const saved=(await diary()).film;assert.equal(saved.color,2);assert.equal(saved.ids.length,3);
   assert(saved.ids[0]>saved.ids[2]&&saved.ids[2]>saved.ids[1]);
   await p.reload();await ready();await p.waitForSelector('#osmCredit');
   await name('별빛극장 입장');await name('내 영화 상영');await p.waitForTimeout(950);await shot('premiere');
   await tap('#exitPhoto');await journal();await stub();await p.waitForSelector('.card canvas');await shot('journal');
   const file=p.waitForEvent('download');await p.getByText('표 저장',{exact:true}).tap();
   await (await file).saveAs(dir+'/ticket.jpg');await name('돌아가기');await name('여행 앨범');
   await p.locator('.albumGrid button').nth(1).tap();await name('삭제');await name('정말 삭제할까요?');
   await p.waitForSelector('.albumGrid button');await tap('#exit');await journal();await stub();
   await p.waitForSelector('.card canvas');assert((await p.locator('#content small').innerText()).includes('전차'));
   assert.deepEqual(errors,[]);console.log('PASS',url,'portrait and landscape touch, ride, film, reload, download and deleted frame')
 }catch(e){
   await shot('error').catch(()=>{});console.log(errors);throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
