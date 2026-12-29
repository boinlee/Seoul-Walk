/* At normal speed the public game runs unchanged. FAST_STEPS enables local
   checks of the streamed building lifetime and adds movement ticks. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/design-plaza';
const steps=Number(process.env.FAST_STEPS||1);
if(steps>1)assert(['127.0.0.1','localhost'].includes(new URL(url).hostname));
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--enable-precise-memory-info']});
 const wide={width:844,height:390},portrait={width:390,height:844};
 const p=await browser.newPage({viewport:wide,isMobile:true,hasTouch:true,deviceScaleFactor:1.35});
 const shot=async key=>{await p.waitForTimeout(250);await p.screenshot({path:dir+'/'+key+'.jpg',quality:94})};
 try{
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))});
  p.setDefaultTimeout(27000);
  if(steps>1)await p.route('**/game.js',async req=>{
    const file=await req.fetch();
    const body=(await file.text()).replace('move(dt);updateCamera(dt)',`
      if(extra?.following&&!data.tab&&!data.photo&&!(pos.x>9650&&pos.x<9715)){
        for(let i=1;i<${steps};i++)move(.08)
      }
      move(dt);updateCamera(dt)`);
    await req.fulfill({response:file,body:body+`
      window.survey=()=>[pos.x,pos.z,extra.scene.children.filter(g=>g.name==='동대문디자인플라자').length];
    `})
  });
  const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
  const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
  const data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
  await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(5).tap();
  await p.locator('.course').filter({hasText:'성수'}).tap();await p.waitForSelector('#trail');
  await tap('#climateBtn');await name('22시');await name('이 풍경으로 걷기');
  await tap('#runBtn');await tap('#trail');
  const start=Date.now();
  await p.evaluate(()=>{
    const times=[],memory=[];
    let prev=0,last=0;
    function record(t){
      if(prev)times.push(t-prev);prev=t;
      if(t>=last){last=t+10000;memory.push(Math.round(performance.memory.usedJSHeapSize/1048576))}
      if(!window.endSurvey)requestAnimationFrame(record)
    }
    requestAnimationFrame(record);
    window.measure=()=>{
      window.endSurvey=true;
      const n=times.length,fps=n*1000/times.reduce((a,b)=>a+b,0);
      times.sort((a,b)=>a-b);
      return [fps.toFixed(1),Math.round(times[Math.floor(n*.95)]),times.filter(t=>t>=100).length,n,memory]
    }
  });
  if(steps>1){
    await p.waitForFunction(()=>window.survey()[0]>9500,null,{timeout:110000});
    assert.equal((await p.evaluate(()=>window.survey()))[2],1)
  }else{
    await p.waitForTimeout(24500);await shot('lamps');
    await p.waitForTimeout(64000);await shot('shops')
  }
  await p.waitForSelector('#nearby.bridgeView',{timeout:260000});
  await tap('#nearby.bridgeView');
  const seconds=(Date.now()-start)/1000;
  console.log('approach',steps,seconds,'s',JSON.stringify(await p.evaluate(()=>window.measure())));
  await p.waitForTimeout(510);assert(!await p.locator('#toast').isVisible());await shot('night');
  if(steps>1)assert.equal((await p.evaluate(()=>window.survey()))[2],1);
  await p.setViewportSize(portrait);await shot('portrait');
  await p.setViewportSize(wide);await p.waitForTimeout(465);
  await tap('#shutter');await p.waitForSelector('#shot');await shot('preview');
  assert.match(await p.locator('#modalTitle').innerText(),/동대문 DDP/);
  await name('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto');
  await tap('#openMap');await shot('map');await tap('#exit');
  const book=await data();
  assert.deepEqual(book.landmarkPhotos,['동대문 DDP']);assert.deepEqual(book.riverPhotos,[]);
  assert.deepEqual(book.realCourses,[]);assert(book.realLast.id);
  await p.reload();await ready();
  await p.getByText(/마지막 위치에서 이어 걷기.*성수/).tap();await p.waitForSelector('#trail');
  await p.waitForTimeout(800);await shot('resume');
  assert.equal(await p.locator('#nearby.bridgeView').count(),0);
  await tap('#openMenu');await name('산책 수첩');
  const seal=p.getByText('동대문 DDP ✓',{exact:true});await seal.scrollIntoViewIfNeeded();await shot('journal');
  await name('여행 앨범');await p.waitForSelector('.albumGrid button');await shot('album');
  assert.match(await p.locator('.albumGrid').innerText(),/동대문 DDP/);
  await tap('#exit');await tap('#trail');
  if(steps>1){
    await p.waitForFunction(()=>window.survey()[0]>10160,null,{timeout:55000});
    assert.equal((await p.evaluate(()=>window.survey()))[2],0)
  }else await p.waitForTimeout(3000);
  await tap('#trail');await shot('continue');
  assert.deepEqual(errors,[]);console.log('PASS ·',url,'DDP photo, saved route, journal, album and resume')
 }catch(e){await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
