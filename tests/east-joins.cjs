const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/east-joins';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const viewport=process.env.WIDE?{width:844,height:390}:{width:390,height:844};
 const p=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1.45});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(22000);
 const tap=s=>p.locator(s).tap(),name=s=>p.getByRole('button',{name:s,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 const last=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
 const shot=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:94});
 try{
  const cases=[
   ['ilgam',2,'연무장길','yeonmuback',8],
   ['hanwalk',4,'일감호','ilgamback',8],
   ['hanwalkback',4,'일감호','eastrambleback',9],
   ['yeonmu',6,'일감호','eastramble',8],
   ['ilgamback',4,'잠실대교 → 석촌호수','hanwalk',9],
   ['yeonmuback',2,'일감호','ilgam',8],
   ['eastrambleback',4,'잠실대교','hanwalkback',9]
  ];
  for(const [key,count,via,id,from] of cases){
   await p.goto(url+'?street='+key);await ready();await p.waitForSelector('#trail');await p.waitForTimeout(460);
   await tap('#openMap');await name('안내 종료');await tap('#openMap');await p.waitForSelector('.mapActions');await p.waitForTimeout(420);
   const a=await last();assert(!a.id);
   const links=p.locator('.continuations button');assert.equal(await links.count(),count);
   await shot(key);await links.filter({hasText:via}).tap();await p.waitForSelector('#trail');
   const b=await last();assert.equal(b.id,id);assert.equal(b.from,from);assert.equal(b.step,1);
   assert(Math.hypot(b.x-a.x,b.z-a.z)<.01);await shot(key+'-walk');
   if(key==='ilgamback'||key==='hanwalk'){
     await p.goto(url+'?map=seoul');await ready();
     await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#trail');
     const c=await last();assert.equal(c.id,id);assert.equal(c.from,from);
     await tap('#runBtn');await tap('#trail');await p.waitForTimeout(4630);
     const d=await last();assert(Math.hypot(d.x-a.x,d.z-a.z)>10);await shot(key+'-resume')
   }
   console.log('PASS',key,id,from)
  }
  assert.deepEqual(errors,[])
 }catch(e){console.log(errors);await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
