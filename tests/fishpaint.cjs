// Use the same shop, nearby map, photo and album controls as a walker.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/fishpaint',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844},pc=!!process.env.PC;
 const p=await browser.newPage(pc?{viewport:{width:1200,height:730}}:{viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(12000);
 const hit=l=>pc?l.click():l.tap(),tap=s=>hit(p.locator(s)),press=name=>hit(p.getByRole('button',{name,exact:true}));
 const shot=async name=>{await p.waitForTimeout(430);await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 try{
   await p.goto(url+'?street=fishpaint');await ready();await p.waitForSelector('#osmCredit',{state:'visible'});
   if(process.env.NIGHT){await tap('#climateBtn');await press('22시');await press('비');await press('이 풍경으로 걷기')}
   const label='금붕어 색칠하기',pond='금붕어에게 먹이 주기';
   await shot('stall');
   if(pc){
     await p.keyboard.down('s');await p.waitForTimeout(1360);await p.keyboard.up('s');
     await p.getByRole('button',{name:label,exact:true}).waitFor({state:'hidden'});await shot('outside');
     await p.keyboard.down('w');await p.getByRole('button',{name:label,exact:true}).waitFor();await p.keyboard.up('w');
     await p.keyboard.press('e')
   }else await press(label);
   await press('새벽 파랑');await p.getByLabel('금붕어 이름').fill('새벽이');await shot('blue');
   await press('연못에 띄우기');await shot('released');
   const start=(await read()).realLast;
   await press('연못까지 걸어가기');await p.waitForSelector('#trail',{state:'visible'});await shot('path');
   await p.waitForSelector('#trail',{state:'hidden',timeout:21000});
   await p.getByRole('button',{name:pond,exact:true}).waitFor();await shot('at-pond');
   const end=(await read()).realLast;assert(Math.hypot(end.x-start.x,end.z-start.z)>10);
   await press(pond);await p.waitForSelector('#shutter');await p.waitForTimeout(1670);await shot('feeding');
   if(!pc){await p.setViewportSize(tall);await shot('tall')}
   await tap('#shutter');await p.waitForSelector('#shot');await press('앨범에 담기');await tap('#exitPhoto');
   await tap('#openMap');const opt=p.locator('.pinList option').filter({hasText:'금붕어 그림방'}).first();
   await p.selectOption('.pinList',await opt.getAttribute('value'));await shot('return-path');await tap('.followPin');
   await p.waitForSelector('#trail',{state:'hidden',timeout:24000});await shot('return');
   await press(label);await press('산딸기빛');await p.getByLabel('금붕어 이름').fill('달콩이');await press('내 금붕어 바꾸기');await shot('pink');
   await tap('#exit');await p.goto(url+'?map=seoul');await ready();
   await hit(p.getByText(/마지막 위치에서 이어 걷기/));await p.waitForSelector('#osmCredit',{state:'visible'});
   await tap('#openMenu');await press('산책 수첩');await press('하늘 연못의 금붕어');await shot('journal');
   const dl=p.waitForEvent('download');await hit(p.getByRole('link',{name:'기기에 저장'}));
   await (await dl).saveAs(dir+'/fish.png');assert(fs.statSync(dir+'/fish.png').size>30000);
   await press('수첩으로');await tap('#exit');
   await press(label);await press('연못까지 걸어가기');await p.waitForSelector('#trail',{state:'visible'});
   await p.waitForSelector('#trail',{state:'hidden',timeout:21000});await press(pond);await p.waitForTimeout(1800);await shot('revisit');
   const data=await read();assert.deepEqual(data.pondFish,{name:'달콩이',ink:2});
   assert.equal(data.collection.filter(s=>s==='하늘 연못의 금붕어').length,1);
   assert(data.landmarkPhotos.includes('건대입구 하늘 연못'));
   assert.deepEqual(data.realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,pc?'keyboard':'touch','pond round trip, feeding, recolouring, portrait, PNG and reload')
 }catch(e){await shot('error');console.log(errors,(await read())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
