// Desktop input and pagehide during a photo, using a disposable browser profile.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/charm-camera',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});

(async()=>{
  const {charmShops,charmStamp}=await import('../site/dist/districts/companionwalk.js');
  const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(25000);
  const shot=async id=>{await p.waitForTimeout(420);await p.screenshot({path:dir+'/'+id+'.jpg',quality:93})};
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
  const button=name=>p.getByRole('button',{name,exact:true}).click();
  const key=k=>p.keyboard.press(k);
  const ready=async()=>{
    await p.waitForSelector('#osmCredit',{timeout:60000});
    await p.waitForSelector('#loader',{state:'hidden'})
  };
  const position=async()=>{
    await key('m');await p.waitForSelector('#modal');
    const v=(await saved()).realLast;
    await key('Escape');await p.waitForSelector('#modal',{state:'hidden'});return v
  };
  const openCase=async()=>{await p.click('#openMenu');await button('내 인형 상자')};
  const unchanged=(a,b)=>{
    for(const k of ['x','z','yaw','pitch'])assert(Math.abs(b[k]-a[k])<.0001,k+' changed during photo')
  };
  try{
    for(const shop of charmShops){
      await p.goto(url+'?street='+shop.key);await ready();await p.waitForTimeout(580);
      const a=await position();await p.keyboard.down('w');
      try{await p.waitForTimeout(310)}finally{await p.keyboard.up('w')}
      await p.waitForTimeout(105);const b=await position();
      assert(Math.hypot(b.x-a.x,b.z-a.z)>.18,shop.title);
      for(const t of shop.styles){
        await key('e');await button(t.name);await button('산책 계속하기');
        assert.equal((await saved()).charm,t.name)
      }
      console.log('PASS',shop.title)
    }
    const d=await saved();assert.equal(d.collection.filter(x=>x===charmStamp).length,1);
    await p.reload();await ready();await openCase();
    const tiles=p.locator('.plushTile');assert.equal(await tiles.count(),10);
    await shot('case');await tiles.last().scrollIntoViewIfNeeded();await shot('bottom');
    await tiles.first().click();assert.equal((await saved()).charm,'치즈 고양이');
    const before=await position();
    await openCase();await button('인형 안고 찍기');await shot('hug');
    await key('Space');await p.waitForSelector('#shot');await button('앨범에 담기');
    await p.waitForSelector('#modal',{state:'hidden'});await key('Escape');
    await p.waitForSelector('#photo',{state:'hidden'});unchanged(before,await position());
    for(const [i,label] of ['인형 안고 찍기','뒷모습 찍기'].entries()){
      await openCase();await button(label);
      await p.mouse.move(740,405);await p.mouse.down();await p.mouse.move(539,464,{steps:16});await p.mouse.up();
      await shot('rotated-'+i);
      // Leave without closing the lens, then resume by the ordinary map entry.
      await p.goto(url+'?map=seoul');await p.waitForSelector('.starts');
      unchanged(before,(await saved()).realLast);
      await p.getByText(/마지막 위치에서 이어 걷기/).click();await ready();
      await p.waitForTimeout(430);unchanged(before,await position());await shot('restored-'+i)
    }
    await p.click('#openMenu');await button('여행 앨범');
    await p.locator('.albumGrid button').first().waitFor();
    assert.equal(await p.locator('.albumGrid button').count(),1);
    assert.deepEqual(errors,[]);console.log('PASS',url,'10 toys, one stamp, keyboard photo and pagehide in both poses')
  }catch(e){console.log(errors);await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
