const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/east-through';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1.45});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(22000);
 const tap=s=>p.locator(s).tap(),name=s=>p.getByRole('button',{name:s,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 const last=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
 const shot=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:94});
 try{
  const back=!!process.env.REVERSE;
  const key=back?'ilgamback':'ilgam';
  await p.goto(url+'?street='+key);await ready();await p.waitForSelector('#trail');
  await tap('#openMap');await name('안내 종료');await tap('#openMap');
  await p.locator('.continuations button').filter({hasText:'일감호'}).tap();
  assert.equal((await last()).id,key);
  await tap('#runBtn');await tap('#trail');await shot('start');
  await p.waitForSelector('#trail',{state:'hidden',timeout:310000});
  const a=await last();assert(!a.id);await shot('arrival');
  await tap('#openMap');await p.waitForSelector('.continuations');await shot('join');
  await p.locator('.continuations button').filter({hasText:back?'연무장길':'잠실대교'}).tap();
  await p.waitForSelector('#trail');const b=await last();
  assert.equal(b.id,back?'yeonmuback':'hanwalk');assert.equal(b.from,back?8:9);
  assert(Math.hypot(a.x-b.x,a.z-b.z)<.01);
  await tap('#trail');await p.waitForTimeout(5260);await shot('continued');
  const c=await last();assert(Math.hypot(a.x-c.x,a.z-c.z)>10);
  console.log('PASS',url,key,'to',b.id,'continued',Math.round(Math.hypot(a.x-c.x,a.z-c.z)),'m');
  assert.deepEqual(errors,[])
 }catch(e){console.log(errors);await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
