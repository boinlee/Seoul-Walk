/* Start play.py, then run with Playwright and its Chromium installed. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const dir=process.env.SHOTS||'/tmp/seoul-wander-checks',url=process.env.BASE_URL||'http://127.0.0.1:8917/';
fs.mkdirSync(dir,{recursive:true});
const errors=[];
async function connect(browser,mobile){
  const p=await browser.newPage({viewport:mobile?{width:412,height:860}:{width:1024,height:668},deviceScaleFactor:mobile?1.35:1,hasTouch:mobile,isMobile:mobile});
  p.setDefaultTimeout(14000);
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('console',m=>{if(m.type()==='error'){console.warn(m.text().slice(0,200));errors.push(m.text().slice(0,180))}});
  // Instrument only the test response. No game-side cheats or debug API.
  await p.route('**/game.js',async r=>{
    const f=await r.fetch();
    await r.fulfill({response:f,body:await f.text()+'\nwindow.qa={go,travel,diary,time,people,enter,leave,near:()=>nearDoor,blocked,approach,doors,spots,room:()=>room,safePoint,pos,hero:()=>hero,get exp(){return exp},get network(){return network},info:()=>[elapsed,yaw,walk],get town(){return town},get renderer(){return renderer},get book(){return book},routes};'})
  });
  await p.goto(url);await p.waitForSelector('body[data-ready=true]',{timeout:35000});await p.waitForSelector('#loader',{state:'hidden'});return p
}
const shot=async(p,n)=>{await p.waitForTimeout(250);await p.screenshot({path:dir+'/'+n+'.jpg',quality:93})};
const text=(p,t)=>p.getByText(t,{exact:true}).first().click();
const loc=(p,id)=>p.evaluate(async id=>{const d=qa.doors.find(d=>d[0]===id);await qa.approach(d)},id);
async function controls(p){
  await shot(p,'mobile');
  const cdp=await p.context().newCDPSession(p);
  const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
  const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
  await touch('touchStart',[x,y]);await touch('touchMove',[x,y-44]);await p.waitForTimeout(550);
  await touch('touchStart',[x,y-44],[231,360]);await touch('touchMove',[x,y-44],[268,378]);await p.waitForTimeout(300);await touch('touchEnd');
  assert(await p.evaluate(()=>qa.pos.z<21&&qa.info()[1]>.09));
  await p.locator('#talkBtn').tap();await p.locator('.reply button').first().tap();await text(p,'산책 계속하기');
  assert(await p.evaluate(()=>qa.diary.friends[1]>0));
  await p.locator('#openMap').tap();await shot(p,'mobile-map');await p.locator('.places button').nth(4).tap();
  await p.waitForFunction(()=>qa.pos.x===78);await p.locator('#openMenu').tap();await text(p,'동네별 즐길 거리');await text(p,'온점 소품실');await p.locator('#nearby').tap();
  await p.waitForFunction(()=>qa.room()==='gift');await p.locator('#nearby').tap();await text(p,'꽃잎 유리병');await p.locator('#return').tap();
  await p.locator('#climateBtn').tap();await text(p,'22시');await text(p,'겨울');await shot(p,'mobile-weather');await text(p,'이 풍경으로 걷기');
  assert(await p.evaluate(()=>qa.time.minutes===1320&&qa.time.weather===2));
  await loc(p,'station');await p.click('#nearby');await p.waitForFunction(()=>qa.room()==='station');await p.click('#nearby');
  await p.locator('.places button').nth(5).click();await p.waitForFunction(()=>qa.pos.x===143);await shot(p,'mobile-euljiro');
  await loc(p,'cafe');await p.click('#nearby');await p.waitForFunction(()=>qa.room()==='cafe');await p.click('#nearby');await text(p,'편지 쓰기');
  await p.fill('#content textarea','첫눈이 오는 서울에서');await text(p,'수첩에 간직하기');
  await p.click('#openPhoto');await p.click('#shutter');await text(p,'앨범에 담기');await p.click('#exitPhoto');
  await p.click('#openMenu');await text(p,'여행 앨범');await p.click('.albumGrid button');await text(p,'엽서 만들기');
  assert.equal(await p.locator('textarea').inputValue(),'첫눈이 오는 서울에서');
  await p.waitForSelector('a[download][href^="data:image/jpeg"]');await shot(p,'postcard');
  await p.reload();await p.waitForSelector('#loader',{state:'hidden'});
  assert(await p.evaluate(()=>qa.diary.friends[1]===1&&qa.diary.letters[0].body==='첫눈이 오는 서울에서'&&qa.diary.collection.includes('꽃잎 유리병')));
  await p.click('#openMenu');await text(p,'여행 앨범');await p.waitForSelector('.albumGrid button');await p.click('#exit');
  console.log('OK · mobile multitouch, NPC, transitions, climate, letter, IndexedDB, postcard, reload')
}
async function districts(p){
  await p.evaluate(()=>Object.assign(qa.time,{minutes:1062,mode:'fixed',season:2,weather:0}));
  for(let i=0;i<10;i++){
    await p.evaluate(i=>qa.go(i),i);assert(await p.evaluate(()=>!qa.blocked(qa.pos.x,qa.pos.z)),'spawn '+i);
  }
  assert.equal(await p.evaluate(()=>qa.diary.visited.length),10);
  for(let i=0;i<11;i++){
    await p.evaluate(i=>{const neighbor=qa.people[i];return qa.go(neighbor.area??(i===4?0:i),neighbor)},i);
    await p.waitForFunction(i=>qa.people[i].obj.position.distanceTo(qa.pos)<4.3,i);
    await p.evaluate(i=>qa.people[i].tag.click(),i);
    await p.locator('.reply button').first().click();await text(p,'산책 계속하기')
  }
  assert.equal(await p.evaluate(()=>Object.keys(qa.diary.friends).length),11);
  console.log('OK · eleven neighbors with reachable conversations');
  for(let j=0;j<30;j++){
    const result=await p.evaluate(async j=>{const d=qa.doors[j];await qa.approach(d);await new Promise(requestAnimationFrame);return [d[0],qa.near()?.[0],qa.blocked(qa.pos.x,qa.pos.z)]},j);
    assert.equal(result[0],result[1],'door '+j);assert.equal(result[2],false)
  }
  for(const id of ['cafe','books','station','print','gift','home','palace','gallery','deck','roof']){
    await loc(p,id);await p.click('#nearby');await p.waitForFunction(id=>qa.room()===id,id);
    assert(await p.evaluate(()=>!qa.blocked(qa.pos.x,qa.pos.z)),id);
    if(id==='home'||id==='palace'){
      await p.click('#nearby');await text(p,id==='home'?'민트':'꽃빛 한복');
      if(id==='home')await text(p,'꾸미기 완료')
    }
    if(id==='palace')assert.equal(await p.evaluate(()=>qa.diary.style),'hanbok');
    await p.click('#return');assert.equal(await p.evaluate(()=>qa.room()),'')
  }
  await loc(p,'bike');await p.click('#nearby');assert(await p.evaluate(()=>qa.hero().userData.cycling));await p.click('#dismount');
  for(const id of ['wheel','carousel','cable']){
    await loc(p,id);await p.click('#nearby');await p.waitForFunction(()=>qa.exp.ride!==null);
    await p.evaluate(()=>qa.exp.ride.start-=5);await shot(p,id);await p.click('#rideExit');assert(await p.evaluate(()=>!qa.exp.ride))
  }
  await loc(p,'fireworks');await p.click('#nearby');await text(p,'불꽃놀이 시작');await p.waitForTimeout(2100);await shot(p,'fireworks');
  await p.click('#openMenu');await text(p,'실제 서울과 나의 3D 공간');await text(p,'광화문 실제 거리 걷기');
  await p.waitForFunction(()=>qa.room()==='real');assert.equal(await p.isVisible('#osmCredit'),true);await p.click('#return');
  console.log('OK · 10 routes, 30 interaction anchors, 8 interiors, 2 terraces, rides, OSM')
}
async function photoWorld(p){
  await p.click('#openMenu');await text(p,'실제 서울과 나의 3D 공간');
  await p.waitForSelector('input[accept^=image]',{state:'attached'});
  await p.locator('#content input[type=checkbox]').check();
  await p.locator('#content input[accept^=image]').setInputFiles(process.env.NUI_TEST_IMAGE);
  await p.waitForFunction(()=>qa.room()==='memory',null,{timeout:320000});
  await p.waitForTimeout(1250);await p.keyboard.down('w');await p.waitForTimeout(610);await p.keyboard.up('w');
  assert(await p.evaluate(()=>qa.pos.z<0));
  await p.click('#return');await p.reload();await p.waitForSelector('#loader',{state:'hidden'});
  await p.click('#openMenu');await text(p,'실제 서울과 나의 3D 공간');
  await text(p,require('node:path').basename(process.env.NUI_TEST_IMAGE));
  await p.waitForFunction(()=>qa.room()==='memory');await p.waitForTimeout(1350);
  assert(await p.evaluate(()=>qa.renderer.info.render.triangles>0));await p.click('#return');
  console.log('OK · local photo reconstruction, splat rendering, movement and offline library')
}
async function friends(browser,p){
  const q=await connect(browser,false);
  for(const page of [p,q]){
    await page.evaluate(()=>qa.go(0));await page.click('#openMenu');await text(page,'친구와 걷기');await page.fill('input[placeholder="방 코드"]','WANDER87');await text(page,'방 만들기 또는 참가')
  }
  for(const page of [p,q])await page.waitForFunction(()=>qa.network.count===1);
  console.log('OK · two clients on local server');
  for(const page of [p,q]){
    await page.evaluate(()=>qa.network.stop());await page.click('#openMenu');await text(page,'친구와 걷기')
  }
  await text(p,'친구 초대');await text(q,'초대받기');
  await q.fill('textarea',await p.locator('textarea[readonly]').inputValue());await text(q,'답장 코드 만들기');
  await p.fill('textarea:not([readonly])',await q.locator('textarea[readonly]').inputValue());await text(p,'함께 걷기');
  for(const page of [p,q])await page.waitForFunction(()=>qa.network.count===1);
  await q.keyboard.down('w');await q.waitForTimeout(860);await q.keyboard.up('w');await shot(p,'together');
  await q.close();console.log('OK · two independent WebRTC peers')
}
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  let page;
  try{
    page=await connect(browser,true);
    if(!process.env.PEERS_ONLY)await controls(page);
    await page.setViewportSize({width:912,height:552});
    if(!process.env.PEERS_ONLY){await districts(page);const report=await page.evaluate(require("./connectivity.js"));console.log("Reachability",report);assert.deepEqual(report.failures,[])}
    if(process.env.NUI_TEST_IMAGE)await photoWorld(page);
    if(!process.env.SKIP_PEERS)await friends(browser,page);
    assert.deepEqual(errors,[]);console.log('PASS')
  }catch(e){if(page)await shot(page,'error');throw e}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
