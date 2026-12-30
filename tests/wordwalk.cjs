// Map entry, touch controls and unmodified game timing. No coordinate overrides.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/sejong-art',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
     await p.locator('.starts button').nth(1).tap();await name('광화문 → 세종대로 → 청계광장')
   }else{await p.goto(url+'?street='+id);await ready()}
   await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR|| (direct?18:20))+'시');if(snow)await name('눈');await name('이 풍경으로 걷기')
 };
 const word=process.env.PRESET?'참 좋은 날':'노을 산책';
 const stamp='해치의 낱말길 · 책에서 돛까지';
 const stages=[['booklion','해치 책마당','해치에게 낱말 남기기'],['wordsail','청계광장 달빛배','달빛배와 사진 찍기']];
 try{
   if(!direct){await start('wordwalk');await tap('#runBtn');await shot('start')}
   for(const [key,title,action] of stages){
     const book=key==='booklion';
     if(direct)await start(key);
     else{
       await tap('#openMap');if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
       assert.equal(await p.locator('.wayStops').inputValue(),title);
       assert.match(await p.locator('.stopStory').innerText(),/2곳에 차례로/);
       await shot(key+'-plan');await name('계속 걷기');await tap('#trail');
       await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(t),title,{timeout:112000})
     }
     await p.waitForTimeout(870);await shot(key+'-walk');const before=(await diary()).realLast;
     await name(action);
     if(book){
       const input=p.getByLabel('책에 남길 낱말'),submit=btn('책에 쓰고 사진 찍기');
       await input.fill('**');assert(await submit.isDisabled());
       if(process.env.PRESET)await name(word);else await input.fill(word);
       await shot('write');await submit.tap()
     }
     await shot(key+'-wide');await p.setViewportSize(tall);await shot(key+'-tall');
     if(!book){await tap('#toggleHero');await shot('empty');await tap('#toggleHero')}
     await tap('#shutter');await p.waitForSelector('#shot');
     const caption=await p.locator('#modalTitle').innerText();assert(caption.includes(title)&&caption.includes(word),caption);
     await shot(key+'-album');await name('앨범에 담기');await tap('#exitPhoto');await p.setViewportSize(wide);
     await shot(key+'-return');
     const d=await diary(),after=d.realLast;assert.equal(d.plazaWord,word);assert.equal(d.bookWord,word);
     assert.equal(d.collection.includes(stamp),!book);assert(Math.hypot(after.x-before.x,after.z-before.z)<.1);
     if(!direct&&book){
       await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
       await p.waitForSelector('#trail');const s=(await diary()).realLast;
       assert.equal(s.id,'wordwalk');assert.deepEqual(s.visitedStops,[title]);assert.equal(s.stopName,stages[1][1]);
       assert(Math.hypot(s.x-after.x,s.z-after.z)<.05);
       if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn')
     }
     console.log('PASS',caption,after.x,after.z)
   }
   if(!direct){
     await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:28000});await shot('finish');
     await tap('#openMap');const link=p.locator('.continuations button').filter({hasText:'소원등 방면'});
     await link.waitFor();await shot('join');await link.tap();
     const d=await diary();assert.equal(d.realLast.id,'lanterns');
     assert(d.collection.includes('광화문 → 청계광장 · 해치의 낱말길 산책 도장'))
   }
   await p.reload();await ready();const saved=await diary();
   assert(saved.collection.includes(stamp)&&stages.every(row=>saved.landmarkPhotos.includes(row[1])));
   assert.equal(saved.plazaWord,word);
   assert.deepEqual(errors,[]);console.log('PASS',url,direct?'direct links':'full walk and join','word, album, stamps and reload')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
