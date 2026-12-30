/* Walk to market stalls. Interrupt follow mode on the joystick, then replan. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/near-counter',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1.5});
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 p.setDefaultTimeout(17000);
 const shot=async n=>{await p.waitForTimeout(260);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const cdp=await p.context().newCDPSession(p);
 const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 try{
   await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   for(const [i,title,activity] of [[7,'독립 서점','책방'],[5,'세운 소품','도예'],[2,'다리 밑 사진전','사진전']]){
     if(i!==7)await tap('#openMap');
     await p.locator('.starts button').nth(i).tap();await tap('.courseList .main');await p.waitForSelector('#osmCredit');
     await p.waitForTimeout(1050);await tap('#openMap');await shot(i+'-map');
     const names=await p.locator('.pinList option').allTextContents(),index=names.findIndex(t=>t.startsWith(title+' ·'));
     assert(index>0,JSON.stringify(names));
     await p.selectOption('.pinList',{index});await shot(i+'-preview');
     assert((await p.locator('.nearPanel').innerText()).startsWith(title));
     if(i===7){
       await tap('.clearPin');assert(await p.locator('.followPin').isHidden());assert(!(await diary()).realLast.nearby);
       await p.selectOption('.pinList',{index})
     }
     await tap('.followPin');await p.waitForSelector('#trail');await shot(i+'-depart');
     if(i===7){
       const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
       await touch('touchStart',[x,y]);await touch('touchMove',[x-29,y-27]);await p.waitForTimeout(750);await touch('touchEnd');
       assert.match(await p.locator('#follow').textContent(),/따라 걷기/);await shot('steer');
       await tap('#openPhoto');await shot('clean-photo');await tap('#exitPhoto');
       await tap('#trail')
     }
     await p.waitForTimeout(2200);await shot(i+'-approach');
     await p.waitForSelector('#trail',{state:'hidden',timeout:23000});await shot(i+'-arrival');
     console.log(i,title,(await diary()).realLast,await p.locator('#nearby').textContent());
     await name(activity+' 구경하기');await shot(i+'-greet');
     assert((await p.locator('#content').innerText()).includes(title));await p.locator('.reply button').first().tap();await name('산책 계속하기');
     assert.deepEqual((await diary()).realCourses,[])
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,'bookstall, ceramics, photos, manual override, cancelled preview')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
