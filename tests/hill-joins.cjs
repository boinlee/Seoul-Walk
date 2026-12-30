// Open the actual shared endpoints, stop guidance, then accept the
// adjacent walk. Reload the game to verify the new district and step.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/hill-joins';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  try{
    const cases=[['threadwalkback',/별동물 등불길.*충정로/,'lanternwalk',7],
      ['cinemawalk',/별동물 등불길.*북아현/,'lanternwalkback',7],['hillwalk',/신촌 방면/,'sinchonback',7],['hillwalkback',/광화문 방면/,'saemunan',1],
      ['sinchon',/홍대 방면/,'wausanback',7],['wausanback',/이대 옷장길 방면/,'sinchon',7]];
    for(const [i,[key,label,id,from]] of cases.entries()){
      const p=await browser.newPage({viewport:i?{width:844,height:390}:{width:375,height:812},isMobile:true,hasTouch:true,deviceScaleFactor:1.45});
      p.setDefaultTimeout(23000);
      const errors=[];p.on('pageerror',e=>errors.push(e.message));
      const tap=s=>p.locator(s).tap(),click=name=>p.getByRole('button',{name}).tap();
      const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
      const pos=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
      const snap=n=>p.screenshot({path:dir+'/'+id+'-'+n+'.jpg',quality:93});
      await p.goto(url+'?street='+key);await ready();await p.waitForSelector('#trail');await p.waitForTimeout(680);
      const a=await pos();assert.equal(a.id,key);
      await tap('#openMap');await click('안내 종료');await tap('#openMap');
      await p.waitForSelector('.continuations');await snap('join');
      assert.equal(await p.locator('.continuations button').count(),key==='hillwalk'?4:2);
      await click(label);await p.waitForSelector('#trail');await snap('start');
      const b=await pos();assert.equal(b.id,id);assert.equal(b.from,from);
      assert.equal(b.step,1);assert(Math.hypot(a.x-b.x,a.z-b.z)<.01);
      await tap('#trail');await p.waitForTimeout(3300);await tap('#trail');
      const c=await pos();const d=Math.hypot(c.x-b.x,c.z-b.z);assert(d>9);
      await p.goto(url+'?map=seoul');await ready();
      await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#trail');await p.waitForTimeout(640);
      const e=await pos();assert.equal(e.id,id);assert.equal(e.from,from);
      assert(Math.hypot(c.x-e.x,c.z-e.z)<.1);await snap('restore');
      await tap('#openMap');assert.equal(await p.locator('.continuations').count(),0);
      assert.deepEqual(errors,[]);console.log('PASS',key,id,d.toFixed(1),'m, saved step',e.step);
      await p.close()
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
