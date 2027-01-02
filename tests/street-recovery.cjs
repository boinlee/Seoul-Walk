// Reproduce a long mobile outage on the approach to a 1 km map boundary.
// No coordinate, steering, speed, time or rendering overrides.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-recovery';
const east=process.env.EAST==='1',tile=east?'9-2':'5-2',edge=east?9216:5120;
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1.5});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const tap=s=>page.locator(s).tap(),shot=id=>page.screenshot({path:dir+'/'+id+'.jpg',quality:94});
  let offline=true,failures=0,received=false;
  const log=async name=>{
    const state=await page.evaluate(()=>{
      const {x,z,step}=JSON.parse(localStorage.getItem('wander.v2')).realLast;
      return {x,z,step,hint:document.querySelector('#turnHint').textContent,control:document.querySelector('#follow').textContent}
    });
    console.log(name,state,failures);await shot(name);return state
  };
  try{
    const pattern='**/assets/seoul/'+tile+'.json';
    await page.route(pattern,r=>{
      if(offline){failures++;return r.abort('connectionreset')}
      return r.continue()
    });
    page.on('response',r=>{if(r.url().endsWith('/'+tile+'.json')&&r.ok())received=true});
    await page.goto(base+(east?'?map=seoul':'?street=hillwalk'));
    await page.waitForSelector('#loader',{state:'hidden',timeout:65000});
    if(east){
      await page.locator('.starts button').nth(5).tap();await page.selectOption('.destination','8');await tap('.depart')
    }
    await page.waitForSelector('#trail');
    await tap('#climateBtn');
    for(const name of ['18시','이 풍경으로 걷기'])await page.getByRole('button',{name,exact:true}).tap();
    await tap('#runBtn');await tap('#trail');
    const waitX=(x,timeout)=>page.waitForFunction(x=>JSON.parse(localStorage.getItem('wander.v2')).realLast?.x>=x,x,{timeout});
    await waitX(edge-80,240000);
    await page.waitForTimeout(15200);
    const waiting=await log('waiting');
    assert(failures>=2);offline=false;
    await page.waitForTimeout(5500);
    const restored=await log('restored');
    assert(received,'tile never recovered');
    assert.match(waiting.hint,/지도.*불러/);
    assert.match(waiting.control,/멈춤/);
    assert(waiting.x<edge-1);
    assert.match(restored.control,/멈춤/);
    await waitX(edge+65,20000);
    const after=await log('across');
    assert(after.step>waiting.step);
    assert.doesNotMatch(after.hint,/불러/);
    assert.deepEqual(errors,[]);
    console.log('PASS',tile,'resumed without another tap')
  }catch(e){await shot('error').catch(()=>{});throw e}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
