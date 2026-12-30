// Browser input and the in-game guide only. Read the game's own saves
// to check that each branch returns the walker to the right street.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const dir=process.env.SHOTS||'/tmp/stamp-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const pc=!!process.env.PC,back=!!process.env.REVERSE,hit=pc?'click':'tap';
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage(pc?{viewport:{width:1280,height:720}}:{viewport:wide,isMobile:true,hasTouch:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(15000);
 const shot=async label=>{await p.waitForTimeout(535);await p.screenshot({path:dir+'/'+label+'.jpg',quality:94})};
 const tap=s=>p.locator(s)[hit](),name=t=>p.getByRole('button',{name:t,exact:true})[hit]();
 const book=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:78000});
 const {papers}=await import('../site/dist/districts/cloudstamps.js');
 const {letterShops}=await import('../site/dist/districts/poststops.js');
 const {stampGarden}=await import('../site/dist/districts/airmail.js');
 const id=back?'postwalkback':'postwalk';
 const stops=[letterShops[0],stampGarden,letterShops[1]];
 try{
   await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(8)[hit]();
   await name(back?'뚝섬역 → 숲 우체국 앞':'숲 우체국 앞 → 뚝섬역');await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR||18)+'시');if(process.env.RAIN)await name('비');await name('이 풍경으로 걷기');
   if(back)stops.reverse();
   for(const [n,s] of stops.entries()){
     const title=s.title||s.name;
     await tap('#openMap');if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
     const list=await p.locator('.wayStops option').evaluateAll(os=>os.map(o=>o.value));
     console.log('options',list);assert(list.includes(title)&&!list.includes('뚝섬 우편 비행장')&&!list.includes('성수 연 공방'));
     await p.selectOption('.wayStops',title);await shot('plan-'+n);await name('계속 걷기');
     if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
     await tap('#trail');
     await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(t),title,{timeout:49000});
     await p.waitForTimeout(720);await shot(s.key+'-walk');
     const before=(await book()).realLast;
     if(s===stampGarden){
       const i=back?2:0;
       await name(s.button);await name(papers[i][0]);await shot('choice');
       await name('우표 찍고 사진 남기기');await p.waitForTimeout(690);await shot('wide');
       if(!pc)await p.setViewportSize(tall);
       await shot('garden');await tap('#shutter');await p.waitForSelector('#shot');await shot('shot');
       assert.match(await p.locator('#modalTitle').innerText(),new RegExp(papers[i][0]));
       await name('엽서 만들기');await p.locator('textarea').fill('계절이 바뀌면 이 길에서 다시 만나자.');
       await shot('card');
       const file=p.waitForEvent('download');await p.getByText('엽서 저장',{exact:true})[hit]();await (await file).saveAs(dir+'/download.jpg');
       await name('사진으로');await name('앨범에 담기');await tap('#exitPhoto');
       await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/)[hit]();
       await p.waitForSelector('#osmCredit');await shot('restored');
       assert.equal((await book()).cloudStamp,i);
       if(!pc)await p.setViewportSize(wide)
     }else{
       const gift=s.dialog[3+Number(back)][0];
       await name(s.dialog[0]+' 구경하기');await shot(s.key+'-talk');
       await name(gift);await name('같이 사진 찍기');await p.waitForTimeout(450);await shot(s.key+'-photo');
       await tap('#shutter');await p.waitForSelector('#shot');
       assert((await p.locator('#modalTitle').innerText()).includes(gift));
       await name('앨범에 담기');await tap('#exitPhoto');
       assert((await book()).collection.includes(gift))
     }
     const now=(await book()).realLast;assert.equal(now.id,id);
     assert(Math.hypot(now.x-before.x,now.z-before.z)<.1);
     console.log('visited',title,now.x,now.z)
   }
   await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:53000});await shot('finish');
   assert((await book()).collection.some(t=>t.endsWith('뚝섬 우표길 산책 도장')));
   await tap('#openMap');await p.waitForSelector('.continuations');await shot('join');
   await p.locator('.continuations button').filter({hasText:back?'성동교 북단 방면':'서울숲호수 방면'})[hit]();
   assert.equal((await book()).realLast.id,back?'kitewalkback':'forest');
   assert.deepEqual(errors,[]);console.log('PASS',url,id,'two shops, two portraits, printed photo, saved walk and onward')
 }catch(e){await shot('error');console.error(errors,(await book())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
