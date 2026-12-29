// Touch only, using the public entrances and the camera drag/joystick.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/seoul-plazas',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1.35});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000);
 const shot=async key=>{await p.waitForTimeout(250);await p.screenshot({path:dir+'/'+key+'.jpg',quality:94})};
 const cdp=await p.context().newCDPSession(p);
 const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
 await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:55000});
 for(const [i,drag,kind,title] of [[2,-169,'사진전','다리 밑 사진전'],[5,491,'도예','세운 소품'],[7,-487,'책방','독립 서점']]){
   if(i!==2)await p.tap('#openMap');
   await p.locator('.starts button').nth(i).tap();await p.tap('.courseList .main');
   await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForTimeout(650);
   const start=drag>0?165:686;
   await touch('touchStart',[start,190]);await touch('touchMove',[start+drag,190]);await touch('touchEnd');
   await p.waitForTimeout(450);
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x,y-46]);
   let found=true;
   try{await p.waitForFunction(kind=>{const b=document.querySelector('#nearby');return !b.hidden&&b.textContent.includes(kind)},kind,{timeout:12500})}
   catch{found=false}
   await touch('touchEnd');await shot('stand-'+i);
   console.log('approach',i,found,await p.locator('#nearby').textContent());
   if(!found){errors.push('unreachable '+title);continue}
   await p.tap('#nearby');await p.waitForSelector('.reply button');await shot('dialog-'+i);
   assert.match(await p.locator('#content').innerText(),new RegExp(title));
   const pick=p.locator('.reply button').last(),item=await pick.innerText();await pick.tap();
   await p.getByText('산책 계속하기',{exact:true}).tap();
   const gifts=await p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).collection);
   assert(gifts.includes(item));console.log(title,item)
 }
 assert.deepEqual(errors,[]);console.log('PASS · three open-air counters',url)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
