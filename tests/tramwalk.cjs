// Browser events only, then the regular guided walk, without changing speed or coordinates.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/tramwalk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844},pc=!!process.env.PC;
 const p=await browser.newPage(pc?{viewport:{width:1200,height:730}}:{viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(12000);
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))});
 const hit=l=>pc?l.click():l.tap(),tap=s=>hit(p.locator(s)),press=name=>hit(p.getByRole('button',{name,exact:true}));
 const shot=async name=>{await p.waitForTimeout(430);await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 const back=!!process.env.REVERSE,key=back?'tramwalkback':'tramwalk';
 try{
   await p.goto(url+'?street='+key);await ready();await p.waitForSelector('#trail');
   if(process.env.NIGHT){await tap('#climateBtn');await press('22시');await press('비');await press('이 풍경으로 걷기')}
   const cdp=await p.context().newCDPSession(p);
   if(pc){await p.keyboard.down('w');await p.waitForTimeout(980);await p.keyboard.up('w')}
   else{
     const b=await p.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-46,id:0}]});
     await shot('joystick');await p.waitForTimeout(540);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   }
   const start=Date.now();
   await tap('#runBtn');await tap('#trail');
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes('돈의문 전차 매표소'),null,{timeout:75000});
   await shot('booth');console.log('booth',key,(Date.now()-start)/1000);
   await press('기념 승차권 고르기');await shot('choose');await press('승차권 받기');await press('자유롭게 걷기');
   await press('기념 승차권 고르기');await press('달빛 전차');await press('승차권 받기');
   assert.deepEqual((await read()).tramPasses,[{ink:0,stamped:false},{ink:2,stamped:false}]);
   if(back){
     await press('자유롭게 걷기');await tap('#trail')
   }else await press('전차까지 따라 걷기');
   await p.waitForSelector('#trail',{state:'hidden',timeout:74000});await shot('finish');
   const loc=(await read()).realLast;console.log('end',loc.x,loc.z,(Date.now()-start)/1000);
   if(!back){
     await press('전차 사진 찍기');await shot('full');
     if(!pc){await p.setViewportSize(tall);await shot('tall')}
     await press('검표하기');await shot('punch');await press('사진으로 돌아가기');await press('창가 구도');await shot('window');
     if(!pc){await p.setViewportSize(wide);await shot('near')}
     await tap('#shutter');await p.waitForSelector('#shot');await press('앨범에 담기');await tap('#exitPhoto');
     const now=(await read()).realLast;assert(Math.hypot(now.x-loc.x,now.z-loc.z)<.18);
     assert((await read()).landmarkPhotos.includes('서울역사박물관 앞'));
   }
   await p.reload();await ready();await tap('#openMenu');await press('산책 수첩');await press('서울 전차 승차권  ·  2/3');
   assert.deepEqual((await read()).tramPasses,[{ink:0,stamped:false},{ink:2,stamped:!back}]);
   await shot('journal');const download=p.waitForEvent('download');await hit(p.getByRole('link',{name:'기기에 저장'}));
   const png=await download;await png.saveAs(dir+'/ticket.png');
   const bytes=fs.readFileSync(dir+'/ticket.png');assert.equal(bytes.readUInt32BE(16),1350);assert.equal(bytes.readUInt32BE(20),660);
   await press('은행잎 전차');await press('이 승차권 꺼내기');assert.equal((await read()).tramInk,0);
   assert.deepEqual(errors,[]);console.log('PASS',key)
 }catch(e){console.error(errors,(await read())?.realLast);await shot('error');throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
