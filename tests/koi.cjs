// Light both bridge lanterns on a walk or via each share link.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/ny-fish',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},snow=!!process.env.SNOW;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:96000});
 const start=async id=>{
   await p.goto(url+'?street='+id);await ready();await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR||20)+'시');if(snow)await name('눈');await name('이 풍경으로 걷기')
 };
 try{
   const direct=!!process.env.DIRECT;
   if(!direct){await start('wonhyowalk');await tap('#runBtn')}
   const cases=[
     ['apricotfin','살구빛 비단잉어','비단잉어 등 밝히기',snow?'진달래빛':'살구빛'],
     ['bluefin','쪽빛 비단잉어','달빛 잉어 등 밝히기',snow?'살구빛':'쪽빛']
   ],stamp='원효대교 · 두 마리의 비단잉어';
   for(const [key,title,action,hue] of cases){
     if(direct)await start(key);
     else{
       await tap('#openMap');
       if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
       await p.selectOption('.wayStops',title);await shot(key+'-plan');await name('계속 걷기');
       await tap('#trail');await p.waitForFunction(n=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(n),title,{timeout:170000})
     }
     await btn(action).waitFor({timeout:15000});await shot(key+'-door');
     const before=(await diary()).realLast;
     await name(action);await name(hue);await shot(key+'-choice');await name('잉어와 사진 찍기');
     await shot(key+'-photo');await p.waitForTimeout(1250);await shot(key+'-moving');
     await p.setViewportSize(tall);await shot(key+'-tall');await tap('#toggleHero');await shot(key+'-solo');
     await tap('#toggleHero');await p.setViewportSize(wide);await tap('#shutter');await p.waitForSelector('#shot');
     const label=title+' · '+hue+' 등불';assert((await p.locator('#modalTitle').innerText()).includes(label));
     await shot(key+'-album');await name('앨범에 담기');await tap('#exitPhoto');
     const d=await diary(),after=d.realLast;assert(d.collection.includes(label));assert.equal(d.collection.includes(stamp),key==='bluefin');
     assert(Math.hypot(before.x-after.x,before.z-after.z)<.01);console.log('PASS',key,hue)
   }
   if(!direct){
     await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:65000});await shot('finish');
     await tap('#openMap');await p.locator('.continuations button').filter({hasText:'여의도한강공원 방면'}).tap();
     assert.equal((await diary()).realLast.id,'yeouiwalk')
   }
   await p.reload();await ready();
   const saved=await diary();assert(saved.collection.includes(stamp));
   assert.deepEqual(saved.bridgeInk,snow?[2,0]:[0,1]);assert.deepEqual(errors,[]);
   console.log('PASS',url,direct?'share links':'walk and join',stamp,'reload')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
