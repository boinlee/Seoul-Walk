/* Keyboard or joystick input then uninterrupted in-game follow mode. No coordinate or time overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/pottery-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const mobile=!!process.env.MOBILE;
 const p=await browser.newPage(mobile?{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1.6}:{viewport:{width:1280,height:720}});
 const cdp=await p.context().newCDPSession(p);
 const press=s=>mobile?p.locator(s).tap():p.click(s);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(20000);
 const shot=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:94});
 const click=t=>p.getByRole('button',{name:t,exact:true})[mobile?'tap':'click']();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 try{
   const back=!!process.env.REVERSE;
   const key='0-4',stops=['북촌 달항아리 공방','안국 달빛 전시','익선 달꽃다실'];
   if(back)stops.reverse();
   const guided=!!process.env.GUIDED;
   if(guided)await p.goto(url+'?street=pottery'+(back?'back':''));
   else await p.goto(url+'?map=seoul');
   await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   if(!guided){
     await p.locator('.starts button').nth(back?4:0)[mobile?'tap':'click']();
     await p.selectOption('.destination',String(back?0:4));await press('.depart')
   }
   await p.waitForSelector('#trail');await press('#climateBtn');await click(back?'20시':'18시');await click('이 풍경으로 걷기');
   if(mobile){
     const rect=await p.locator('#joystick').boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
     const drag=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x,y,id:0}]:[]});
     await drag('touchStart',y);await drag('touchMove',y-46);await p.waitForTimeout(890);await shot('joystick');await drag('touchEnd')
   }else{
     await p.keyboard.down('w');await p.waitForTimeout(790);await p.keyboard.up('w')
   }
   await shot('start');await press('#openMap');await click('코스 전체');
   if(guided)assert.equal(await p.locator('.wayStops').inputValue(),stops[0]);
   else await p.selectOption('.wayStops',stops[0]);
   await shot('course');await click('계속 걷기');
   const start=Date.now(),heap=[];
   await p.evaluate(()=>{
     const samples=[];let prev;
     function tick(t){
       if(prev)samples.push(t-prev);
       prev=t;requestAnimationFrame(tick)
     }
     requestAnimationFrame(tick);window.walkFrames=samples
   });
   await press('#runBtn');await press('#trail');
   const sampled=async label=>{
     const q=(await saved()).realLast;
     console.log(label,(Date.now()-start)/1000,Math.round(q.x),Math.round(q.z),q.step);
     heap.push(Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576));
     await shot(label)
   };
   for(const [i,title] of stops.entries()){
     await p.waitForFunction(name=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(name),title,{timeout:165000});
     await p.waitForTimeout(650);await sampled('stop-'+i);
     const q=(await saved()).realLast;assert.equal(q.id,key);
     assert.deepEqual(q.visitedStops,stops.slice(0,i+1));
     await press('#nearby');
     if(title.includes('전시')){
       await p.waitForSelector('#shutter');await shot('outdoor');
       await press('#shutter');await p.waitForSelector('#shot');await click('앨범에 담기');
       await press('#exitPhoto');assert((await saved()).landmarkPhotos.includes(title))
     }else{
       const tea=title.includes('다실');
       await click(tea?'다실에 들어가기':'도자기 공방에 들어가기');
       await p.getByText('골목으로 나가기').waitFor();await shot('inside-'+i);
       const action=tea?'꽃차 고르기':'도자기 빚기';
       if(mobile){
         const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
         const drag=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x,y,id:0}]:[]});
         await drag('touchStart',y);await drag('touchMove',y-46);
         try{await p.getByRole('button',{name:action}).waitFor({timeout:8000})}finally{await drag('touchEnd')}
       }else{
         await p.keyboard.down('w');
         try{await p.getByRole('button',{name:action}).waitFor({timeout:8000})}finally{await p.keyboard.up('w')}
       }
       await click(action);
       if(tea)await click('국화차 우리기');
       else{await click('연분홍 유약');await click('꽃병');await click('가마에 굽기')}
       await p.waitForTimeout(1890);await shot('crafted-'+i);
       await click(tea?'찻상 사진 찍기':'도자기 사진 찍기');await p.waitForSelector('#shutter');
       await shot('photo-'+i);await press('#shutter');await p.waitForSelector('#shot');await click('앨범에 담기');
       await press('#exitPhoto');await press('#return');await p.waitForSelector('#osmCredit');
       const r=(await saved()).realLast;assert.equal(r.id,key);assert(Math.hypot(r.x-q.x,r.z-q.z)<.1)
     }
     if(i<stops.length-1){
       await press('#openMap');
       if(!await p.locator('.wayStops').isVisible())await click('코스 전체');
       if(guided)assert.equal(await p.locator('.wayStops').inputValue(),stops[i+1]);
       else await p.selectOption('.wayStops',stops[i+1]);
       await click('계속 걷기')
     }
     await press('#trail');await p.waitForTimeout(2100);await sampled('continue-'+i)
   }
   await p.waitForSelector('#trail',{state:'hidden',timeout:149000});await p.waitForTimeout(600);await shot('arrival');
   const d=await saved();
   assert.deepEqual(d.realCourses,[key]);assert.deepEqual(d.pottery,[556]);
   assert.equal(d.petals,1);assert.deepEqual(errors,[]);
   for(const item of ['북촌에서 익선까지 · 나의 첫 찻상','안국 달빛 전시 · 내가 빚은 도자기'])assert.equal(d.collection.includes(item),!back);
   const frames=await p.evaluate(()=>{
     const f=window.walkFrames.sort((a,b)=>a-b);
     return {count:f.length,fps:(f.length*1000/f.reduce((a,b)=>a+b,0)).toFixed(1),p95:Math.round(f[Math.floor(f.length*.95)]),long:f.filter(n=>n>=100).length}
   });
   console.log('PASS',url,key,(Date.now()-start)/1000,frames,heap)
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
