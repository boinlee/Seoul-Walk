/* Keyboard or joystick input then uninterrupted in-game follow mode. No coordinate or time overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/yeonmu-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const back=!!process.env.REVERSE,key=back?'yeonmuback':'yeonmu';
   await p.goto(url+'?street='+key);await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   await p.waitForSelector('#trail');await press('#climateBtn');await click(back?'20시':'18시');await click('이 풍경으로 걷기');
   if(mobile){
     const rect=await p.locator('#joystick').boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
     const drag=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x,y,id:0}]:[]});
     await drag('touchStart',y);await drag('touchMove',y-46);await p.waitForTimeout(890);await shot('joystick');await drag('touchEnd')
   }else{
     await p.keyboard.down('w');await p.waitForTimeout(790);await p.keyboard.up('w')
   }
   await shot('start');await press('#openMap');await click('코스 전체');
   await p.selectOption('.wayStops',back?'성수 한 켤레':'연무장길 우산 정원');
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
   const stop=async title=>{
     await p.waitForFunction(title=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(title),title);
     await p.waitForTimeout(800);await shot('stop-'+title);
     await press('#nearby');await p.waitForTimeout(520);
     if(title==='성수 한 켤레'){
       await click('수제화 공방에 들어가기');await p.getByText('골목으로 나가기').waitFor();
       await p.waitForTimeout(630);await shot('workshop');await press('#return');await p.waitForSelector('#osmCredit');
     }else{
       await shot('umbrellas');await press('#shutter');await p.waitForSelector('#shot');
       await click('앨범에 담기');await press('#exitPhoto');
       assert((await saved()).landmarkPhotos.includes(title));
       await press('#openMap');await click('코스 전체');
       await p.selectOption('.wayStops','성수 한 켤레');await click('계속 걷기')
     }
     await press('#trail')
   };
   for(const m of [1630,1540,1480,1440,1420,1380,1300,1190,1120,1040,961,892,806,761,681,565,468,336,235,159,94,46,13]){
     await p.waitForFunction(m=>{
       const s=document.querySelector('#routeName').textContent.match(/([.\d]+) (k?m)$/);
       return s&&Number(s[1])*(s[2]==='km'?1000:1)<=m
     },m,{timeout:24000});
     const q=(await saved()).realLast;assert.equal(q.id,key);
     console.log((Date.now()-start)/1000,m,Math.round(q.x),Math.round(q.z),q.step);await shot('to-'+m);
     heap.push(Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576));
     if(!back&&m===1420)await stop('연무장길 우산 정원');
     if(m===(back?761:961))await stop('성수 한 켤레')
   }
   await p.waitForSelector('#trail',{state:'hidden'});await p.waitForTimeout(600);await shot('arrival');
   const d=await saved();assert.deepEqual(d.realCourses,[]);assert.deepEqual(errors,[]);
   assert(d.collection.includes((back?'건대입구역 → 성수':'성수 → 건대입구역')+' · 수제화 거리 산책 도장'));
   const frames=await p.evaluate(()=>{
     const f=window.walkFrames.sort((a,b)=>a-b);
     return {count:f.length,fps:(f.length*1000/f.reduce((a,b)=>a+b,0)).toFixed(1),p95:Math.round(f[Math.floor(f.length*.95)]),long:f.filter(n=>n>=100).length}
   });
   console.log('PASS',url,key,(Date.now()-start)/1000,frames,heap)
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
