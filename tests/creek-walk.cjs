/* Keyboard or joystick input then uninterrupted in-game follow mode. No coordinate or time overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/creek-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const key='lanterns'+(back?'back':'');
   const stops=['청계광장 달토끼등','광통교 나비등','청계천 청룡등','청계 등불 사진관'];
   const labels=['청계광장','소원등'];
   if(back){stops.reverse();labels.reverse()}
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
   await p.selectOption('.wayStops',stops[0]);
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
     if(title.includes('사진관')){
       await click('청계천 세 컷 만들기');await p.waitForSelector('.creekPrint canvas');await shot('film');
       const count=back?0:3;assert((await p.locator('#overlay small').innerText()).includes('내 사진 '+count+'장'));
       await press('#exit')
     }else{
       await p.waitForSelector('#shutter');
       for(let n=0;n<(title.includes('토끼')?3:1);n++){
         await press('.gondolaView');await p.waitForTimeout(340)
       }
       await p.waitForTimeout(1720);await sampled('photo-'+i);
       await press('#shutter');await p.waitForSelector('#shot');await click('앨범에 담기');
       await press('#exitPhoto');
       assert((await saved()).landmarkPhotos.includes(title));
     }
     if(i<stops.length-1){
       await press('#openMap');
       if(!await p.locator('.wayStops').isVisible())await click('코스 전체');
       await p.selectOption('.wayStops',stops[i+1]);await click('계속 걷기')
     }
     await press('#trail');await p.waitForTimeout(2100);await sampled('continue-'+i)
   }
   await p.waitForSelector('#trail',{state:'hidden',timeout:149000});await p.waitForTimeout(600);await shot('arrival');
   const d=await saved();assert.deepEqual(d.realCourses,[]);assert.deepEqual(errors,[]);
   assert(d.collection.includes(labels.join(' → ')+' · 등불길 산책 도장'));
   assert(d.collection.includes('청계천 등불길 · 물 위의 세 친구'));
   for(const item of ['달토끼가 빚은 송편','광통교 비단 나비','청룡의 여의주'])assert(d.collection.includes(item),item);
   if(!back)assert(d.collection.includes('청계천 등불 사진관 · 내가 찍은 세 컷'));
   const frames=await p.evaluate(()=>{
     const f=window.walkFrames.sort((a,b)=>a-b);
     return {count:f.length,fps:(f.length*1000/f.reduce((a,b)=>a+b,0)).toFixed(1),p95:Math.round(f[Math.floor(f.length*.95)]),long:f.filter(n=>n>=100).length}
   });
   if(!back){
     const arrival=d.realLast;
     await press('#openMap');await p.waitForSelector('.continuations');await shot('continue-here');
     await p.getByRole('button',{name:/을지로 방면/})[mobile?'tap':'click']();
     await p.waitForSelector('#trail');
     const next=await saved();
     assert.equal(next.realLast.id,'2-5');
     assert.equal(next.realLast.from,2);
     assert(Math.hypot(next.realLast.x-arrival.x,next.realLast.z-arrival.z)<.01);
     assert(!next.realLast.visitedStops);
     await press('#trail');await p.waitForTimeout(2930);await press('#trail');await shot('next-course');
     const onward=(await saved()).realLast;
     assert(Math.hypot(onward.x-arrival.x,onward.z-arrival.z)>8);
   }
   assert.deepEqual(errors,[]);
   console.log('PASS',url,key,(Date.now()-start)/1000,frames,heap)
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
