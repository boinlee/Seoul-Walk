// Keyboard and mouse, including repeated entry, cancellation and re-fitting.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/snowglobe-pc',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  const p=await browser.newPage({viewport:{width:1280,height:800}});
  p.setDefaultTimeout(18000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300))});
  const press=k=>p.keyboard.press(k),button=name=>p.getByRole('button',{name,exact:true}),click=name=>button(name).click();
  const shot=async n=>{await p.waitForTimeout(340);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
  try{
    await p.goto(url+'?street=ticketflower');await p.waitForSelector('#loader',{state:'hidden',timeout:80000});
    await button('차표 꽃집 구경하기').waitFor();await shot('street');
    await press('m');await button('계속 걷기').waitFor();const begin=(await read()).realLast;await press('Escape');
    await p.keyboard.down('w');await p.waitForTimeout(330);await p.keyboard.up('w');
    await press('m');await button('계속 걷기').waitFor();const end=(await read()).realLast;await press('Escape');
    const distance=Math.hypot(begin.x-end.x,begin.z-end.z);assert(distance>.1);
    await press('e');await click('은행나무');await shot('preview');await press('Escape');assert.equal((await read()).glassTrain,undefined);
    await press('e');await click('벚꽃나무');await click('이 장식으로 정하기');assert.equal((await read()).glassTrain[0],0);
    await click('다시 고르기');await click('은행나무');await click('이 장식으로 정하기');await click('산책 계속하기');
    for(let i=0;i<6;i++){
      await press('e');assert.equal(await button('은행나무').getAttribute('aria-pressed'),'true');
      await click('벚꽃나무');await press('Escape');assert.equal((await read()).glassTrain[0],1)
    }
    await p.locator('#openMenu').click();await click('내 스노볼');await click('기차 멈추기');
    const stage=p.locator('.globeStage');await stage.focus();await press('ArrowRight');await press('ArrowRight');await press('Space');await shot('turned');
    await click('공방 목록');await shot('list');await click('스노볼로 돌아가기');await click('기차 출발');
    await press('Escape');await p.waitForSelector('#osmCredit');await shot('outside');
    assert.deepEqual(errors,[]);console.log('PASS',url,'W',distance,'m, M, E, Esc, rotation, six cancellations, corrected part, paused train and return')
  }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
