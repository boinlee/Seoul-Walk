// Walk the last 10 m by keyboard or phone joystick. No game hooks or injected saves.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/pear-ribbons',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844},pc=!!process.env.PC;
 const p=await browser.newPage(pc?{viewport:{width:1280,height:720}}:{viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(16000);
 const hit=l=>pc?l.click():l.tap(),tap=s=>hit(p.locator(s)),button=name=>p.getByRole('button',{name,exact:true}),press=name=>hit(button(name));
 const shot=async name=>{await p.waitForTimeout(510);await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=async()=>{await p.waitForSelector('#loader',{state:'hidden',timeout:65000});await p.waitForSelector('#osmCredit')};
 const shop='리본 구경하기',white='배꽃 리본',plum='자줏빛 리본';
 const openCase=async current=>{
   await tap('#openMenu');await press('내 리본 상자');
   assert.equal(await button(current).getAttribute('aria-pressed'),'true')
 };
 try{
   await p.goto(url+'?street=ewha');await ready();
   if(process.env.NIGHT){await tap('#climateBtn');await press('22시');await press('비');await press('이 풍경으로 걷기')}
   await shot('approach');
   const cdp=await p.context().newCDPSession(p);
   const touch=(type,touchPoints=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
   if(pc)await p.keyboard.down('w');
   else{
     const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
     await touch('touchStart',[{x,y}]);await touch('touchMove',[{x,y:y-48}])
   }
   try{await button(shop).waitFor({timeout:11000})}
   finally{if(pc)await p.keyboard.up('w');else await touch('touchEnd')}
   await shot('door');await press(shop);await press(white);await shot('receipt');
   const start=(await read()).realLast;assert(start.x>4057&&start.x<4062);
   await press('같이 사진 찍기');await shot('together');
   if(!pc){await p.setViewportSize(tall);await shot('tall')}
   await tap('#shutter');await p.waitForSelector('#shot');
   assert.match(await p.locator('#modalTitle').innerText(),/나리 · 배꽃 리본/);
   await press('앨범에 담기');await tap('#exitPhoto');await shot('white');
   const d=await read();assert.equal(d.ribbon,white);
   assert.deepEqual(d.realLast,start);
   await press(shop);await press(plum);await press('산책 계속하기');await shot('plum');
   await p.reload();await ready();await shot('again');
   await openCase(plum);await shot('case');await press('리본 풀기');await shot('loose');
   assert.equal((await read()).ribbon,null);
   await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   await openCase('리본 풀기');await press(white);await p.waitForTimeout(1550);await shot('original');
   assert.equal((await read()).ribbon,white);assert.deepEqual((await read()).collection,[white,plum]);
   // Cross the map boundary and switch both cached hero models through the
   // original wardrobe. Neither a new outfit nor the case may reset the other.
   await tap('#openMap');await hit(p.locator('.places .visit').nth(1));
   await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForTimeout(810);
   await tap('#openMenu');await press('동네별 즐길 거리');await press('경복궁 근정전');
   await hit(p.locator('#nearby').filter({hasText:'근정전'}));
   await hit(p.locator('#nearby').filter({hasText:'한복 체험'}));await press('꽃빛 한복');
   assert.equal((await read()).style,'hanbok');await shot('palace');
   if(!pc){
     for(const view of [wide,{width:320,height:650},tall]){
       await p.setViewportSize(view);await p.waitForTimeout(170);
       const r=await p.locator('#nearby').boundingBox(),a=await p.locator('#actions').boundingBox();
       assert(r.x>view.width*.61&&r.x+r.width<=view.width&&r.y+r.height<a.y);
       if(view.width===320)await shot('palace-small');
       if(view===wide)await shot('palace-wide')
     }
   }
   await openCase(white);await press(plum);await shot('palace-plum');
   await hit(p.locator('#nearby').filter({hasText:'한복 체험'}));await press('평소 옷');
   assert.equal((await read()).style,'daily');assert.equal((await read()).ribbon,plum);
   await shot('daily-plum');
   await tap('#openMenu');await press('여행 앨범');await hit(p.locator('.albumGrid button').first());
   await shot('album');assert.match(await p.locator('#content').innerText(),/나리 · 배꽃 리본/);
   assert.deepEqual(errors,[]);
   console.log('PASS',url,pc?'keyboard':'touch',start.x,start.z,'both ribbons, souvenir portrait, position, reload, undo, original world, hanbok, outfit swap, album')
 }catch(e){console.error(errors,await read().then(d=>d?.realLast));await shot('error').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
