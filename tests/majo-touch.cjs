/* Real atlas clicks and touch photos in fresh browser storage. No location overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/paperstage';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const pc=!!process.env.PC,wide=process.env.SMALL?{width:568,height:320}:{width:844,height:390},tall={width:wide.height,height:wide.width};
 const p=await browser.newPage({viewport:pc?{width:1440,height:844}:tall,hasTouch:!pc,isMobile:!pc,deviceScaleFactor:pc?1:1.6});
 p.setDefaultTimeout(17000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const shot=async n=>{await p.waitForTimeout(470);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const hit=pc?'click':'tap',tap=s=>p.locator(s)[hit](),name=t=>p.getByRole('button',{name:t,exact:true})[hit]();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const resume=async()=>{
   await p.goto(url+'?map=seoul');await ready();
   await p.getByText(/마지막 위치에서 이어 걷기/)[hit]();
   await p.waitForSelector('#osmCredit')
 };
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const title='마조로 종이극장',button='종이극장 태엽 감기';
 try{
   await p.goto(url+(pc?'?map=seoul':'?street=paperstage'));await ready();
   if(pc){
     await p.locator('.starts button').nth(5).click();await name(title)
   }await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR||20)+'시');
   if(process.env.SNOW){await name('겨울');await name('눈')}
   await name('이 풍경으로 걷기');await shot('entry');
   const a=(await diary()).realLast;
   await name(button);await shot('pose');
   if(!pc)await p.setViewportSize(wide);
   for(const [j,caption] of ['벚꽃 핀 북촌','노을 속 남산','별이 내리는 한강'].entries()){
     const rect=await p.locator('.paperAction').boundingBox();
     for(const id of ['#exitPhoto','#toggleHero','#shutter','#zoom']){
       const box=await p.locator(id).boundingBox();
       assert(rect.y+rect.height<=box.y||rect.y>=box.y+box.height||rect.x+rect.width<=box.x||rect.x>=box.x+box.width,id)
     }
     assert((await p.locator('.paperAction').getAttribute('aria-label')).includes(caption));
     await shot('act-'+j);
     assert.equal((await diary()).majoAct,j);
     if(j===1){
       await tap('#exitPhoto');await resume();await name(button);
       assert((await p.locator('.paperAction').innerText()).includes(caption))
     }
     if(j<2){await tap('.paperAction');await p.waitForTimeout(590)}
   }
   await p.waitForTimeout(1350);await tap('#toggleHero');await shot('moon');await tap('#toggleHero');
   await tap('#shutter');await p.waitForSelector('#shot');await shot('print');
   assert.match(await p.locator('#modalTitle').innerText(),/마조로 종이극장.*별이 내리는 한강/);
   await name('앨범에 담기');await tap('#exitPhoto');await shot('back');
   const b=(await diary()).realLast;
   assert(Math.hypot(b.x-a.x,b.z-a.z)<.03);
   await resume();await name(button);
   const d=await diary();
   assert(d.landmarkPhotos.includes(title));assert.equal(d.majoAct,2);
   await tap('.paperAction');await shot('again');assert.equal((await diary()).majoAct,0);
   assert.equal((await diary()).collection.filter(s=>s.includes('달토끼의 서울 여행 관람권')).length,1);
   await tap('#exitPhoto');await tap('#openMap');
   const links=p.locator('.continuations button');
   await links.first().waitFor();
   const options=await links.allTextContents();
   assert.equal(options.length,2);
   assert.match(options[0],/왕십리역 8번 출구 방면\s*714 m/);
   assert.match(options[1],/행당동 방면\s*450 m/);
   await p.locator('.continuations').scrollIntoViewIfNeeded();await shot('onward');
   const exit=!!process.env.EXIT8;
   await links.nth(exit?0:1)[hit]();await p.waitForSelector('#trail');
   const start=(await diary()).realLast;
   assert.equal(start.id,exit?'majoexit':'majohaeng');
   assert(Math.hypot(b.x-start.x,b.z-start.z)<.03);
   if(process.env.FINISH){
     await tap('#runBtn');await tap('#trail');await p.waitForTimeout(5600);
     await tap('#openMap');const part=(await diary()).realLast;
     assert.equal(part.id,start.id);assert(Math.hypot(start.x-part.x,start.z-part.z)>17);
     await resume();await p.waitForSelector('#trail');
     const again=(await diary()).realLast;
     assert(Math.hypot(again.x-part.x,again.z-part.z)<.06);
     if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
     await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:115000});
     const end=await diary();
     const [x,z]=exit?[11997.8,3223.4]:[12608.4,3541.1];
     assert(Math.hypot(x-end.realLast.x,z-end.realLast.z)<.06);
     assert(end.collection.some(t=>t.includes('마조로 극장길 산책 도장')));
     assert(!end.collection.some(t=>t.includes('행당 공방길 산책 도장')));
     await shot('finish');console.log('PASS resumed',start.id,'and arrived with separate stamp')
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,'three acts, album, pose, reload and replay')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
