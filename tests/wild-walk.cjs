/* Keyboard or joystick input then uninterrupted in-game follow mode. No coordinate or time overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/wild-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const part=process.env.PART||'wildwalk',key=part+(back?'back':'');
   const all=['필동 다람쥐 숲','북측순환로 원앙 연못','남산 솔바람 찻집','남측순환로 꽃사슴 뜰','솔숲 부엉이 쉼터'];
   const stops=part==='wildnorth'?all.slice(0,3):part==='wildsouth'?all.slice(3):all.slice();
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
     const j=all.indexOf(title);
     if(j===2){
       await click('유자차');await click('물 붓기');await p.waitForTimeout(2010);await shot('drink');
       await click('마시고 도감에 꽃 붙이기');assert.equal((await saved()).herbalTea,2)
     }else{
       await p.waitForSelector('#shutter');
       await click(['도토리 보기','물결 따라가기','','꽃향기 기다리기','눈 맞추기'][j]);
       await p.waitForTimeout(1035);await shot('watch-'+j);await take();
       await click('함께 찍기');await p.waitForTimeout(422);await shot('pair-'+j);
       await press('#exitPhoto');assert((await saved()).landmarkPhotos.includes(title))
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
   assert.deepEqual(d.realCourses,[]);
   assert.equal(Object.keys(d.wildFrames).length,stops.length-Number(stops.includes(all[2])));
   if(part==='wildwalk')assert(d.collection.includes('남산 숲 도감 · 네 동물 사진 도장'));
   assert(d.collection.some(v=>v.includes('남산')&&v.endsWith('산책 도장')));assert.deepEqual(errors,[]);
   const frames=await p.evaluate(()=>{
     const f=window.walkFrames.sort((a,b)=>a-b);
     return {count:f.length,fps:(f.length*1000/f.reduce((a,b)=>a+b,0)).toFixed(1),p95:Math.round(f[Math.floor(f.length*.95)]),long:f.filter(n=>n>=100).length}
   });
   console.log('PASS',url,key,(Date.now()-start)/1000,frames,heap)
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
