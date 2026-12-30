// Test the ten actual district starts through the atlas, without moving the player in code.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/city-joins';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  try{
    const cases=[[2,'0-1'],[4,'7-1'],[4,'1-2'],[2,'3-6'],[3,'4-5'],[4,'4-5'],[2,'3-6'],[3,'7-1'],[6,'5-8'],[3,'8-9']];
    for(const [i,[count,id]] of cases.entries()){
      const p=await browser.newPage({viewport:i%2?{width:844,height:390}:{width:375,height:812},isMobile:true,hasTouch:true,deviceScaleFactor:1.4});
      p.setDefaultTimeout(23000);
      const errors=[];p.on('pageerror',e=>errors.push(e.message));
      const tap=s=>p.locator(s).tap(),click=name=>p.getByRole('button',{name,exact:true}).tap();
      const pos=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
      const snap=n=>p.screenshot({path:dir+'/'+i+'-'+n+'.jpg',quality:93});
      await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:65000});
      await p.locator('.starts button').nth(i).tap();
      await p.locator('.courseList .course').first().tap();
      await p.waitForSelector('#trail');await p.waitForTimeout(540);
      const a=await pos();assert.equal(a.from,i);
      await tap('#openMap');await click('안내 종료');await tap('#openMap');
      const next=p.locator('.continuations button');
      await next.first().waitFor();assert.equal(await next.count(),count);
      await click('서울 전체');assert(await next.first().isHidden());
      await click('내 주변');assert(await next.first().isVisible());await snap('join');
      await next.last().tap();await p.waitForSelector('#trail');await snap('start');
      const b=await pos();assert.equal(b.id,id);assert.equal(b.from,i);assert.equal(b.step,1);
      assert(Math.hypot(a.x-b.x,a.z-b.z)<.01);
      assert.deepEqual(errors,[]);console.log('PASS',i,count,id);
      await p.close()
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
