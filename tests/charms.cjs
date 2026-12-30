// Walk to five toy counters, photograph each animal and try on saved charms.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/sc-companion',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},snow=!!process.env.SNOW;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,540))});
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:96000});
 const start=async id=>{
   await p.goto(url+'?street='+id);await ready();await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR||20)+'시');if(snow)await name('눈');await name('이 풍경으로 걷기')
 };
 try{
   const {charmShops,charmStamp}=await import('../site/dist/districts/companionwalk.js');
   const direct=!!process.env.DIRECT,back=!!process.env.REVERSE,alt=!!process.env.ALT;
   const shops=back?charmShops.slice().reverse():charmShops;
   const walk=back?'charmwalkback':'charmwalk';
   const resume=async()=>{
     await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
     await p.waitForSelector('#trail');const v=(await diary()).realLast;assert.equal(v.id,walk);return v
   };
   const run=async()=>{if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn')};
   if(!direct){
     await start(walk);await run();await tap('#openMap');
     if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
     await shot('map');assert.equal(await p.locator('.wayStops').inputValue(),shops[0].title);
     if(process.env.MANUAL){
       await p.selectOption('.wayStops','');await name('계속 걷기');const saved=await resume();
       assert.equal(saved.charmTour,false);assert(!saved.stopName);console.log('PASS manual override');return
     }
     await name('계속 걷기')
   }
   for(const [j,b] of shops.entries()){
     const {key,title,styles}=b,label=styles[alt?1:0].name;
     if(direct)await start(key);
     else{
       if(j===2){
         const saved=await resume();assert(saved.charmTour&&saved.stopName===title);
         assert.equal(saved.visitedStops.length,2);await run();await shot('resume')
       }
       await tap('#trail');
       await p.waitForFunction(name=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(name),title,{timeout:100000})
     }
     await btn(title+' 구경하기').waitFor({timeout:8500});await shot(key+'-door');
     const before=(await diary()).realLast;await name(title+' 구경하기');
     await btn(label).waitFor();await shot(key+'-choices');
     await p.setViewportSize(tall);await shot(key+'-portrait');
     await name(label);await btn('같이 사진 찍기').waitFor();await shot(key+'-receipt');
     const record=await diary();assert.equal(record.charm,label);assert(record.collection.includes(label));
     assert.equal(record.collection.includes(charmStamp),j===4);
     await p.setViewportSize(wide);await shot(key+'-receipt-wide');
     await name('같이 사진 찍기');await shot(key+'-photo');
     await p.setViewportSize(tall);await shot(key+'-tall');await p.setViewportSize(wide);
     const z=p.locator('#zoom'),rect=await z.boundingBox();
     await z.tap({position:{x:rect.width*.95,y:rect.height*.5}});await shot(key+'-close');
     await tap('#shutter');await p.waitForSelector('#shot');assert((await p.locator('#modalTitle').innerText()).includes(label));
     await name('앨범에 담기');await tap('#exitPhoto');
     await shot(key+'-worn');const after=(await diary()).realLast;
     assert(Math.hypot(before.x-after.x,before.z-after.z)<.01);console.log('PASS',key,label,after.stopName)
   }
   if(!direct){
     await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:80000});await shot('end');
     const end=(await diary()).realLast;
     await tap('#openMap');const onward=p.locator('.continuations button').filter({hasText:back?'홍대 방면':'이대 옷장길 방면'});
     await onward.waitFor();await shot('onward');await onward.tap();await p.waitForSelector('#trail');
     await tap('#openMap');const next=(await diary()).realLast;
     assert.equal(next.id,back?'westtoyback':'easttoy');assert(Math.hypot(next.x-end.x,next.z-end.z)<.01)
   }
   await p.reload();await ready();const saved=await diary();assert(saved.collection.includes(charmStamp));
   if(!direct)await tap('#exit');
   await tap('#openMenu');await name('내 인형 상자');await shot('case');
   const owned=shops.map(b=>b.styles[alt?1:0].name);
   const cards=p.locator('.toyShelf .plushTile');assert.equal(await cards.count(),5);
   assert((await p.locator('.plushTile[aria-pressed=true]').innerText()).includes(owned[4]));
   await p.setViewportSize(tall);await shot('case-tall');
   await cards.filter({hasText:owned[0]}).tap();await shot('changed');assert.equal((await diary()).charm,owned[0]);
   await tap('#openMenu');await name('내 인형 상자');await name('인형 보관하기');
   assert.equal((await diary()).charm,null);await shot('original');
   await tap('#openMenu');await name('내 인형 상자');await cards.filter({hasText:owned[2]}).tap();
   assert.equal((await diary()).charm,owned[2]);
   await tap('#openMenu');await name('여행 앨범');const grid=p.locator('.albumGrid button');
   await grid.nth(4).waitFor();assert.equal(await grid.count(),5);await shot('album');
   await grid.first().tap();await shot('kept');
   assert.deepEqual(errors,[]);console.log('PASS',url,direct?'links':walk,'five charms, stamp, case, five photos and restore')
 }catch(e){await shot('error');console.error(errors.slice(0,3),(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
