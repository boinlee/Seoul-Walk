// Exercise the shipped UI, including a fresh page after the first win.
// No position assignment, custom time step, or patched application source.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/fair',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844},pc=!!process.env.PC;
 const p=await browser.newPage(pc?{viewport:{width:1200,height:730}}:{viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(16000);
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))});
 const hit=l=>pc?l.click():l.tap(),tap=s=>hit(p.locator(s)),press=name=>hit(p.getByRole('button',{name,exact:true}));
 const shot=async name=>{await p.waitForTimeout(410);await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:75000});
 const title='행당 별고리 마당',stamp=title+' · 세 친구의 금메달';
 try{
   const key=process.env.WALK||'ringfair';
   await p.goto(url+'?street='+key);await ready();await p.waitForSelector('#osmCredit');
   if(process.env.NIGHT){await tap('#climateBtn');await press('22시');await press('겨울');await press('눈');await press('이 풍경으로 걷기')}
   if(key!=='ringfair'){
     await tap('#openMap');if(!await p.locator('.wayStops').isVisible())await press('코스 전체');
     const list=p.locator('.wayStops');await list.selectOption({value:title});
     await shot('plan');await press('계속 걷기');await tap('#runBtn');await tap('#trail');
     await p.waitForFunction(name=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(name),title,{timeout:90000})
   }
   await shot('entry');await press('고리 던지기');await p.waitForSelector('.ringThrow');
   await shot('aim');
   if(!pc){await p.setViewportSize(tall);await shot('portrait')}
   async function fire(name,score,first=false){
     const b=p.locator('.ringThrow'),rect=await b.boundingBox();
     await p.waitForFunction(()=>document.querySelector('.ringThrow').dataset.aim!=='');
     await p.waitForFunction(target=>document.querySelector('.ringThrow').dataset.aim!==target,name);
     await p.waitForFunction(target=>document.querySelector('.ringThrow').dataset.aim===target,name);
     if(pc)await p.keyboard.press('f');else await p.touchscreen.tap(rect.x+rect.width*.5,rect.y+rect.height*.5);
     await p.waitForSelector('.ringThrow:disabled',{timeout:1800});
     if(first)await shot('toss');
     await p.waitForSelector('.ringThrow:enabled');
     console.log(name,await p.locator('.ringBar').textContent());
     if(score===0)assert.match(await p.locator('.ringHint').innerText(),/다시 한 번/);
     assert.equal((await read()).starRings||0,score)
   }
   await fire('',0);await fire('오리',1,true);await shot('first');await fire('오리',1);
   await tap('#exitPhoto');
   await tap('#openMenu');await press('산책 수첩');await press(title+'  ·  1/3');await shot('card-one');await tap('#exit');
   await p.goto(url+'?map=seoul');await ready();await hit(p.getByText(/마지막 위치에서 이어 걷기/));
   await press('고리 던지기');await p.waitForSelector('.ringThrow');
   await shot('resume');await fire('펭귄',5);
   if(!pc)await p.setViewportSize(wide);
   await fire('고양이',7);await shot('prize');
   await press('기념사진');await shot('pose');
   if(!pc){await p.setViewportSize(tall);await shot('tall-pose');await p.setViewportSize(wide)}
   await tap('#shutter');await p.waitForSelector('#shot');
   assert((await p.locator('#modalTitle').innerText()).includes(title));
   await press('앨범에 담기');await tap('#exitPhoto');
   await p.goto(url+'?street=ringfair');await ready();await p.waitForSelector('#osmCredit');
   const d=await read();assert.equal(d.starRings,7);assert.equal(d.collection.filter(x=>x===stamp).length,1);
   assert(d.landmarkPhotos.includes(title));await tap('#openMenu');await press('산책 수첩');
   await press(title+'  ·  3/3');await shot('card');await press('여행 앨범 보기');await p.locator('.albumGrid button').first().waitFor();
   await shot('album');await tap('#exit');await press('고리 던지기');await fire('오리',7);
   assert.equal((await read()).collection.filter(x=>x===stamp).length,1);await tap('#exitPhoto');
   assert.equal(await p.locator('.ringThrow').count(),0);
   assert.deepEqual(errors,[]);console.log('PASS',url,key,pc?'keyboard':'touch','3 targets, miss, duplicate, save, reload, pose, journal, album')
 }catch(e){console.error(errors);await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
