/* Real-time landscape touch walk. Watch the public UI without intercepting
   responses, injecting movement or changing the local save. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-bridge-photo';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1.35});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(22000);
  const tap=s=>p.locator(s).tap(),text=s=>p.getByText(s,{exact:true}).tap();
  const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:55000});
  const shot=name=>p.screenshot({path:dir+'/'+name+'.jpg',quality:94});
  await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(7).tap();
  await p.locator('.course').filter({hasText:'한강'}).tap();await p.waitForSelector('#trail');
  await tap('#runBtn');await tap('#trail');
  const start=Date.now();
  await p.waitForTimeout(2100);await shot('start');
  await p.waitForTimeout(88000);await shot('street');
  console.log('on the way',await p.locator('#routeName').innerText());
  await p.waitForSelector('#nearby.bridgeView',{timeout:200000});
  const elapsed=(Date.now()-start)/1000;
  await shot('arrival');await tap('#nearby.bridgeView');await p.waitForSelector('#shutter');
  await shot('camera');await tap('#shutter');await p.waitForSelector('#shot');
  assert.match(await p.locator('#overlay').innerText(),/서강대교 · 밤섬의 붉은 아치/);
  await shot('preview');await text('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});
  await tap('#exitPhoto');assert.match(await p.locator('#follow').innerText(),/따라 걷기/);
  await tap('#openMap');await p.waitForSelector('canvas[aria-label*="서강대교 사진 지점"]');
  await shot('map');await p.reload();await ready();
  await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#trail');
  assert.match(await p.locator('#routeName').innerText(),/한강/);
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(440);await shot('restored');
  assert.equal(await p.locator('#nearby.bridgeView').count(),0);
  await tap('#openMenu');await text('산책 수첩');
  const title=p.getByText('한강 다리 사진 1/3',{exact:true});
  await title.scrollIntoViewIfNeeded();await shot('journal');await text('여행 앨범');
  await p.waitForSelector('.albumGrid button');await shot('album');
  assert.match(await p.locator('.albumGrid').innerText(),/서강대교 · 밤섬의 붉은 아치/);
  assert.deepEqual(errors,[]);console.log('PASS ·',url,'Hongdae to Sogang Bridge in',elapsed,'s, photo and course restored')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
