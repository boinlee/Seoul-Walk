const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-market';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1.45});
 p.setDefaultTimeout(16000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async name=>{await p.waitForTimeout(250);await p.screenshot({path:dir+'/'+name+'.jpg',quality:95})};
 await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:50000});await p.locator('.starts button').nth(2).tap();
 await p.locator('.course').filter({hasText:'을지로'}).tap();await p.waitForSelector('#trail');
 const cdp=await p.context().newCDPSession(p);
 const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
 const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
 await p.waitForTimeout(850);await touch('touchStart',[x,y]);await touch('touchMove',[x,y-44]);await p.waitForTimeout(2700);await touch('touchEnd');
 await p.waitForSelector('#nearby.market',{timeout:3800});await shot('cart');
 const checkLayout=async()=>{
   const box=await p.locator('#nearby').boundingBox();
   for(const key of ['#osmCredit','#runBtn','#talkBtn','#joystick']){
     const r=await p.locator(key).boundingBox();
     assert(box.x>=r.x+r.width||box.x+box.width<=r.x||box.y>=r.y+r.height||box.y+box.height<=r.y,key+' covered')
   }
 };
 await checkLayout();
 await p.setViewportSize({width:412,height:860});await shot('portrait');await checkLayout();
 await p.tap('#nearby');await p.waitForSelector('.reply button');await shot('counter');
 const choice=p.locator('.reply button').first(),item=await choice.innerText();
 await choice.tap();await p.getByText('산책 수첩에 기념품을 담았어요.').waitFor();await shot('receipt');
 const close=()=>p.getByText('산책 계속하기',{exact:true}).tap();
 await close();await p.keyboard.press('e');await choice.tap();
 await p.getByText(/이미 담아 둔 기념품/).waitFor();await close();
 await p.tap('#openMenu');await p.getByText('산책 수첩',{exact:true}).tap();
 const stamp=p.locator('.tags .earned').filter({hasText:item});assert.equal(await stamp.count(),1);
 await p.reload();await p.waitForSelector('#loader',{state:'hidden',timeout:50000});
 await p.getByText(/마지막 위치에서 이어 걷기/).tap();
 await p.waitForSelector('#nearby.market');await p.waitForSelector('#trail');
 await p.tap('#openMenu');await p.getByText('산책 수첩',{exact:true}).tap();assert.equal(await stamp.count(),1);
 await stamp.scrollIntoViewIfNeeded();await shot('journal');await p.tap('#exit');
 await p.tap('#trail');await p.waitForSelector('#nearby',{state:'hidden',timeout:6500});
 await p.tap('#trail');assert(!await p.locator('#trail').isHidden());
 assert.deepEqual(errors,[]);console.log('PASS · touch walk, stall, souvenir, duplicate, journal, resume and walk away',url,item)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
