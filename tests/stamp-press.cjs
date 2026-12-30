// Exercise the press, in-camera editor and album using real browser taps.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const dir=process.env.SHOTS||'/tmp/stamp-press',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1.55});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(13500);
 const shot=async n=>{await p.waitForTimeout(310);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const name=t=>p.getByRole('button',{name:t,exact:true}).tap(),tap=s=>p.locator(s).tap();
 const size=(width,height)=>p.setViewportSize({width,height});
 const ready=async()=>{await p.waitForSelector('#loader',{state:'hidden',timeout:75000});await p.waitForSelector('#osmCredit')};
 const {papers,completeSheet}=await import('../site/dist/districts/cloudstamps.js');
 const selected=()=>p.locator('.postPapers [aria-pressed=true]').innerText();
 const fit=async n=>{
    await shot(n);
    const dims=await p.locator('#modal').evaluate(m=>[m.scrollWidth-m.clientWidth,m.scrollHeight-m.clientHeight]);
    console.log(n,dims);assert(Math.max(...dims)<=1,'clipping at '+n)
 };
 try{
  await p.goto(url+'?street=stampgarden');await ready();await tap('#climateBtn');await name((process.env.HOUR||20)+'시');
  if(process.env.RAIN)await name('비');
  await name('이 풍경으로 걷기');await tap('#openMap');await p.waitForSelector('.continuations');
  const exits=await p.locator('.continuations button').allTextContents();
  console.log(exits);assert(exits.some(t=>t.includes('뚝섬역'))&&exits.some(t=>t.includes('숲 우체국 앞')));
  await name('계속 걷기');
  for(const [i,[title]] of papers.entries()){
   await name('그림 우표 찍기');await name(title);await fit('press-'+i);
   if(i===2){await size(568,320);await fit('wide-press')}
   await name('우표 찍고 사진 남기기');await p.waitForSelector('#shutter');await p.waitForTimeout(950);await shot('pose-'+i);
   await tap('#shutter');await p.waitForSelector('#shot');await name('엽서 만들기');
   assert.equal(await selected(),title);
   await p.locator('textarea').fill('첫눈이 오면 여기서 또 보자.');
   if(i===2){
    assert.equal(await p.locator('.postPapers button').count(),4);
    for(const [w,h] of [[568,320],[667,375],[844,390],[320,640],[390,844]]){
     await size(w,h);await fit('editor-'+w)
    }
    const jpeg=()=>p.locator('a[download]').getAttribute('href');
    const message='서울에서 보내는 편지\n'.repeat(7).slice(0,83);
    await p.locator('textarea').fill(message+'별');
    const longCard=await jpeg();
    await p.locator('textarea').fill(message+'달');
    assert.equal((await p.locator('textarea').inputValue()).length,84);
    assert(longCard!==await jpeg(),'last character lost');
    await shot('long-message');
    await p.locator('textarea').fill('첫눈이 오면 여기서 또 보자.');
    const all=new Set([await jpeg()]);
    for(const option of ['서울 소인',papers[0][0],papers[1][0]]){
      await name(option);assert.equal(await selected(),option);all.add(await jpeg())
    }
    assert.equal(all.size,4);
    const file=p.waitForEvent('download');await p.getByText('엽서 저장',{exact:true}).tap();
    await (await file).saveAs(dir+'/download.jpg')
   }
   await name('사진으로');await name('앨범에 담기');await tap('#exitPhoto')
  }
  await p.reload();await ready();
  const book=await p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
  assert.deepEqual(book.cloudPapers,[0,1,2]);assert(book.collection.includes(completeSheet));
  await tap('#openMenu');await name('여행 앨범');await p.waitForSelector('.albumGrid button');await shot('album');
  assert.equal(await p.locator('.albumGrid button').count(),3);
  for(const [title] of papers){
    await p.locator('.albumGrid button').filter({hasText:title}).tap();
    await name('엽서 만들기');assert.equal(await selected(),title);
    await name('사진으로');await name('목록으로')
  }
  // An unrelated photo can borrow any collected stamp. It opens with
  // Seoul's postmark, even after leaving the garden with all three papers.
  await p.goto(url+'?street=hongdae');await ready();await tap('#openPhoto');await tap('#shutter');
  await p.waitForSelector('#shot');await name('엽서 만들기');
  assert.equal(await selected(),'서울 소인');await name(papers[1][0]);assert.equal(await selected(),papers[1][0]);
  await shot('hongdae');await name('사진으로');await name('다시 찍기');await tap('#exitPhoto');
  assert.deepEqual(errors,[]);console.log('PASS',url,'three original stamp choices restored after reload, four different prints')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
