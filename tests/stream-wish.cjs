/* Unmodified game, emulated phone. Use the actual start, photo and journal UI. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/cheonggye-wish',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.45});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,480))});
 const shot=async n=>{await p.waitForTimeout(300);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const wish='내년에도 이 길을 함께 걷자.';
 try{
  p.setDefaultTimeout(14000);
  await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(2).tap();
  await p.locator('.course').filter({hasText:'익선동'}).tap();await p.waitForSelector('#trail');
  await tap('#climateBtn');await name('22시');await name('이 풍경으로 걷기');
  await name('소원등 띄우기');await name('물에 띄우기');assert(!((await diary()).wishes?.length));
  await p.getByPlaceholder('오늘의 소원').fill(wish);await name('옥빛');await shot('write');
  await name('물에 띄우기');await p.waitForSelector('#shutter');await shot('launch');
  await p.waitForTimeout(4350);await shot('night');
  await p.setViewportSize(tall);await shot('portrait');
  await tap('#toggleHero');await shot('lotus');await tap('#shutter');
  await p.waitForSelector('#shot');await shot('preview');assert.match(await p.locator('#modalTitle').innerText(),/청계천 · 옥빛 소원등/);
  await name('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto');
  await tap('#openMap');await shot('map');await tap('#exit');
  assert.equal((await diary()).wishes[0].body,wish);
  await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#trail');
  await name('소원등 띄우기');await name('내 소원등 다시 보기');await shot('restored');await tap('#exitPhoto');
  await tap('#openMenu');await name('산책 수첩');
  await p.getByText(wish,{exact:true}).scrollIntoViewIfNeeded();await shot('journal');
  await name('여행 앨범');await p.waitForSelector('.albumGrid button');await shot('album');
  assert.match(await p.locator('.albumGrid').innerText(),/청계천 · 옥빛 소원등/);
  await tap('#exit');await p.setViewportSize(wide);
  await name('소원등 띄우기');await p.getByPlaceholder('오늘의 소원').fill('잠깐 남기는 소원');
  await name('달빛');await name('물에 띄우기');await p.waitForSelector('#shutter');await tap('#exitPhoto');
  assert.equal((await diary()).wishes.length,2);await tap('#openMenu');await name('산책 수첩');
  const remove=p.locator('.wishEntry button').first();await remove.tap();
  assert.equal((await diary()).wishes.length,2);await remove.tap();
  assert.deepEqual((await diary()).wishes.map(w=>w.body),[wish]);await tap('#exit');
  await tap('#trail');await p.waitForTimeout(3850);await tap('#trail');await shot('continued');
  assert((await diary()).realLast.id);assert.deepEqual(errors,[]);
  console.log('PASS ·',url,'wish, photo, resume, journal, album, second colour, remove one, continue')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
