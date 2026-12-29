/* With no FAST_STEPS setting the public game and time step are untouched. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-yulgok';
const steps=Number(process.env.FAST_STEPS||1);
if(steps>1)assert(['localhost','127.0.0.1'].includes(new URL(url).hostname));
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage','--enable-precise-memory-info']});
 try{
  const wide={width:844,height:390},portrait={width:390,height:844};
  const p=await browser.newPage({viewport:wide,isMobile:true,hasTouch:true,deviceScaleFactor:1.35});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(24000);
  const tap=s=>p.locator(s).tap(),text=s=>p.getByRole('button',{name:s,exact:true}).tap();
  const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
  const shot=name=>p.screenshot({path:dir+'/'+name+'.jpg',quality:95});
  if(steps>1)await p.route('**/game.js',async r=>{
    const res=await r.fetch();
    const body=(await res.text()).replace('move(dt);updateCamera(dt)',`
      if(extra?.following&&!data.tab&&!data.photo&&pos.z<1492)
        for(let i=1;i<${steps}&&pos.z<1492;i++)move(.08);
      move(dt);updateCamera(dt)`);
    await r.fulfill({response:res,body})
  });
  await p.goto(url+'?map=seoul');await ready();await p.locator('.starts button').nth(0).tap();
  await p.locator('.course').filter({hasText:'익선동'}).tap();await p.waitForSelector('#trail');
  await tap('#climateBtn');await text('18시');await text('이 풍경으로 걷기');
  await tap('#runBtn');await tap('#trail');
  if(steps===1){
    await p.evaluate(()=>{
      const gaps=[],heap=[];
      let last=0,next=0;
      function frame(t){
        if(last)gaps.push(t-last);
        last=t;
        if(t>next){next=t+10000;heap.push(Math.round(performance.memory.usedJSHeapSize/1048576))}
        if(!window.finished)requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame);
      window.finish=()=>{
        window.finished=true;
        const fps=gaps.length*1000/gaps.reduce((a,b)=>a+b,0);
        gaps.sort((a,b)=>a-b);
        return {fps:fps.toFixed(1),p95:Math.round(gaps[Math.floor(gaps.length*.95)]),
          slow:gaps.filter(n=>n>=100).length,frames:gaps.length,heap}
      }
    });
    await p.waitForTimeout(8450);await shot('corner');
    await p.waitForTimeout(17900);await shot('shops');
    await p.waitForTimeout(17800);await shot('street')
  }
  await p.waitForSelector('#nearby.bridgeView',{timeout:190000});
  await text('병풍 사진 찍기');await p.waitForSelector('#shutter');
  if(steps===1)console.log('real-time walk',await p.evaluate(()=>window.finish()));
  await p.waitForTimeout(500);await shot('camera');
  await p.setViewportSize(portrait);await p.waitForTimeout(400);await shot('portrait');
  await p.setViewportSize(wide);await p.waitForTimeout(340);await tap('#shutter');await p.waitForSelector('#shot');
  assert.match(await p.locator('#overlay').innerText(),/율곡 골목 전시 · 해와 달, 다섯 봉우리/);
  await shot('preview');await text('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto');
  await tap('#openMap');await p.waitForSelector('canvas[aria-label*="율곡 골목 전시 사진 지점"]');
  await shot('map');await p.reload();await ready();
  await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#trail');
  assert.match(await p.locator('#routeName').innerText(),/익선동/);
  await p.waitForTimeout(520);assert.equal(await p.locator('#nearby.bridgeView').count(),0);
  await tap('#openMenu');await text('산책 수첩');
  await p.getByText('율곡 골목 전시 ✓',{exact:true}).scrollIntoViewIfNeeded();await shot('journal');await text('여행 앨범');
  await p.waitForSelector('.albumGrid button');await shot('album');
  assert.match(await p.locator('.albumGrid').innerText(),/율곡 골목 전시 · 해와 달, 다섯 봉우리/);
  assert.deepEqual(errors,[]);console.log('PASS ·',url,'Bukchon to Yulgok, photo and course restored')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
