// Use only map choices, game controls and the in-game camera.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/cart-photos',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const tall={width:390,height:844},wide={width:844,height:390},back=!!process.env.REVERSE;
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.5});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(17000);
 const shot=async n=>{await p.waitForTimeout(420);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),choose=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:70000});
 const {cartPins,cartGoods,snackStamp}=await import('../site/dist/districts/sindang.js');
 const order=cartPins.slice();if(back)order.reverse();
 try{
   await p.goto(url+'?street=ribbonwalk'+(back?'back':''));await ready();await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await choose((process.env.HOUR||18)+'시');
   if(process.env.SNOW){await choose('겨울');await choose('눈')}
   if(process.env.RAIN)await choose('비');await choose('이 풍경으로 걷기');
   for(const [n,{x,z,title}] of order.entries()){
     const {i,dialog}=cartGoods(x,z,1),item=dialog[back?4:3][0];
     await tap('#openMap');if(!await p.locator('.wayStops').isVisible())await choose('코스 전체');
     const select=p.locator('.wayStops');await select.selectOption(title);
     assert((await p.locator('.stopStory').innerText()).includes(dialog[1]));await shot('map-'+i);await choose('계속 걷기');
     if(n===1){
       await p.goto(url+'?map=seoul');await ready();await p.getByText('마지막 위치에서 이어 걷기',{exact:false}).tap();
       await p.waitForSelector('#osmCredit');assert.equal((await diary()).realLast.stopName,title)
     }
     if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
     await tap('#trail');
     await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(t),title,{timeout:95000});
     await btn(title+' 구경하기').waitFor();await shot('stop-'+i);
     const {realLast:r}=await diary();assert(Math.hypot(r.x-x,r.z-z)<4.15);
     await choose(title+' 구경하기');await choose(item);await shot('receipt-'+i);
     if(n<2)assert((await p.locator('#content').innerText()).includes('다음 가게 '+order[n+1].title));
     assert((await diary()).collection.includes(item));await choose('같이 사진 찍기');
     await shot('pair-'+i);await p.setViewportSize(tall);await shot('tall-'+i);await p.setViewportSize(wide);
     const zoom=p.locator('#zoom'),rect=await zoom.boundingBox();
     await zoom.tap({position:{x:rect.width*.95,y:rect.height*.5}});await shot('zoom-'+i);
     await tap('#shutter');await p.waitForSelector('#shot');
     // A pole or trunk against the lens previously filled the frame.
     const levels=await p.locator('#shot').evaluate(async img=>{
       await img.decode();const cv=document.createElement('canvas');cv.width=96;cv.height=50;
       const g=cv.getContext('2d');g.drawImage(img,0,0,96,50);
       const a=g.getImageData(42,6,12,38).data,tones=new Set();
       for(let j=0;j<a.length;j+=4)tones.add((a[j]+a[j+1]+a[j+2])>>4);
       return tones.size
     });
     assert(levels>8,title+' blocked by a foreground object');assert((await p.locator('#modalTitle').innerText()).includes(item));
     await choose('앨범에 담기');await tap('#exitPhoto');console.log('PASS',title,item,r.x,r.z)
   }
   assert.equal((await diary()).collection.filter(t=>t===snackStamp).length,1);
   await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:78000});await shot('end');
   await tap('#openMenu');await choose('여행 앨범');await p.waitForSelector('.albumGrid button');
   assert.equal(await p.locator('.albumGrid button').count(),3);await shot('album');
   assert.deepEqual(errors,[]);console.log('PASS',url,back?'Shindang to DDP':'DDP to Shindang','three stops, saved pick, album and stamp')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
