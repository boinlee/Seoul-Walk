// Local regression for distant tile latency. Read the active street cells,
// but leave the input loop, clock, coordinates and animation frames intact.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-stream';
assert(['127.0.0.1','localhost'].includes(new URL(base).hostname));
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1.5});
  const errors=[],requests={},holds=new Map();
  page.on('pageerror',e=>errors.push(e.message));
  const tap=s=>page.locator(s).tap();
  const shot=id=>page.screenshot({path:dir+'/'+id+'.jpg',quality:94});
  const release=id=>{holds.get(id)?.();holds.delete(id)};
  try{
    await page.route('**/districts/seoul.js',async route=>{
      const response=await route.fetch(),code=await response.text();
      const anchor='function fill(){';
      assert(code.includes(anchor));
      const expose='window.streetLoad=()=>({x:pos.x,z:pos.z,props:[...props.keys()],pending:[...pending.keys()]});';
      await route.fulfill({response,body:code.replace(anchor,expose+anchor)})
    });
    await page.route(/\/assets\/seoul\/[0-9]+-[0-9]+\.json$/,async route=>{
      const id=route.request().url().split('/').pop().slice(0,-5);
      requests[id]=(requests[id]||0)+1;
      // The first bend briefly exits the prefetch radius and re-enters it.
      // The second area needs a new east tile that no foreground shop uses.
      if((id==='2-4'&&requests[id]>1)||id==='3-3')
        await new Promise(resolve=>holds.set(id,resolve));
      await route.continue().catch(()=>{})
    });
    await page.goto(base+'?map=seoul');await page.waitForSelector('#loader',{state:'hidden',timeout:65000});
    await page.locator('.starts button').nth(7).tap();await page.selectOption('.destination','9');await tap('.depart');
    await page.waitForSelector('#trail');
    await tap('#climateBtn');
    for(const name of ['18시','이 풍경으로 걷기'])await page.getByRole('button',{name,exact:true}).tap();
    await tap('#runBtn');await tap('#trail');
    const records=[];
    for(const [label,x,tile,cell] of [['guitar',2260,'2-4','47-80'],['sinchon',2880.5,'3-3','60-76']]){
      await page.waitForFunction(x=>window.streetLoad().x>=x,x,{timeout:110000});
      const view=await page.evaluate(()=>window.streetLoad());
      records.push({label,cell,...view});
      console.log(label,JSON.stringify(view));
      await shot(label);release(tile)
    }
    await page.waitForFunction(()=>!window.streetLoad().pending.length);
    await page.waitForFunction(()=>window.streetLoad().x>2920);
    await shot('recovered');
    console.log('requests',requests);
    assert.deepEqual(errors,[]);
    assert(records[1].pending.includes('3-3'),'expected a pending adjacent map tile');
    for(const {props,cell,label} of records)assert(props.includes(cell),label+' foreground is missing');
    assert.equal(requests['2-4'],1,'unnecessary reload on a short turn');
    console.log('PASS Hongdae and Sinchon street cells during delayed prefetch')
  }catch(e){await shot('error').catch(()=>{});throw e}
  finally{for(const id of holds.keys())release(id);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
