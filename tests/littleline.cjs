// Map entry, touch controls and unmodified game timing. No coordinate overrides.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/seongsu-art',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
     await p.locator('.starts button').nth(8).tap();await name('성수 공방길 → 아차산로 → 성수역')
   }else{await p.goto(url+'?street='+id);await ready()}
   await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR|| (direct?18:20))+'시');if(snow)await name('눈');await name('이 풍경으로 걷기')
 };
 const stop='성수역 작은 기차',stamp=stop+' · 세 장의 승차권';
 try{
   await start('littleline');
   if(!direct){
     await tap('#runBtn');await tap('#openMap');
     if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
     await p.selectOption('.wayStops',stop);await shot('plan');await name('계속 걷기');
     await tap('#trail');await p.waitForFunction(s=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(s),stop,{timeout:65000})
   }
   await p.waitForTimeout(750);await shot('door');
   for(const [i,label] of ['서울숲행','한강행','잠실행'].entries()){
     const before=(await diary()).realLast;
     await name('모형 기차 출발시키기');await name(label);await shot('choice-'+i);
     await name('기차와 사진 찍기');await shot('wide-'+i);
     if(!i){await p.waitForTimeout(1100);await shot('moving')}
     await p.setViewportSize(tall);await shot('tall-'+i);
     if(i===2){await tap('#toggleHero');await shot('empty');await tap('#toggleHero')}
     await tap('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(stop+' · '+label));
     await shot('album-'+i);await name('앨범에 담기');await tap('#exitPhoto');await p.setViewportSize(wide);
     const d=await diary(),after=d.realLast;assert.equal(d.tinyRail,i);assert(d.collection.includes(stop+' · '+label));
     assert.equal(d.collection.includes(stamp),i===2);assert(Math.hypot(after.x-before.x,after.z-before.z)<.01);
     console.log('PASS',label,after.x,after.z)
   }
   if(!direct){
     await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:20000});
     await tap('#openMap');const link=p.locator('.continuations button').filter({hasText:'자양로 방면'});
     await link.waitFor();await shot('join');await link.tap();
     assert.equal((await diary()).realLast.id,'aquarium')
   }
   await p.reload();await ready();const saved=await diary();
   assert(saved.collection.includes(stamp)&&saved.landmarkPhotos.includes(stop));assert.equal(saved.tinyRail,2);
   assert.deepEqual(errors,[]);console.log('PASS',url,direct?'direct':'map walk, chosen stop and join','three tickets, gallery, stamp and reload')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
