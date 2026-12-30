// Use the published map, controls and camera. DIRECT selects the two street
// links. PARK walks from the west rack to the two picnic counters.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/sg-route',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},direct=!!process.env.DIRECT,park=!!process.env.PARK;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 const start=async id=>{
   await p.goto(url+'?street='+id);await ready();await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR|| (direct?18:20))+'시');await name('이 풍경으로 걷기')
 };
 const route=park?'sogangpark':'wingwalk';
 const goods=park?[
  ['lawn','강바람 소풍 바구니','소풍 바구니 구경하기',process.env.OTHER?'체크 돗자리':'한강 소풍 바구니'],
  ['night','여의도 한강 라면','한강 라면 구경하기',process.env.OTHER?'치즈 한강 라면':'달걀 한강 라면']
 ]:[
  ['sogangbird','서강대교 종이새','종이새 날리기',process.env.COLOR|| (direct?'파도 물빛':'라일락 구름')],
  ['riverice','강변 매점','얼음과자 고르기',direct?'강변 수박바':'나루 소다바']
 ];
 try{
  if(!direct){await start(route);await tap('#runBtn')}
  for(const [key,title,action,item] of goods){
   if(direct)await start(key);
   else{
    await tap('#openMap');
    if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
    await p.selectOption('.wayStops',title);await shot(key+'-plan');await name('계속 걷기');await tap('#trail');
    await p.waitForFunction(n=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(n),title,{timeout:165000});
    await p.waitForTimeout(800)
   }
   await shot(key+'-walk');const before=(await diary()).realLast;
   await name(action);await shot(key+'-choice');await name(item);
   const bird=key==='sogangbird';
   if(bird){
    await shot('takeoff');await p.waitForTimeout(1500);await shot('flight');
    await name('다시 날리기');await p.waitForTimeout(1650)
   }else await name('같이 사진 찍기');
   await shot(key+'-wide');await p.setViewportSize(tall);await shot(key+'-tall');
   await tap('#shutter');await p.waitForSelector('#shot');
   const caption=await p.locator('#modalTitle').innerText();
   assert(caption.includes(title)&&caption.includes(item),caption);await shot(key+'-album');
   await name('앨범에 담기');await tap('#exitPhoto');await p.setViewportSize(wide);await p.waitForTimeout(400);
   assert.equal(await btn('다시 날리기').count(),0);
   const v=(await diary()).realLast;
   assert(Math.hypot(before.x-v.x,before.z-v.z)<.1);
   if(!direct)assert.equal(v.id,route);console.log('PASS',key,item,v.x,v.z)
  }
  if(!direct){
   await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:115000});
   await shot('finish');await tap('#openMap');await p.locator('.continuations button').first().waitFor();await shot('join');
   assert((await diary()).collection.some(s=>s.includes(park?'서강 소풍길 산책 도장':'서강대교 산책길 산책 도장')))
  }
  await p.reload();await ready();const saved=await diary();
  for(const [key,title,,item] of goods){
   if(key==='sogangbird'){
    assert(saved.landmarkPhotos.includes(title));assert.equal(['살구 노을','파도 물빛','라일락 구름'][saved.flightInk],item)
   }else assert(saved.collection.includes(item))
  }
  assert.deepEqual(errors,[]);console.log('PASS',url,direct?'street links':route,'photo, restore and diary')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
