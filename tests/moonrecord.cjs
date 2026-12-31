// Shipped UI with normal movement, real controls and independent reload.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/moonrecord',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844},pc=!!process.env.PC;
 const p=await browser.newPage(pc?{viewport:{width:1200,height:730}}:{viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(16000);
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))});
 const hit=l=>pc?l.click():l.tap(),tap=s=>hit(p.locator(s)),press=name=>hit(p.getByRole('button',{name,exact:true}));
 const shot=async name=>{await p.waitForTimeout(410);await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:75000});
 const title='신촌 달토끼 음반사',stamp=title+' · 세 빛깔 한정판',key=process.env.WALK||'moonrecord';
 const editions=['노을 한 바퀴','비 갠 신촌','별빛 막차'];
 try{
   await p.goto(url+'?street='+key);await ready();await p.waitForSelector('#osmCredit');
   if(process.env.NIGHT){
     await tap('#climateBtn');await press('22시');await press('여름');await press('비');await press('이 풍경으로 걷기')
   }
   if(key!=='moonrecord'){
     await tap('#openMap');if(!await p.locator('.wayStops').isVisible())await press('코스 전체');
     await p.locator('.wayStops').selectOption({value:title});
     await shot('plan');await press('계속 걷기');await tap('#runBtn');await tap('#trail');
     await p.waitForFunction(n=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(n),title,{timeout:90000})
   }
   await shot('entry');
   const arrival=(await read()).realLast;
   if(!pc&&process.env.NIGHT){
     await p.setViewportSize(tall);await shot('entry-portrait');await p.setViewportSize(wide)
   }
   await press('음반 재킷 만들기');await p.waitForSelector('.recordPick');
   const shutter=()=>pc?p.keyboard.press('Space'):tap('#shutter');
   for(let j=0;j<4;j++){
     const i=j%3;
     if(!pc)await p.setViewportSize(j%2?tall:wide);
     if(j)await tap('.recordPick');
     if(i===2)await tap('#toggleHero');
     if(j===3)await tap('#toggleHero');
     await shot('pose-'+j);
     assert((await p.locator('.recordPick').innerText()).includes(editions[i]));
     await shutter();await p.waitForSelector('#shot');await shot('print-'+j);
     assert.equal(await p.locator('#modalTitle').innerText(),title+' · '+editions[i]);
     const src=await p.locator('#shot').evaluate(im=>[im.naturalWidth,im.naturalHeight,im.src.split(',')[1]]);
     assert.deepEqual(src.slice(0,2),[1584,1080]);
     fs.writeFileSync(dir+'/cover-'+j+'.jpg',Buffer.from(src[2],'base64'));
     if(j<3)await press('앨범에 담기');else await press('다시 찍기')
   }
   await tap('#exitPhoto');assert.equal(await p.locator('.recordPick,.recordFinder').count(),0);
   await shot('street');await p.goto(url+'?map=seoul');await ready();await hit(p.getByText(/마지막 위치에서 이어 걷기/));
   await p.waitForSelector('#osmCredit');await shot('restore');
   const d=await read();
   // The side view in rain must neither change the walking direction nor
   // save the posed character's location when the cover camera closes.
   for(const k of ['x','z','yaw','pitch'])assert.equal(d.realLast[k],arrival[k],k+' after reload');
   assert(d.landmarkPhotos.includes(title));
   for(const name of [stamp,...editions.map(s=>title+' · '+s)])assert.equal(d.collection.filter(v=>v===name).length,1);
   if(key!=='moonrecord')assert.equal(d.realLast.id,key);
   await tap('#openMenu');await press('산책 수첩');await press(title+'  ·  3/3');
   await shot('diary');await press('여행 앨범 보기');await p.locator('.albumGrid button').first().waitFor();
   assert.equal(await p.locator('.albumGrid button').count(),3);await shot('album');
   await tap('#exit');await tap('#openPhoto');await shutter();await p.waitForSelector('#shot');
   assert(!(await p.locator('#modalTitle').innerText()).includes('한 바퀴'));
   await press('다시 찍기');await tap('#exitPhoto');
   assert.deepEqual(errors,[]);console.log('PASS',url,key,pc?'keyboard':'touch','three sleeves, duplicate, reload, diary, album, exit')
 }catch(e){console.error(errors);await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
