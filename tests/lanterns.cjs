// Exercise the shipped UI, including a fresh page halfway down the hill.
// No position assignment, custom time step, or patched application source.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/lamps',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 const stops=['북아현 달토끼','고갯길 단풍여우','경기대 구름고래'];
 const back=!!process.env.REVERSE,key=back?'lanternwalkback':'lanternwalk';
 if(back)stops.reverse();
 const card=async n=>{
   await tap('#openMenu');await press('산책 수첩');await press('별동물 등불길  ·  '+n+'/3');
   assert.equal(await p.locator('p').filter({hasText:'★'}).count(),n);
   await shot('card-'+n);await tap('#exit')
 };
 try{
   await p.goto(url+'?street='+key);await ready();await p.waitForSelector('#trail');
   if(process.env.NIGHT){await tap('#climateBtn');await press('22시');await press('겨울');await press('눈');await press('이 풍경으로 걷기')}
   await tap('#openMap');if(!await p.locator('.wayStops').isVisible())await press('코스 전체');
   assert.equal(await p.locator('.wayStops').inputValue(),stops[0]);
   await shot('plan');await press('계속 걷기');await tap('#runBtn');
   for(const [i,title] of stops.entries()){
     await tap('#trail');
     await p.waitForFunction(name=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(name),title,{timeout:100000});
     const q=(await read()).realLast;assert.deepEqual(q.visitedStops,stops.slice(0,i+1));
     await shot('stop-'+i);console.log(title,q.x,q.z,q.stopName);
     await press(title.split(' ')[1]+' 등불 내리기');await p.waitForSelector('#shutter');
     await p.waitForTimeout(1470);await shot('photo-'+i);
     if(!pc){await p.setViewportSize(tall);await shot('tall-'+i);await p.setViewportSize(wide)}
     await press('하늘로 올리기');await p.waitForTimeout(1470);await shot('sky-'+i);
     await press('곁으로 내리기');await p.waitForTimeout(1470);
     await tap('#toggleHero');await shot('lamp-'+i);await tap('#toggleHero');
     await tap('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(title));
     await press('앨범에 담기');await tap('#exitPhoto');
     assert.deepEqual((await read()).landmarkPhotos,stops.slice(0,i+1));
     const now=(await read()).realLast;
     assert.equal(now.id,key);assert(Math.hypot(q.x-now.x,q.z-now.z)<.18);
     if(i===0)await card(1);
     if(i===1){
       await p.goto(url+'?map=seoul');await ready();
       await hit(p.getByText(/마지막 위치에서 이어 걷기/));await p.waitForSelector('#trail');
       assert.equal((await read()).realLast.stopName,stops[2]);
       await tap('#runBtn');await shot('resume')
     }
   }
   await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:80000});
   const d=await read();
   assert(d.collection.includes('북아현 별동물 등불길 · 등불 세 송이'));
   assert(d.collection.some(x=>x.endsWith('별동물 등불길 산책 도장')));
   await shot('finish');await tap('#openMap');await shot('onward');
   await p.reload();await ready();await tap('#exit');await card(3);
   await tap('#openMenu');await press('여행 앨범');await p.locator('.albumGrid button').nth(2).waitFor();
   assert.equal(await p.locator('.albumGrid button').count(),3);await shot('album');
   await press('별동물 등불 엽서 만들기');
   const link=p.locator('.railActions a[href]');
   for(const [i,name] of ['살구빛','남빛','비취빛'].entries()){
     await press(name);await link.waitFor();
     const save=p.waitForEvent('download');await hit(link);
     const file=await save;await file.saveAs(dir+'/print-'+i+'.jpg');
     assert(file.suggestedFilename().includes(name));
     assert(fs.statSync(dir+'/print-'+i+'.jpg').size>80000)
   }
   await shot('print-preview');
   if(!pc){await p.setViewportSize(tall);await shot('print-tall');await p.setViewportSize(wide)}
   await press('앨범에 담기');await p.getByRole('button',{name:'앨범에 담았어요'}).waitFor();
   await press('앨범으로');await p.locator('.albumGrid button').nth(3).waitFor();
   assert.equal(await p.locator('.albumGrid button').count(),4);await shot('album-print');
   assert.deepEqual(errors,[]);console.log('PASS',url,key,'three stops, return, album, bookmark and stamp after reload')
 }catch(e){console.error(errors,(await read())?.realLast);await shot('error').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
