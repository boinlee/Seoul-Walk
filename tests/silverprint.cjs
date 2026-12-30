// Real camera, local IndexedDB and street starts. No injected album entries.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/silverprint';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  const tall={width:390,height:844},wide={width:844,height:390};
  const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.68});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(18000);
  const shot=async name=>{await p.waitForTimeout(560);await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})};
  const press=t=>p.getByRole('button',{name:t,exact:true}).tap();
  const tap=s=>p.locator(s).tap();
  const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
  const enter=async key=>{
    await p.goto(url+'?street='+key);await p.waitForSelector('#loader',{state:'hidden',timeout:65000});
    await p.waitForSelector('#osmCredit',{state:'visible'})
  };
  const shoot=async n=>{
    await p.waitForSelector('#shutter');await shot(n);
    await tap('#shutter');await p.waitForSelector('#shot');await press('앨범에 담기');await tap('#exitPhoto')
  };
  const open=()=>press('사진관에 전시하기');
  try{
    await enter('silverprint');await open();await p.getByText(/먼저 사진을 찍고/).waitFor();
    await press('사진관 앞에서 촬영');await shoot('first');
    await enter('magpie');await tap('#climateBtn');await press('20시');await press('눈');await press('이 풍경으로 걷기');
    await shot('garden');await press('호랑이와 사진 찍기');await shoot('tiger');
    await enter('silverprint');await shot('window');await open();await p.setViewportSize(tall);
    await press('다음 사진');await p.getByText(/2 \/ 2.*은하수/).waitFor();await press('이전 사진');
    await p.getByText(/1 \/ 2.*호작도/).waitFor();await shot('pick');
    await press('이 사진 걸기');const id=(await diary()).silverPrint;assert(Number.isSafeInteger(id));
    await p.setViewportSize(wide);await p.waitForTimeout(2600);await shot('mine');
    await p.reload();await p.waitForSelector('#loader',{state:'hidden',timeout:65000});await open();
    assert.equal((await diary()).silverPrint,id);
    await press('사진관 앞에서 촬영');await shot('kept');await tap('#exitPhoto');
    await open();await press('전시 내리기');assert.equal((await diary()).silverPrint,undefined);
    await p.waitForTimeout(2400);await shot('reset');
    // Delete only the photo created by this isolated browser profile.
    await open();await press('이 사진 걸기');assert.equal((await diary()).silverPrint,id);
    await tap('#openMenu');await press('여행 앨범');
    const album=p.locator('.albumGrid button');
    await album.nth(1).waitFor();assert.equal(await album.count(),2);await album.filter({hasText:'장통교 호작도'}).tap();
    await press('삭제');await press('정말 삭제할까요?');await album.first().waitFor();
    assert.equal(await album.count(),1);assert.equal((await diary()).silverPrint,undefined);
    await tap('#exit');await shot('deleted');
    const d=await diary();
    for(const title of ['장통교 호작도','을지 은하수 사진관'])assert(d.landmarkPhotos.includes(title));
    assert.deepEqual(errors,[]);console.log('PASS',url,'two street portraits, exhibition, reload, removal, album deletion')
  }catch(e){await shot('error');console.log(errors);throw e}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
