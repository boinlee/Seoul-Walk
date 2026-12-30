// Visit the share link without injecting a save or editing the game clock.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/theatre';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const pc=!!process.env.PC,bridge=!!process.env.SUPYO;
 const title=bridge?'수표교 물고기등':'충무로 골목극장';
 const tall={width:360,height:760},wide={width:844,height:390},desktop={width:1280,height:720};
 const p=await browser.newPage(pc?{viewport:desktop}:{viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.7});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.stack));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1800))});
 p.setDefaultTimeout(14000);
 const tap=s=>p.locator(s)[pc?'click':'tap'](),btn=name=>p.getByRole('button',{name,exact:true}),name=t=>btn(t)[pc?'click':'tap']();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const shot=async id=>{await p.waitForTimeout(370);await p.screenshot({path:dir+'/'+id+'.jpg',quality:95})};
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 try{
   await p.goto(url+(bridge?'?street=supyo':'?street=chungmuro'));await ready();await p.waitForSelector('#nearby');
   await tap('#climateBtn');await name(pc?'18시':'20시');if(!pc)await name(process.env.SNOW?'눈':'비');
   await name('이 풍경으로 걷기');await shot('street');
   await name(bridge?'물고기등 사진 찍기':'극장 앞 사진 찍기');await p.waitForSelector('#shutter');await shot('portrait');
   if(!pc){await p.setViewportSize(wide);await shot('wide')}
   await tap('#shutter');await p.waitForSelector('#shot');
   await name('앨범에 담기');await tap('#exitPhoto');await shot('return');
   const old=(await saved()).realLast;
   await p.reload();await ready();await shot('reload');
   const d=await saved();assert(d.landmarkPhotos.includes(title));
   assert(d.collection.some(t=>t.includes(title)));
   assert(Math.hypot(old.x-d.realLast.x,old.z-d.realLast.z)<.01);
   assert.deepEqual(errors,[]);
   console.log('PASS',url,pc?'desktop':'mobile',title,'album, reload',old.x,old.z)
 }catch(e){await shot('error').catch(()=>{});console.error(errors);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
