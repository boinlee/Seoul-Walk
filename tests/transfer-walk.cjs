/* Keyboard or joystick input then uninterrupted in-game follow mode. No coordinate or time overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/transfer-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const back=!!process.env.REVERSE,fish=!!process.env.FISH;
   const key=(fish?'aquarium':'platform')+(back?'back':'');
   const stops=fish?['건대입구 하늘 연못','아차산로 해파리길']:['상왕십리 꽃열차','왕십리 시계탑'];
   const theatre='건대입구역 고래극장';
   if(fish&&process.env.WHALE)stops.unshift(theatre);
   const labels=fish?['성수역','자양로']:['신당','행당동'];
   if(back){stops.reverse();labels.reverse()}
   await p.goto(url+'?street='+key);await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   await p.waitForSelector('#trail');await press('#climateBtn');await click(fish?'18시':'20시');await click('이 풍경으로 걷기');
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
     await p.waitForSelector('#shutter');await p.waitForTimeout(570);await sampled('photo-'+i);
     if(title===theatre){
       await click('아기 고래 부르기');await p.waitForTimeout(1830);
       await shot('family');assert.equal((await saved()).realLast.step,q.step)
     }
     await press('#shutter');await p.waitForSelector('#shot');await click('앨범에 담기');
     await press('#exitPhoto');
     assert((await saved()).landmarkPhotos.includes(title));
     if(title===theatre)assert((await saved()).collection.includes(theatre+' · 범고래 가족사진 도장'));
     if(i<stops.length-1){
       await press('#openMap');
       if(!await p.locator('.wayStops').isVisible())await click('코스 전체');
       await p.selectOption('.wayStops',stops[i+1]);await click('계속 걷기')
     }
     await press('#trail');await p.waitForTimeout(2100);await sampled('continue-'+i)
   }
   await p.waitForSelector('#trail',{state:'hidden',timeout:149000});await p.waitForTimeout(600);await shot('arrival');
   const d=await saved();assert.deepEqual(d.realCourses,[]);assert.deepEqual(errors,[]);
   assert(d.collection.includes(labels.join(' → ')+' · '+(fish?'하늘 수족관':'꽃열차와 시계탑')+' 산책 도장'));
   assert.equal(Object.keys(d.transferTimes).length,2);
   const frames=await p.evaluate(()=>{
     const f=window.walkFrames.sort((a,b)=>a-b);
     return {count:f.length,fps:(f.length*1000/f.reduce((a,b)=>a+b,0)).toFixed(1),p95:Math.round(f[Math.floor(f.length*.95)]),long:f.filter(n=>n>=100).length}
   });
   console.log('PASS',url,key,(Date.now()-start)/1000,frames,heap)
 }catch(e){
   console.error(errors);await shot('error').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
