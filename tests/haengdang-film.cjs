/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/hangfilm-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide=process.env.SMALL?{width:568,height:320}:{width:844,height:390},tall={width:wide.height,height:wide.width};
 const p=await browser.newPage({viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(14000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 const shot=async n=>{await p.waitForTimeout(375);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const time=async h=>{
  await tap('#climateBtn');await name(h+'시');await name('이 풍경으로 걷기');await p.waitForTimeout(650)
 };
 const cdp=await p.context().newCDPSession(p);
 const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:2,radiusY:2}))});
 async function forward(prompt){
   const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',[x,y]);await touch('touchMove',[x,y-48]);
   try{await p.getByRole('button',{name:prompt,exact:true}).waitFor({timeout:7200})}
   finally{await touch('touchEnd')}
   await p.waitForTimeout(450)
 }
 try{
   await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(5).tap();
   await name('행당동 필름 골목');await p.waitForSelector('#osmCredit');await time(18);await shot('start');
   await forward('필름 구경하기');await shot('stand');
   for(const [i,t] of ['첫차','한낮','노을','막차'].entries()){
     if(i===2)await p.setViewportSize(wide);
     await name('필름 구경하기');if(!i)await shot('hello');await name('필름 펼치기');
     const track=p.getByLabel('필름 넘기기');
     if(i===0){
       await name('필름 재생');await p.waitForFunction(()=>document.querySelector('.filmControl input').value==='1');
       await name('필름 일시 정지');const saved=await track.inputValue();
       await p.waitForTimeout(1075);assert.equal(await track.inputValue(),saved);
       await name('필름 재생');await p.waitForFunction(()=>document.querySelector('.filmControl input').value==='10');
       await p.getByRole('button',{name:'필름 재생'}).waitFor()
     }
     if(i===2){await name('필름 재생');await shot('playing')}
     await name(t);await shot('frame-'+i);
     assert.equal(Number(await track.inputValue()),[0,4,6,10][i]);
     assert((await track.getAttribute('aria-valuetext')).includes(t));
     assert(await p.getByRole('button',{name:'필름 재생'}).isVisible());
     const src=await p.locator('#shot').evaluate(c=>c.toDataURL('image/png'));
     fs.writeFileSync(dir+'/print-'+i+'.png',Buffer.from(src.split(',')[1],'base64'));
     await name('앨범에 인화하기');
     await p.waitForSelector('#overlay',{state:'hidden'});assert((await diary()).collection.includes('행당 필름 · '+t))
   }
   assert((await diary()).collection.includes('행당동의 하루 · 네 장면 기념표'));
   await p.setViewportSize(tall);await p.reload();await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
   await p.waitForSelector('#osmCredit');await name('필름 구경하기');await name('필름 펼치기');
   assert.equal(await p.getByLabel('필름 넘기기').inputValue(),'10');await name('계속 걷기');
   await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});await tap('#openMenu');await name('여행 앨범');
   await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===4);await shot('album');
   assert.deepEqual(errors,[]);console.log('PASS',url,'film stand, joystick, four prints, stamp and reload')
 }catch(e){console.error(errors,(await diary())?.realLast);await shot('error');throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
