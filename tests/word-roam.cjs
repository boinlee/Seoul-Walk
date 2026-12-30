// Free movement using Chromium touch events. No route follower or coordinate changes.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/pg-roam',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},snow=!!process.env.SNOW;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:96000});
 const start=async id=>{
   await p.goto(url+'?street='+id);await ready();await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR||20)+'시');if(snow)await name('눈');await name('이 풍경으로 걷기')
 };
 try{
   const cdp=await p.context().newCDPSession(p);
   const legs=[
     ['poemstand',-1,'빛살 인화소','첫눈 내린 광장','print'],
     ['wordshop',-1,'청사초롱 엽서','주홍 등 엽서','card'],
     ['wordshop',1,'옥빛 도예','옥빛 꽃병','vase'],
     [null,1,'작은 사전','저녁 골목 사전','book']
   ];
   if(process.env.ALT)['오후의 광장','남빛 등 엽서','물결 사발','새벽 골목 사전'].forEach((item,i)=>{legs[i][3]=item});
   for(const [from,direction,shop,item,key] of legs){
     if(from)await start(from);
     const box=await p.locator('#joystick').boundingBox();
     const x=box.x+box.width/2,y=box.y+box.height/2;
     const move=(type,d)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:d==null?[]:
       [{x:x+Math.cos(.237)*d,y:y+Math.sin(.237)*d,id:0,radiusX:2,radiusY:2}]});
     const action=btn(shop+' 구경하기');
     await move('touchStart',0);await move('touchMove',direction*44);
     try{
       await shot(key+'-walk');await action.waitFor({timeout:16500})
     }finally{await move('touchEnd')}
     await shot(key+'-door');await action.tap();await name(item);
     assert((await diary()).collection.includes(item));await name('같이 사진 찍기');
     await shot(key+'-photo');await p.setViewportSize(tall);await shot(key+'-tall');
     await p.setViewportSize(wide);await tap('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(item));
     await name('앨범에 담기');await tap('#exitPhoto');
     console.log('PASS',key,shop,item,(await diary()).realLast.z)
   }
   await p.reload();await ready();
   const d=await diary();for(const row of legs)assert(d.collection.includes(row[3]));
   assert.deepEqual(errors,[]);console.log('PASS',url,'joystick to four more merchants, souvenirs and reload')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
