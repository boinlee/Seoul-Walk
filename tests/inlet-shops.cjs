// Use the regular course chooser and movement controls. DIRECT tests the
// three share links instead, in a fresh page with the same saved diary.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/inlet-shops';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},direct=!!process.env.DIRECT;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.55});
 p.setDefaultTimeout(14500);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const snap=async n=>{await p.waitForTimeout(530);await p.screenshot({path:dir+'/'+n+'.jpg',quality:93})};
 const name=t=>p.getByRole('button',{name:t,exact:true}).tap(),tap=s=>p.locator(s).tap();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 async function start(id){
   await p.goto(url+'?street='+id);await p.waitForSelector('#loader',{state:'hidden',timeout:65000});
   await p.waitForSelector('#osmCredit');await tap('#climateBtn');await name(direct?'18시':'20시');await name('이 풍경으로 걷기')
 }
 try{
   const stops=[
     ['waxbox','노을빛 크레용','뚝섬 노을 크레용','뚝섬 강물 크레용','크레용 고르기'],
     ['fishtail','물비늘 유리공방','살구빛 유리 물고기','옥빛 유리 물고기','유리 물고기 고르기'],
     ['moonbun','자양 달빵집','자양 밤 토끼빵','자양 딸기 토끼빵','토끼빵 고르기']
   ];
   const route=process.env.JAY?'jaybankback':'ttukwalkback';
   if(!direct)process.env.JAY?stops.splice(0,2):stops.pop();
   if(!direct){await start(route);await tap('#runBtn')}
   for(const [id,title,a,b,action] of stops){
     if(direct)await start(id);
     else{
       await tap('#openMap');
       if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
       await p.selectOption('.wayStops',title);await snap(id+'-plan');await name('계속 걷기');await tap('#trail');
       await p.waitForFunction(n=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(n),title,{timeout:145000});
       await p.waitForTimeout(930)
     }
     await snap(id+'-street');const before=(await saved()).realLast;await name(action);await snap(id+'-choice');
     await name(direct?a:b);await name('같이 사진 찍기');await snap(id+'-landscape');
     await p.setViewportSize(tall);await snap(id+'-portrait');
     await tap('#shutter');await p.waitForSelector('#shot');assert((await p.locator('#modalTitle').innerText()).includes(title));await name('앨범에 담기');await tap('#exitPhoto');
     await p.setViewportSize(wide);await p.waitForTimeout(430);
     const d=await saved();assert(d.collection.includes(direct?a:b));
     const r=d.realLast;assert(Math.hypot(before.x-r.x,before.z-r.z)<.11);
     if(!direct)assert.equal(r.id,route);console.log('PASS',id,r.x,r.z)
   }
   if(!direct){
     const before=(await saved()).realLast;
     await tap('#trail');await p.waitForTimeout(5600);await tap('#trail');await snap('resume');
     const r=(await saved()).realLast;assert(Math.hypot(before.x-r.x,before.z-r.z)>15)
   }
   await p.reload();await p.waitForSelector('#loader',{state:'hidden',timeout:65000});
   const d=await saved();assert(stops.every(q=>d.collection.includes(q[direct?2:3])));
   assert.deepEqual(errors,[]);console.log('PASS',url,direct?'links':'follow',d.collection)
 }catch(e){console.log(errors);await snap('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
