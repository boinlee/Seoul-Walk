/* Keyboard or joystick input then uninterrupted in-game follow mode. No coordinate or time overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/cinema-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const key=back?'cinemawalkback':'cinemawalk',stops=['충정로 필름상회','서대문역 회전목마','경교장길 별빛극장'];
   if(back)stops.reverse();
   await p.goto(url+'?street='+key);
   await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   await p.waitForSelector('#trail');await press('#climateBtn');await click(back?'20시':'18시');await click('이 풍경으로 걷기');
   if(mobile){
     const rect=await p.locator('#joystick').boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
     const drag=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x,y,id:0}]:[]});
     await drag('touchStart',y);await drag('touchMove',y-46);await p.waitForTimeout(890);await shot('joystick');await drag('touchEnd')
   }else{
     await p.keyboard.down('w');await p.waitForTimeout(790);await p.keyboard.up('w')
   }
   await shot('start');await press('#openMap');await click('코스 전체');
   assert.equal(await p.locator('.wayStops').inputValue(),stops[0]);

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
     const take=async()=>{await press('#shutter');await p.waitForSelector('#shot');await click('앨범에 담기')};
     if(i===1){
       await p.waitForSelector('#shutter');await p.waitForTimeout(1200);await click('멈추기');await shot('ride');
       await take();await click('전체 보기');await click('재생');await p.waitForTimeout(810);await shot('circle');
       await take();await press('#exitPhoto');assert((await saved()).landmarkPhotos.includes(title))
     }else if(title==='충정로 필름상회'){
       await p.getByLabel('영화 제목').fill('서울이 반짝이는 저녁');await click('벚꽃');
       if(back)await p.locator('.filmRoll button').first()[mobile?'tap':'click']();
       await shot('edit');await click('시사회 표 만들기');await p.waitForSelector('.card canvas');
       await shot('ticket');await click('돌아가기');assert.equal((await saved()).film.color,1)
     }else{
       if(back)await click('달을 따라가는 전차 보기');
       else{
         await click('다시 편집하기');
         for(const n of [1,0])await p.locator('.filmRoll button').nth(n)[mobile?'tap':'click']();
         await click('저장하고 상영하기')
       }
       await p.waitForTimeout(930);await click('멈추기');await shot('movie');
       if(!back){await click('다음 컷');await p.waitForTimeout(451);await shot('second')}
       await take();await press('#exitPhoto');assert((await saved()).landmarkPhotos.includes(title))
     }
     const r=(await saved()).realLast;assert.equal(r.id,key);assert(Math.hypot(r.x-q.x,r.z-q.z)<.1);
     if(i<stops.length-1){
       await press('#openMap');
       if(!await p.locator('.wayStops').isVisible())await click('코스 전체');
       assert.equal(await p.locator('.wayStops').inputValue(),stops[i+1]);

       await click('계속 걷기')
     }
     await press('#trail');await p.waitForTimeout(2100);await sampled('continue-'+i)
   }
   await p.waitForSelector('#trail',{state:'hidden',timeout:149000});await p.waitForTimeout(600);await shot('arrival');
   const d=await saved();
   assert.deepEqual(d.realCourses,[]);assert.equal(d.film.ids.length,back?1:2);
   assert(d.collection.some(v=>v.endsWith('골목 영화제 산책 도장')));assert.deepEqual(errors,[]);
   const frames=await p.evaluate(()=>{
     const f=window.walkFrames.sort((a,b)=>a-b);
     return {count:f.length,fps:(f.length*1000/f.reduce((a,b)=>a+b,0)).toFixed(1),p95:Math.round(f[Math.floor(f.length*.95)]),long:f.filter(n=>n>=100).length}
   });
   console.log('PASS',url,key,(Date.now()-start)/1000,frames,heap)
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
