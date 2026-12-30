// Open the public workshop, fly each design and restore the same walk.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-kite';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const pc=!!process.env.PC;
 const tall={width:360,height:760},wide={width:844,height:390},desktop={width:1280,height:720};
 const p=await browser.newPage(pc?{viewport:desktop}:{viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.7});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.stack));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1800))});
 p.setDefaultTimeout(14000);
 const tap=s=>p.locator(s)[pc?'click':'tap'](),btn=name=>p.getByRole('button',{name,exact:true}),name=t=>btn(t)[pc?'click':'tap']();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const shot=async id=>{await p.waitForTimeout(370);await p.screenshot({path:dir+'/'+id+'.jpg',quality:95})};
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const hit=pc?'click':'tap';
 const prize='성수 연 공방 · 하늘 높이 방패연 도장';
 const fly=async(i,design)=>{
   await name('방패연 날리기');if(!i)await shot('options');
   await name(design);await p.waitForSelector('.kiteReel');await shot('flight-'+i);
   await name('실 풀기');
   await p.waitForFunction(()=>Number(document.querySelector('.kiteReel output').textContent.split(' ')[0])>=14);
   await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).collection.includes(t),prize);
   await p.waitForTimeout(730);await shot('up-'+i);
   const [strings,shutter,zoom]=await Promise.all(['.kiteReel','#shutter','#zoom'].map(s=>p.locator(s).boundingBox()));
   for(const b of [shutter,zoom])assert(strings.x+strings.width<=b.x||strings.y>=b.y+b.height);
   if(i===0){
     await tap('#toggleHero');await shot('hidden');await tap('#toggleHero');
     if(!pc)await p.setViewportSize(wide);await shot('wide');
     await tap('#shutter');await p.waitForSelector('#shot');await shot('print');
     assert.match(await p.locator('#modalTitle').innerText(),/성수 연 공방 · 홍매화 방패연 · 연실/);
     await name('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'})
   }
   await tap('.kiteReel button');await p.waitForFunction(()=>parseInt(document.querySelector('.kiteReel output').textContent)<8);
   const r=await p.locator('.kiteReel input').boundingBox();
   if(pc)await p.mouse.click(r.x+r.width*.58,r.y+r.height/2);
   else await p.touchscreen.tap(r.x+r.width*.58,r.y+r.height/2);
   const u=Number(await p.locator('.kiteReel input').inputValue());
   assert(u>42&&u<69,'slider '+u);
   await tap('#exitPhoto');assert.equal(await p.locator('.kiteReel').count(),0);
   assert.equal((await saved()).kitePaper,i)
 };
 try{
   if(pc){await p.goto(url+'?street=kite');await ready()}
   else{
     await p.goto(url+'?map=seoul');await ready();
     await p.locator('.starts button').nth(8)[hit]();await name('성수 연 공방')
   }
   await p.waitForSelector('#osmCredit');await tap('#climateBtn');await name('18시');
   await name('이 풍경으로 걷기');await shot('start');
   const begin=(await saved()).realLast;
   await fly(0,'홍매화');await shot('restored');
   await tap('#climateBtn');await name('20시');await name('이 풍경으로 걷기');await fly(1,'청사초롱');
   if(!pc)await p.setViewportSize(tall);
   await tap('#climateBtn');await name('겨울');await name('눈');await name('이 풍경으로 걷기');
   await fly(2,'보랏빛 달');
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/)[hit]();
   await p.waitForSelector('#osmCredit');await name('방패연 날리기');await shot('saved');
   assert.equal(await p.locator('.lotus .selected').innerText(),'보랏빛 달');
   const d=await saved();
   assert.equal(d.collection.filter(s=>s===prize).length,1);
   assert(d.landmarkPhotos.includes('성수 연 공방'));assert(Math.hypot(begin.x-d.realLast.x,begin.z-d.realLast.z)<.05);
   await name('보랏빛 달');await tap('#exitPhoto');await tap('#return');
   await p.waitForSelector('#osmCredit',{state:'hidden'});await tap('#openMenu');await name('여행 앨범');
   await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===1);await shot('album');
   assert.deepEqual(errors,[]);console.log('PASS',url,pc?'PC':'touch','3 designs, reel, stamp x1, album, hidden, restore')
 }catch(e){await shot('error').catch(()=>{});console.error(errors.slice(0,3));throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
