// Real UI, saved walking positions, both stops and the joined course.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/sindang-play',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},direct=!!process.env.DIRECT,snow=!!process.env.SNOW;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 const start=async id=>{
   if(!direct){
     await p.goto(url+'?map=seoul');await ready();
     await p.locator('.starts button').nth(5).tap();await name('동대문 DDP → 신당')
   }else{await p.goto(url+'?street='+id);await ready()}
   await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR|| (direct?18:20))+'시');if(snow)await name('눈');await name('이 풍경으로 걷기')
 };
 const route='ribbonwalk',item=process.env.ROSE?'산딸기 단추 리본':'하늘 단추 리본';
 const stamp='퇴계로 짝꿍 리본 · 고양이와 한 컷';
 const places=[['moonbutton','달단추 수예점','단추 리본 고르기'],['spoolcat','퇴계로 실타래 고양이','고양이와 사진 찍기']];
 try{
   if(!direct){
     await start(route);await tap('#runBtn');await shot('start')
   }
   for(const [key,title,action] of places){
     const shop=key==='moonbutton';
     if(direct)await start(key);
     else{
       await tap('#openMap');
       if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
       assert.equal(await p.locator('.wayStops').inputValue(),title);
       assert.match(await p.locator('.stopStory').innerText(),/2곳에 차례로/);
       await shot(key+'-plan');
       await name('계속 걷기');await tap('#trail');
       await p.waitForFunction(n=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(n),title,{timeout:60000})
     }
     await p.waitForTimeout(820);await shot(key+'-walk');
     const before=(await diary()).realLast;
     await name(action);
     if(shop){
       await shot('choice');await name(item);await shot('receipt');await name('같이 사진 찍기')
     }
     await shot(key+'-wide');await p.setViewportSize(tall);await shot(key+'-tall');
     if(!shop){
       await tap('#toggleHero');await shot('solo');await tap('#shutter');await p.waitForSelector('#shot');
       assert(!(await diary()).collection.includes(stamp));await tap('#exit');await tap('#toggleHero')
     }
     await tap('#shutter');await p.waitForSelector('#shot');
     const caption=await p.locator('#modalTitle').innerText();
     assert(caption.includes(title)&&caption.includes(item),caption);
     await shot(key+'-album');await name('앨범에 담기');await tap('#exitPhoto');
     await p.setViewportSize(wide);await p.waitForTimeout(440);await shot(key+'-return');
     const d=await diary(),v=d.realLast;
     assert.equal(d.ribbon,item);assert(d.collection.includes(item));
     assert(Math.hypot(v.x-before.x,v.z-before.z)<.1);
     if(!direct){
       assert.equal(v.id,route);
       if(shop){
         await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
         await p.waitForSelector('#trail');const restored=(await diary()).realLast;
         assert.equal(restored.id,route);assert.equal(restored.stopName,places[1][1]);
         assert.deepEqual(restored.visitedStops,[title]);assert(Math.hypot(v.x-restored.x,v.z-restored.z)<.05);
         if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn')
       }
     }
     console.log('PASS',key,caption,v.x,v.z)
   }
   if(!direct){
     await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:102000});
     await shot('finish');await tap('#openMap');const link=p.locator('.continuations button').filter({hasText:'행당동'});
     await link.waitFor();await shot('join');await link.tap();
     const d=await diary();assert.equal(d.realLast.id,'platform');
     assert(d.collection.some(s=>s.includes('퇴계로 수예길 산책 도장')))
   }
   await p.reload();await ready();const d=await diary();assert.equal(d.ribbon,item);
   assert(d.collection.includes(stamp)&&d.landmarkPhotos.includes(places[1][1]));
   if(direct){
     await tap('#openMenu');await name('내 리본 상자');await shot('case');await name('리본 풀기');
     await shot('without');assert.equal((await diary()).ribbon,null);
     await tap('#openMenu');await name('내 리본 상자');await name(item);await shot('again');assert.equal((await diary()).ribbon,item)
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,direct?'two links':'full walk','ribbon, stamp, album and reload')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
