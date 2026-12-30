// Use only normal controls. Start by hand, then follow via the newsstand.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/samil-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const mobile=!!process.env.MOBILE,back=!!process.env.REVERSE;
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage(mobile?{viewport:tall,isMobile:true,hasTouch:true,deviceScaleFactor:1.55}:{viewport:{width:1280,height:720}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(18000);
 const act=l=>mobile?l.tap():l.click(),tap=s=>act(p.locator(s)),press=t=>act(p.getByRole('button',{name:t,exact:true}));
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 const shot=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:94});
 const tiger=!!process.env.TIGER,title=tiger?'장통교 호작도':'삼일대로 저녁신문';
 try{
   await p.goto(url+'?map=seoul');await ready();
   await act(p.locator('.starts button').nth(back?5:2));await p.selectOption('.destination',String(back?2:5));
   assert.match(await p.locator('.depart').innerText(),/813 m/);
   await tap('.depart');await p.waitForSelector('#trail');
   await tap('#climateBtn');await press(back?'20시':'18시');await press(back?'비':'맑음');await press('이 풍경으로 걷기');
   if(mobile){
     const cdp=await p.context().newCDPSession(p);
     const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
     const move=(type,Y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:Y?[{x,y:Y,id:0}]:[]});
     await move('touchStart',y);await move('touchMove',y-47);await p.waitForTimeout(840);await shot('joystick');await move('touchEnd')
   }else{
     await p.keyboard.down('w');await p.waitForTimeout(750);await p.keyboard.up('w')
   }
   await tap('#openMap');await press('코스 전체');await p.selectOption('.wayStops',title);
   await shot('plan');await press('계속 걷기');
   if(mobile)await p.setViewportSize(wide);
   const started=Date.now();
   await tap('#runBtn');await tap('#trail');
   await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(t),title,{timeout:tiger?136000:75000});
   await p.waitForTimeout(550);const d=await diary(),at=d.realLast;
   console.log('arrived',at.id,at.step,at.x,at.z);
   assert(Math.hypot(at.x-(tiger?7564.32:7760.92),at.z-(tiger?2424.64:2663.36))<1.1);assert.deepEqual(d.realCourses,[]);
   await shot('arrive');await press(tiger?'호랑이와 사진 찍기':'가판대 사진 찍기');await p.waitForSelector('#shutter');await p.waitForTimeout(650);await shot(tiger?'magpie':'paper');
   if(mobile){await p.setViewportSize(tall);await p.waitForTimeout(470);await shot('portrait')}
   await tap('#shutter');await p.waitForSelector('#shot');await press('앨범에 담기');await tap('#exitPhoto');
   assert((await diary()).landmarkPhotos.includes(title));await tap('#openMap');await p.reload();await ready();
   await act(p.getByText(/마지막 위치에서 이어 걷기/));await p.waitForSelector('#trail');
   const after=(await diary()).realLast;assert.equal(after.id,'2-5');assert.equal(after.step,at.step);assert.deepEqual(after.visitedStops,[title]);
   await shot('resumed');await tap('#runBtn');await tap('#trail');
   await p.waitForSelector('#trail',{state:'hidden',timeout:tiger?136000:66000});await shot('end');
   const book=await diary();assert.deepEqual(book.realCourses,['2-5']);
   assert(book.collection.some(s=>s.includes(title)));assert.deepEqual(errors,[]);
   console.log('PASS',url,back?'Euljiro → Cheonggyecheon':'Cheonggyecheon → Euljiro',mobile?'touch':'keyboard','813 m, album, reload, stamp',(Date.now()-started)/1000)
 }catch(e){await shot('error');console.log(errors,(await diary())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
