/* Use the real map buttons, joystick, shutter and album. No position overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/yn-touch',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   for(const [i,place,cat] of [[0,'홍대입구역','귤이'],[1,'경의선숲길','양말이'],[2,'동진시장','보리']]){
     if(i)await tap('#openMap');
     await p.locator('.starts button').nth(7).tap();
     if(!i)await shot('map');
     await name(place+' · '+cat);await p.waitForSelector('#osmCredit');
     await p.waitForTimeout(750);
     await tap('#climateBtn');await name(i===1?'20시':'18시');await name('이 풍경으로 걷기');
     await shot(i+'-start');
     const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
     await touch('touchStart',[x,y]);await touch('touchMove',[x,y-52]);
     try{await p.waitForFunction(t=>document.querySelector('#nearby').innerText.includes(t),cat+' 부르기',{timeout:8400});
       await p.waitForTimeout(1100)
     }finally{await touch('touchEnd')}
     await shot(i+'-approach');await name(cat+' 부르기');await shot(i+'-story');
     if(!i){
       await tap('#exit');await shot('story-closed');await name(cat+' 부르기')
     }
     await name('고양이 사진 찍기');await shot(i+'-portrait');
     if(i===1){
       await p.setViewportSize({width:844,height:390});await shot('wide');
       await tap('#toggleHero');await shot('with-hero');await tap('#toggleHero');
       await p.setViewportSize({width:390,height:844});await p.waitForTimeout(350)
     }
     await tap('#shutter');await p.waitForSelector('#shot');
     fs.writeFileSync(dir+'/'+i+'-print.jpg',Buffer.from((await p.locator('#shot').getAttribute('src')).split(',')[1],'base64'));
     await name('앨범에 담기');await tap('#exitPhoto');
     assert((await diary()).landmarkPhotos.includes('연남동 '+cat));
     console.log(place,cat,(await diary()).realLast)
   }
   await tap('#openMap');await p.locator('.starts button').nth(7).tap();
   await name('동진시장 → 홍대');await p.waitForSelector('#trail');
   await name('매듭 구경하기');await shot('greet');await name('보리 발바닥 매듭');await name('산책 계속하기');
   await tap('#runBtn');await tap('#trail');await p.waitForTimeout(2900);await tap('#trail');
   await tap('#openMap');await name('코스 전체');await shot('whole');
   const route=(await diary()).realLast;
   assert.equal(route.id,'yeonnamback');assert(route.step>1);
   assert.match(await p.locator('#content canvas').first().getAttribute('aria-label'),/동진시장 → 경의선숲길 → 홍대/);
   await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#trail');await shot('resume');
   assert.deepEqual((await diary()).realLast,route);
   await tap('#return');await p.waitForSelector('#osmCredit',{state:'hidden'});
   await tap('#openMenu');await name('여행 앨범');
   await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===3);await shot('album');
   const saved=await diary();
   assert(saved.collection.includes('보리 발바닥 매듭'));
   assert(saved.collection.includes('연남동 세 고양이 · 발자국 도장'));
   assert.equal(saved.landmarkPhotos.length,3);
   assert.deepEqual(errors,[]);console.log('PASS',url,'three kittens, portraits, souvenir, route resumption and album')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
