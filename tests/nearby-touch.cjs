/* Public controls only. No position injection, network mocks or clock changes. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/near-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.5});
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 p.setDefaultTimeout(15500);
 const shot=async n=>{await p.waitForTimeout(215);await p.screenshot({path:dir+'/'+n+'.jpg',quality:93})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:50000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const here=async()=>{await p.waitForSelector('#osmCredit');await p.waitForTimeout(650)};
 const choices=()=>p.locator('.pinList option').allTextContents();
 async function select(title){
   const i=(await choices()).findIndex(t=>t.startsWith(title+' ·'));
   assert(i>0,JSON.stringify(await choices()));await p.selectOption('.pinList',{index:i})
 }
 const visits=[
  ['jongnocinema','종로 달극장','극장 구경하기'],
  ['redroad','홍대 레드로드','거리 공연 보기'],
  ['laketower','달빛 분수','분수 빛 고르기'],
  ['euljiprint','을지 활판소','활판소 구경하기'],
  ['lightcourt','을지로 빛마당','별빛 고르기'],
  ['jayang','자양 온실','꽃다발 구경하기'],
  ['mulbit','여의도 물빛무대','불꽃놀이 보기'],
  ['bike','물빛광장 자전거','자전거 빌리기'],
  ['ttukseom','뚝섬역 7번','지하철 타기']
 ];
 try{
   for(const [i,[key,title,label]] of visits.entries()){
     if(process.env.ONLY&&!process.env.ONLY.split(',').includes(key))continue;
     await p.setViewportSize(tall);await p.goto(url+'?street='+key);await ready();await here();
     await tap('#openMap');await p.waitForSelector('.pinList');await shot(key+'-map');
     const before=(await diary()).realLast;
     if(key==='jongnocinema'){
       const b=await p.locator('.chooseStreet').boundingBox();
       await p.touchscreen.tap(b.x+.228*b.width,b.y+.36*b.height)
     }else await select(title);
     await shot(key+'-plan');
     const info=await p.locator('.nearPanel').innerText();console.log('plan',key,info.split('\n')[0]);
     assert(info.startsWith(title),info);
     if(i%2===0){await p.setViewportSize(wide);await shot(key+'-wide')}
     await tap('.followPin');await p.waitForSelector('#trail');await shot(key+'-walk');
     if(key==='jongnocinema'){
       await tap('#trail');await tap('#openMap');await shot('paused');
       const saved=(await diary()).realLast;assert.equal(saved.nearby.title,title);
       await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기.*종로 달극장/).tap();
       await p.waitForSelector('#trail');await shot('restored');
       assert.equal((await diary()).realLast.nearby.title,title);await tap('#trail')
     }
     await p.waitForSelector('#trail',{state:'hidden',timeout:31500});await p.waitForTimeout(300);
     await shot(key+'-arrival');const saved=await diary(),last=saved.realLast;
     console.log('arrive',key,last.x,last.z,await p.locator('#nearby').textContent());
     assert(!last.nearby&&Math.hypot(last.x-before.x,last.z-before.z)>.3);
     assert.equal((await p.locator('#nearby').innerText()).trim(),label);
     await tap('#nearby');await p.waitForSelector('#overlay:not([hidden])');await shot(key+'-action');
     assert.deepEqual(saved.realCourses,[])
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,'nearby walks and interactions')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
