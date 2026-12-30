// Reach a passing character by ordinary movement. Don't replace the map,
// the clock, the actor's path or the walker's coordinates.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/friends-on-street';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},desktop={width:1280,height:720};
 const touch=!process.env.PC;
 const p=await browser.newPage(touch?{viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.5}:{viewport:desktop});
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))});
 p.setDefaultTimeout(14000);
 const tap=s=>p.locator(s)[touch?'tap':'click']();
 const name=t=>p.getByRole('button',{name:t,exact:true})[touch?'tap':'click']();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:55000});
 const snap=async k=>{await p.waitForTimeout(335);await p.screenshot({path:dir+'/'+k+'.jpg',quality:94})};
 const from=Number(process.env.FROM||7),to=Number(process.env.TO||9);
 try{
   await p.goto(url+'?map=seoul');await ready();
   await p.locator('.starts button').nth(from)[touch?'tap':'click']();
   await p.selectOption('.destination',String(to));await tap('.depart');await p.waitForSelector('#trail');
   await tap('#climateBtn');await name(process.env.SNOW?'겨울':touch?'여름':'가을');
   await name(process.env.SNOW?'16시':touch?'18시':'20시');await name('이 풍경으로 걷기');
   await p.waitForTimeout(1250);await snap('start');
   if(touch){
     const c=await p.context().newCDPSession(p),r=await p.locator('#joystick').boundingBox();
     const x=r.x+r.width/2,y=r.y+r.height/2;
     const drag=(type,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x,y,id:0}]:[]});
     await drag('touchStart',y);await drag('touchMove',y-43);await p.waitForTimeout(535);await drag('touchEnd')
   }else{await p.keyboard.down('w');await p.waitForTimeout(623);await p.keyboard.up('w')}
   await tap('#trail');
   const hello=p.getByRole('button',{name:/에게 인사하기/});
   await hello.waitFor({timeout:66000});const title=await hello.textContent();
   await p.screenshot({path:dir+'/greet.jpg',quality:94});
   if(process.env.MARKER){
     // The waving character and camera keep moving. Tap the bubble's live
     // centre, without waiting for the projected position to stop changing.
     const b=await p.locator('.walkHello').boundingBox();assert(b);
     await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)
   }else if(touch)await hello.tap();else await p.keyboard.press('e');
   await p.waitForSelector('.chatTopics');await snap('talk');
   const here=(await saved()).realLast;
   await name('오늘은 어떤 길을 걷고 있어요?');await snap('story');
   await name('요즘 기억에 남는 일이 있어요?');
   const friend=title.split('에게')[0];assert.equal((await saved()).walkFriends[friend].heard,3);
   await name('나란히 사진 찍기');await p.waitForSelector('#shutter');await snap('pair');
   if(touch){await p.setViewportSize(tall);await snap('portrait')}
   await tap('#shutter');await p.waitForSelector('#shot');await snap('print');await name('앨범에 담기');await tap('#exitPhoto');
   if(touch)await p.setViewportSize(wide);
   await p.waitForTimeout(650);await snap('return');
   const back=(await saved()).realLast;
   assert(Math.hypot(back.x-here.x,back.z-here.z)<.35);
   await hello.waitFor({timeout:5000});await hello[touch?'tap':'click']();await name('이 근처에 어디가 좋아요?');await snap('hint');
   await name('이곳을 경유지로 정하기');const q=await saved();assert(q.realLast.stopName);
   await tap('#openMap');await name('코스 전체');assert.equal(await p.locator('.wayStops').inputValue(),q.realLast.stopName);
   await name('계속 걷기');await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).click();await p.waitForSelector('#trail');
   const restored=await saved();assert.equal(restored.realLast.stopName,q.realLast.stopName);
   assert.equal(restored.walkFriends[friend].heard,3);
   await tap('#openMenu');await name('산책 수첩');await p.getByRole('button',{name:/길에서 만난 이웃/}).click();
   assert.equal(await p.locator('.walkMemory p').count(),2);await snap('neighbors');
   await name('수첩으로 돌아가기');await name('여행 앨범');await p.waitForSelector('.albumGrid button');await snap('album');
   assert.deepEqual(errors,[]);console.log('PASS',url,here.id,friend,q.realLast.stopName,here.x,here.z)
 }catch(e){console.log(errors);await snap('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
