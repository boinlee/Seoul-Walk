/* Simulate a dropped tile and a stale reply when a new street is selected. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  try{
    const p=await browser.newPage({viewport:{width:412,height:860},hasTouch:true,isMobile:true});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    let attempts=0;
    await p.route('**/assets/seoul/8-2.json',r=>++attempts===1?r.abort('connectionreset'):r.continue());
    await p.goto((process.env.BASE_URL||'http://127.0.0.1:8945/')+'?map=seoul');
    await p.waitForSelector('#loader',{state:'hidden',timeout:50000});
    async function start(i){
      await p.locator('.starts button').nth(i).tap();await p.locator('.courseList .main').tap()
    }
    await start(5);await p.waitForSelector('#osmCredit');assert.equal(attempts,2);
    assert.match(await p.locator('#district').textContent(),/을지로/);
    let release,arrived;
    const hold=new Promise(r=>release=r),sent=new Promise(r=>arrived=r);
    await p.route('**/assets/seoul/17-8.json',async r=>{arrived();await hold;await r.continue()});
    await p.tap('#openMap');await start(9);
    await Promise.race([sent,p.waitForTimeout(5000).then(()=>{throw Error('tile request missing')})]);
    await start(4);await p.waitForSelector('#overlay',{state:'hidden'});release();
    await p.waitForTimeout(1600);
    assert.match(await p.locator('#district').textContent(),/익선동/);
    // Reproduce a missing native click after a joystick + camera gesture.
    await p.evaluate(()=>{
      window.addEventListener('click',e=>{
        if(e.isTrusted&&e.target.closest('#openMap'))e.stopImmediatePropagation()
      },true)
    });
    await p.tap('#openMap');await p.waitForSelector('.starts button');
    await p.tap('#exit');
    // An ordinary tap still toggles the running control exactly once.
    await p.tap('#runBtn');await p.waitForTimeout(380);
    assert.equal(await p.locator('#runBtn').getAttribute('aria-pressed'),'true');
    // Start via a direct link, so the regional overview has not yet loaded.
    let count=0,releaseOverview;
    const overviewGate=new Promise(r=>releaseOverview=r);
    await p.route('**/assets/seoul/overview.json',async r=>{count++;await overviewGate;await r.continue()});
    await p.goto((process.env.BASE_URL||'http://127.0.0.1:8945/')+'?street=ikseon');
    await p.waitForSelector('#loader',{state:'hidden',timeout:50000});
    await p.tap('#openMap');await p.waitForSelector('.mapModes .selected');
    assert.equal(count,0);
    const local=await p.locator('.atlasView canvas').getAttribute('aria-label');
    assert.match(local,/240m/);
    const response=p.waitForResponse('**/assets/seoul/overview.json');
    await p.getByRole('button',{name:'서울 전체'}).tap();await p.waitForSelector('.atlasView [role=status]');
    await p.getByRole('button',{name:'내 주변'}).tap();releaseOverview();
    await (await response).finished();await p.waitForTimeout(250);
    assert.equal(count,1);assert.equal(await p.locator('.atlasView canvas').getAttribute('aria-label'),local);
    await p.getByRole('button',{name:'계속 걷기'}).tap();await p.waitForSelector('#overlay',{state:'hidden'});
    assert.deepEqual(errors,[]);
    console.log('PASS · dropped tile, stale start, missing click, single activation, delayed overview')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
