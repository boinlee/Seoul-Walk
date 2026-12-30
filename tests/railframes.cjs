// Travel through the UI. No writes to the simulation, position or diary.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const dir=process.env.SHOTS||'/tmp/railframes',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const back=!!process.env.REVERSE,pc=!!process.env.PC,direct=!!process.env.DIRECT,hit=pc?'click':'tap';
 const repeat=!!process.env.REPEAT;
 const wide={width:844,height:390},tall={width:390,height:844};
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage(pc?{viewport:{width:1280,height:720}}:{viewport:wide,isMobile:true,hasTouch:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);const errors=[];p.on('pageerror',e=>errors.push(e.stack));
 const name=t=>p.getByRole('button',{name:t,exact:true})[hit](),tap=s=>p.locator(s)[hit]();
 const shot=async n=>{await p.waitForTimeout(480);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:90000});
 const book=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const {railWork,frameStarts,craftStamp}=await import('../site/dist/districts/railwork.js');
 const [id,title]=frameStarts[Number(back)],shops=railWork.slice();if(back)shops.reverse();
 const start=async s=>{await p.goto(url+'?street='+s);await ready();await p.waitForSelector('#osmCredit')};
 const again=async()=>{
   const before=(await book()).realLast;
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/)[hit]();await p.waitForSelector('#osmCredit');
   const after=(await book()).realLast;for(const k of ['id','step','stopName','visitedStops','framesTour'])assert.deepEqual(after[k],before[k]);
   assert(Math.hypot(before.x-after.x,before.z-after.z)<.1)
 };
 const speed=async()=>{if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn')};
 const album=async()=>{await tap('#openMenu');await name('여행 앨범');await p.waitForSelector('.albumGrid button')};
 try{
  if(!direct){
    await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(8)[hit]();await name(title);
    await p.waitForSelector('#osmCredit')
  }
  for(const [i,q] of shops.entries()){
    if(direct)await start(q.key);
    if(i===0||direct){
      await tap('#climateBtn');await name((process.env.HOUR||18)+'시');
      if(process.env.RAIN)await name('비');
      if(process.env.SNOW){await name('겨울');await name('눈')}
      await name('이 풍경으로 걷기')
    }
    if(!direct){
      const saved=(await book()).realLast;
      assert.equal(saved.id,id);assert.equal(saved.stopName,q.title);assert(saved.framesTour);
      await speed();await tap('#trail');
      await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(t),q.title,{timeout:90000})
    }
    await p.getByRole('button',{name:q.title+' 구경하기',exact:true}).waitFor();await shot(q.key+'-walk');
    const gift=q.goods.dialog[back?4:3][0];
    await name(q.title+' 구경하기');await shot(q.key+'-talk');await name(gift);
    if(!direct&&i<2)assert((await p.locator('#content').innerText()).includes('다음 가게 '+shops[i+1].title));
    await shot(q.key+'-receipt');await name('같이 사진 찍기');
    await p.waitForTimeout(370);await shot(q.key+'-photo');await tap('#shutter');await p.waitForSelector('#shot');
    assert((await p.locator('#modalTitle').innerText()).includes(gift));await name('앨범에 담기');await tap('#exitPhoto');
    console.log('PASS',q.title,gift);assert((await book()).collection.includes(gift));
    if(i===0){
      await album();await p.waitForSelector('.railSummary');assert((await p.locator('.railSummary').innerText()).includes('1 / 3'));
      await shot('checklist');await tap('#exit');
      if(!direct){await again();await shot('restored')}
    }
  }
  assert((await book()).collection.includes(craftStamp));
  if(repeat)for(const q of shops){
    await start(q.key);await name(q.title+' 구경하기');await name(q.goods.dialog[back?3:4][0]);
    await name('같이 사진 찍기');await tap('#shutter');await p.waitForSelector('#shot');await name('앨범에 담기');await tap('#exitPhoto')
  }
  if(!direct){
    await speed();await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:65000});
    assert((await book()).collection.some(t=>t.endsWith('고가길 세 컷 산책 도장')));await shot('finish')
  }
  await album();await name('고가길 세 컷 만들기');const download=p.locator('.railActions a[href]');
  const paths=new Set();
  for(const [i,t] of ['첫차','노을','막차'].entries()){
    await name(t);await download.waitFor();paths.add(await download.getAttribute('href'));
    const file=p.waitForEvent('download');await download[hit]();await (await file).saveAs(dir+'/train-'+i+'.jpg')
  }
  assert.equal(paths.size,3);
  if(repeat)for(const q of shops){
    const next=p.getByRole('button',{name:new RegExp(q.title+' 사진 바꾸기')});
    const prev=await download.getAttribute('href');
    await next[hit]();await download.waitFor();
    assert(prev!==(await download.getAttribute('href')));assert.equal(await next.getAttribute('aria-label'),q.title+' 사진 바꾸기 2 / 2')
  }
  for(const viewport of pc?[{width:1280,height:720}]:[{width:568,height:320},wide,{width:320,height:640},tall]){
    await p.setViewportSize(viewport);await shot('preview-'+viewport.width);
    const fit=await p.locator('#modal').evaluate(m=>[m.scrollWidth-m.clientWidth,m.scrollHeight-m.clientHeight]);console.log('overflow',viewport.width,fit);
    assert(Math.max(...fit)<=1);
    const layout=await p.locator('.railActions').evaluate(tools=>{
      const close=document.querySelector('#exit').getBoundingClientRect();
      const switches=Array.from(tools.querySelectorAll('.railVariants button'),b=>b.getBoundingClientRect().top);
      return {gap:tools.querySelector('button').getBoundingClientRect().top-close.bottom,rows:new Set(switches).size}
    });
    assert(layout.gap>=0);assert.equal(layout.rows,repeat?1:0)
  }
  await name('앨범에 담기');await p.getByRole('button',{name:'앨범에 담았어요'}).waitFor();
  await name('앨범으로');await p.waitForSelector('.albumGrid button');await shot('printed');
  const count=repeat?7:4;
  assert.equal(await p.locator('.albumGrid button').count(),count);await p.reload();await ready();
  if(!direct)await tap('#exit');
  await album();
  assert.equal(await p.locator('.albumGrid button').count(),count);
  await p.locator('.albumGrid button').filter({hasText:'고가길 세 컷 · 막차'})[hit]();await name('목록으로');
  for(let n=0;n<(repeat?2:1);n++){
    await p.locator('.albumGrid button').filter({hasText:shops[1].title}).first()[hit]();await name('삭제');await name('정말 삭제할까요?');
    if(repeat&&!n)await p.getByRole('button',{name:'고가길 세 컷 만들기'}).waitFor()
  }
  await p.waitForSelector('.railSummary strong');assert((await p.locator('.railSummary').innerText()).includes('2 / 3'));
  assert.equal(await p.locator('.albumGrid button').count(),repeat?5:3);assert.deepEqual(errors,[]);
  console.log('PASS',url,direct?'share links':id,'three views, full-size downloads, album save, reload, remove only one source')
 }catch(e){await shot('error');console.error(errors,(await book())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
