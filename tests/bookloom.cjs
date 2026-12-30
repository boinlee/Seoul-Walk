// Touch-led visits through the atlas, or a real route approach using the
// joystick/W and in-game run and follow buttons. No test-only game hooks.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/bookloom';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},pc={width:1280,height:720};
 const walk=process.env.WALK,touch=!process.env.PC;
 const p=await browser.newPage(touch?{viewport:walk?wide:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.55}:{viewport:pc});
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))});
 p.setDefaultTimeout(16500);
 const tap=s=>p.locator(s)[touch?'tap':'click']();
 const name=t=>p.getByRole('button',{name:t,exact:true})[touch?'tap':'click']();
 const shot=async k=>{await p.waitForTimeout(420);await p.screenshot({path:dir+'/'+k+'.jpg',quality:95})};
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const cases=[
  [1,'moonbook','새문안 달빛서가','책 속에 한 줄 남기기','우리 걷던 그 골목','책에 새기고 사진 찍기','saemunanback',6675.4,2040.35],
  [5,'moonstitch','행당 별빛 재봉소','나만의 조각보 만들기','노을 한 조각','수놓고 사진 찍기','platformback',12165.87,3449.97]
 ];
 try{
   if(!walk){await p.goto(url+'?map=seoul');await ready()}
   for(const [i,[from,key,title,action,line,finish,route,x,z]] of cases.entries()){
     if(walk&&walk!==key)continue;
     if(walk){
       await p.goto(url+'?street='+route);await ready();await p.waitForSelector('#trail')
     }else{
       if(touch)await p.setViewportSize(tall);
       if(i)await tap('#openMap');
       await p.locator('.starts button').nth(from)[touch?'tap':'click']();await name(title);
       await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForSelector('#osmCredit')
     }
     await tap('#climateBtn');await name(process.env.RAIN?'여름':'가을');
     await name(process.env.RAIN?'비':'맑음');await name(i?'18시':'20시');await name('이 풍경으로 걷기');
     if(walk){
       if(touch){
         const c=await p.context().newCDPSession(p),r=await p.locator('#joystick').boundingBox();
         const u=r.x+r.width/2,v=r.y+r.height/2;
         const drag=(type,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:u,y,id:0}]:[]});
         await drag('touchStart',v);await drag('touchMove',v-43);await shot('joystick');await drag('touchEnd')
       }else{await p.keyboard.down('w');await shot('start');await p.keyboard.up('w')}
       await tap('#openMap');await name('코스 전체');await p.selectOption('.wayStops',title);await shot('map');await name('계속 걷기');
       await tap('#runBtn');await tap('#trail');
       const start=Date.now();
       const state=async()=>{const q=(await saved()).realLast;return [Math.hypot(q.x-x,q.z-z),q.step]};
       for(const threshold of [410,250,140,70,38,19,5]){
         let d,step;
         do{
           await p.waitForTimeout(165);[d,step]=await state();
           assert(Date.now()-start<145000,'approach timed out at '+d)
         }while(d>threshold);
         console.log(route,threshold,d.toFixed(1),step,Math.round((Date.now()-start)/1000));await shot('walk-'+threshold)
       }
       await p.waitForTimeout(1250)
     }
     await p.getByRole('button',{name:action,exact:true}).waitFor();
     await shot(key+'-street');const here=(await saved()).realLast;
     if(walk)assert(Math.hypot(here.x-x,here.z-z)<5.1);
     if(touch)await name(action);else await p.keyboard.press('e');
     await p.locator('.folioDesk textarea').fill(line);await name(i?'라일락':'살구빛');await shot(key+'-edit');
     if(touch){await p.setViewportSize(wide);await shot(key+'-editor')}
     await name(finish);await p.waitForSelector('#shutter');await shot(key+'-wide');
     if(touch){await p.setViewportSize(tall);await shot(key+'-tall')}
     await tap('#shutter');await p.waitForSelector('#shot');await shot(key+'-print');
     await name('앨범에 담기');await tap('#exitPhoto');await shot(key+'-return');
     const back=await saved();
     assert.equal(back.streetPrints[key].text,line);assert.equal(back.streetPrints[key].tone,i?2:0);
     assert(back.landmarkPhotos.includes(title));assert(Math.hypot(back.realLast.x-here.x,back.realLast.z-here.z)<.25);
     if(walk){
       await tap('#trail');await p.waitForTimeout(3200);await shot('onward');
       const q=(await saved()).realLast;assert.equal(q.id,route);assert(Math.hypot(q.x-x,q.z-z)>12)
     }
     console.log('OK',key,title,line)
   }
   if(!walk){
     assert((await saved()).collection.includes('책 한 장, 천 한 조각 · 두 골목의 책갈피'));
     await p.goto(url+'?street=moonbook');await ready();await name(cases[0][3]);
     assert.equal(await p.locator('.folioDesk textarea').inputValue(),cases[0][4]);
     await tap('#exit');await tap('#openMenu');await name('여행 앨범');await p.waitForSelector('.albumGrid img');
     const labels=await p.locator('.albumGrid img').evaluateAll(items=>items.map(v=>v.alt));
     for(const row of cases)assert(labels.some(t=>t.includes(row[4])),labels.join(' / '));
     await shot('album')
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,walk||'both prints and album')
 }catch(e){await shot('error').catch(()=>{});console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
