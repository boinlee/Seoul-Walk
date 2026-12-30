// Start by hand and use the unmodified in-game walk between four marked walls.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/threadwalk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844},pc=!!process.env.PC;
 const p=await browser.newPage(pc?{viewport:{width:1200,height:730}}:{viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(12000);
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))});
 const hit=l=>pc?l.click():l.tap(),tap=s=>hit(p.locator(s)),press=name=>hit(p.getByRole('button',{name,exact:true}));
 const shot=async name=>{await p.waitForTimeout(430);await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 const stops=['옷장길의 실타래','담장 위의 나비','지붕 위의 초승달','북아현의 선물'];
 const back=!!process.env.REVERSE,tour=back||!!process.env.TOUR;
 const key=tour?(back?'threadwalkback':'threadwalk'):'hillwalk';
 if(back)stops.reverse();
 const card=async n=>{
   await tap('#openMenu');await press('산책 수첩');await press('고양이의 실타래  ·  '+n+'/4');
   const link=p.getByRole('link',{name:'기기에 저장'});
   assert.equal(await link.count(),n===4?1:0);await shot('postcard-'+n);
   if(n===4){
     const download=p.waitForEvent('download');await hit(link);
     const result=await download;
     await result.saveAs(dir+'/thread.png');assert(fs.statSync(dir+'/thread.png').size>50000)
   }
   await tap('#exit')
 };
 try{
   await p.goto(url+'?street='+key);await ready();await p.waitForSelector('#trail');
   if(process.env.NIGHT){await tap('#climateBtn');await press('22시');await press('겨울');await press('눈');await press('이 풍경으로 걷기')}
   const cdp=await p.context().newCDPSession(p);
   if(pc){await p.keyboard.down('w');await p.waitForTimeout(980);await p.keyboard.up('w')}
   else{
     const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-46,id:0}]});
     await shot('joystick');await p.waitForTimeout(540);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   }
   const start=Date.now();
   for(const [i,title] of stops.entries()){
     if(!tour||!i){
       await tap('#openMap');if(!await p.locator('.wayStops').isVisible())await press('코스 전체');
       if(tour)assert.equal(await p.locator('.wayStops').inputValue(),title);
       else await p.selectOption('.wayStops',title);
       if(!i)await shot('plan');await press('계속 걷기')
     }
     if(!i)await tap('#runBtn');
     // Observe presentation intervals only during the approach. Stop at the
     // destination, before Playwright captures screenshots or opens a panel.
     await p.evaluate(()=>{
       const times=[];let last,request;
       const sample=t=>{if(last)times.push(t-last);last=t;request=requestAnimationFrame(sample)};
       request=requestAnimationFrame(sample);
       window.finishSample=()=>{
         cancelAnimationFrame(request);times.sort((a,b)=>a-b);
         return {frames:times.length,fps:Math.round(1000*times.length/times.reduce((a,b)=>a+b,0)),p95:Math.round(times[Math.floor(.95*times.length)]),long:times.filter(t=>t>=100).length}
       }
     });
     await tap('#trail');
     await p.waitForFunction(name=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(name),title,{timeout:66000});
     const stats=await p.evaluate(()=>window.finishSample());
     const q=(await read()).realLast;assert.deepEqual(q.visitedStops,stops.slice(0,i+1));
     await shot('stop-'+i);
     console.log(title,(Date.now()-start)/1000,q.x,q.z,Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576)+' MiB',stats);
     await press('실타래 벽화 '+(back?4-i:i+1)+'편 찍기');await p.waitForSelector('#shutter');await shot('photo-'+i);
     if(!pc){await p.setViewportSize(tall);await shot('tall-'+i);await p.setViewportSize(wide)}
     await tap('#toggleHero');await shot('wall-'+i);await tap('#toggleHero');
     await tap('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(title));
     await press('앨범에 담기');await tap('#exitPhoto');
     assert.deepEqual((await read()).landmarkPhotos,stops.slice(0,i+1));
     const now=(await read()).realLast;
     assert.equal(now.id,key);assert(Math.hypot(q.x-now.x,q.z-now.z)<.18);
     if(i===0)await card(1);
     if(i===1&&tour){
       await p.goto(url+'?map=seoul');await ready();
       await hit(p.getByText(/마지막 위치에서 이어 걷기/));await p.waitForSelector('#trail');
       assert.equal((await read()).realLast.stopName,stops[2]);
       await tap('#runBtn');await shot('resume')
     }
   }
   if(tour){
     await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:28000});
     assert((await read()).collection.some(x=>x.endsWith('고양이의 실타래 산책 도장')));
     await shot('finish')
   }
   const d=await read();
   assert(d.collection.includes('이대에서 북아현까지 · 고양이의 실타래 엽서'));
   await p.reload();await ready();
   if(tour)await tap('#exit'); // Reopen from the saved walk map and close it before using the journal.
   await card(4);
   await tap('#openMenu');await press('여행 앨범');await p.locator('.albumGrid button').nth(3).waitFor();
   assert.equal(await p.locator('.albumGrid button').count(),4);await shot('album');
   assert.deepEqual(errors,[]);console.log('PASS',url,'four stops, poses, course return, album and PNG after reload')
 }catch(e){console.error(errors,(await read())?.realLast);await shot('error').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
