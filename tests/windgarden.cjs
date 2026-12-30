// Check the photo stop on the way to Jamsil Station, including a real reload.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/windgarden',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
 try{
   const title='잠실 바람꽃 정원',label='바람꽃 사진 찍기',direct=!!process.env.DIRECT;
   await p.goto(url+'?street='+(direct?'windgarden':'songpawalkback'));await ready();
   await p.waitForSelector('#osmCredit',{state:'visible'});
   if(process.env.NIGHT){await tap('#climateBtn');await press('22시');await press('겨울');await press('눈');await press('이 풍경으로 걷기')}
   if(!direct){
     if(pc){
       await p.keyboard.down('w');await p.waitForTimeout(1350);await shot('keys');await p.keyboard.up('w')
     }else{
       const cdp=await p.context().newCDPSession(p);
       const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
       await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});
       await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-47,id:0}]});
       await p.waitForTimeout(1330);await shot('joystick');
       await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
     }
     await tap('#openMap');await press('코스 전체');await p.selectOption('.wayStops',title);
     await shot('plan');await press('계속 걷기');await tap('#runBtn');await tap('#trail');
     await p.waitForTimeout(3180);await shot('pass');
     await p.waitForFunction(name=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(name),title,{timeout:26000});
     assert.deepEqual((await read()).realLast.visitedStops,[title])
   }
   await shot('arrive');await press(label);await p.waitForSelector('#shutter');await shot('wide');
   if(!pc){await p.setViewportSize(tall);await shot('tall')}
   await tap('#toggleHero');await shot('garden');await tap('#toggleHero');
   await tap('#shutter');await p.waitForSelector('#shot');assert((await p.locator('#modalTitle').innerText()).includes(title));
   await press('앨범에 담기');await tap('#exitPhoto');
   const a=(await read()).realLast;
   await p.goto(url+'?map=seoul');await ready();await hit(p.getByText(/마지막 위치에서 이어 걷기/));
   await p.waitForSelector('#osmCredit');await p.getByRole('button',{name:label,exact:true}).waitFor();await shot('restore');
   const d=await read();assert(d.landmarkPhotos.includes(title));assert.deepEqual(d.realCourses,[]);
   assert(Math.hypot(d.realLast.x-a.x,d.realLast.z-a.z)<.1);
   if(!direct){
     assert.equal(d.realLast.id,'songpawalkback');assert.equal(d.realLast.step,a.step);
     await tap('#trail');await p.waitForFunction(n=>JSON.parse(localStorage.getItem('wander.v2')).realLast.step>n,a.step,{timeout:18000});
     await shot('onward')
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,pc?'keyboard':'touch',direct?'direct':'course','wind garden album, restoration and controls')
 }catch(e){await shot('error');console.log(errors,(await read())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
