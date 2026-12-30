// Check short landscape screens, touch zoom and cleanup after changing the preview.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/glass-compact',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1.5});
 const cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable');
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,180))});p.setDefaultTimeout(20000);
 const btn=t=>p.getByRole('button',{name:t,exact:true}),tap=t=>btn(t).tap(),close=()=>p.locator('#exit').tap();
 const shot=async name=>{await p.waitForTimeout(330);await p.screenshot({path:dir+'/'+name+'.jpg',quality:93})};
 const stats=async n=>{await cdp.send('HeapProfiler.collectGarbage');const {metrics}=await cdp.send('Performance.getMetrics');const v=Object.fromEntries(metrics.map(x=>[x.name,x.value]));console.log(n,'visits · heap MiB',(v.JSHeapUsedSize/1048576).toFixed(2),'documents',v.Documents,'nodes',v.Nodes)};
 try{
   await p.goto(url+'?street=whistlecoat');await p.waitForSelector('#loader',{state:'hidden',timeout:82000});await p.waitForSelector('#osmCredit');
   await tap('기적소리 옷장 구경하기');await tap('파란 목도리 토끼');
   for(const [width,height] of [[320,568],[568,320],[375,667],[667,375],[360,800],[800,360],[768,1024],[1024,768]]){
    await p.setViewportSize({width,height});await shot('preview-'+width);
    const layout=await p.evaluate(()=>{
      const box=s=>document.querySelector(s).getBoundingClientRect(),r=box('.globeStage'),tools=box('.globeTools'),quit=box('#exit');
      const fits=r=>r.top>=-.5&&r.bottom<=innerHeight+.5&&r.left>=-.5&&r.right<=innerWidth+.5;
      const buttons=[...document.querySelectorAll('.globeTools button')].map(q=>q.getBoundingClientRect());
      return {stage:Math.round(Math.min(r.width,r.height)),panel:fits(tools)&&fits(quit),fit:buttons.every(b=>fits(b)&&b.width>=40&&b.height>=40),
      scroll:document.querySelector('.globeTools').scrollHeight-document.querySelector('.globeTools').clientHeight}
    });
    console.log(width,height,layout);assert(layout.panel&&layout.stage>=170&&layout.fit&&layout.scroll===0)
   }
   await p.setViewportSize({width:320,height:568});await tap('이 장식으로 정하기');await shot('made');
   await p.setViewportSize({width:568,height:320});await shot('made-small');
   await p.locator('#exit').tap();await p.locator('#openMenu').tap();await tap('내 스노볼');await tap('공방 목록');await shot('short-list');
   assert(await p.locator('.globeTools').evaluate(v=>v.scrollHeight===v.clientHeight));
   await tap('스노볼로 돌아가기');await tap('산책 계속하기');await tap('기적소리 옷장 구경하기');await tap('이 장식으로 정하기');
   await tap('같이 사진 찍기');await shot('small-photo');
   for(const [width,height] of [[568,320],[667,375],[844,390]]){
     await p.setViewportSize({width,height});await p.waitForTimeout(175);
     const slider=p.locator('#zoom'),bar=await slider.boundingBox(),shutter=await p.locator('#shutter').boundingBox();
     assert(bar.x>=width*.61&&bar.x+bar.width+12<shutter.x&&bar.width>=94);
     await slider.tap({position:{x:bar.width*.9,y:bar.height/2}});
     assert(Number(await slider.inputValue())>1.75);await shot('portrait-'+width)
   }
   await p.locator('#exitPhoto').tap();
   await p.setViewportSize({width:390,height:844});
   for(let i=1;i<=35;i++){
     await tap('기적소리 옷장 구경하기');await btn('파란 목도리 토끼').waitFor();
     assert.equal(await btn('파란 목도리 토끼').getAttribute('aria-pressed'),'true');
     await tap('빨간 목도리 눈사람');await p.waitForTimeout(66);await close();
     if(i===5||i===20||i===35)await stats(i)
   }
   await p.reload();await p.waitForSelector('#osmCredit',{timeout:60000});await p.locator('#openMenu').tap();await tap('내 스노볼');await tap('공방 목록');await shot('restored');
   assert(await p.locator('.globeList').innerText().then(t=>t.includes('파란 목도리 토끼')));assert.deepEqual(errors,[]);console.log('PASS',url,'small phone, tablet and 35 cancellations')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
