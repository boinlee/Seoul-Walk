/* Real atlas clicks and touch photos in fresh browser storage. No location overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/haengdang-walk';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const pc=!!process.env.PC,wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:pc?{width:1440,height:844}:tall,hasTouch:!pc,isMobile:!pc,deviceScaleFactor:pc?1:1.6});
 p.setDefaultTimeout(17000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const shot=async n=>{await p.waitForTimeout(470);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const hit=pc?'click':'tap',tap=s=>p.locator(s)[hit](),name=t=>p.getByRole('button',{name:t,exact:true})[hit]();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const back=!!process.env.REVERSE,river=!!process.env.REEDS;
 const origin=river?'행당동':'왕십리역 8번 출구',target=river?'살곶이다리':'행당동';
 const start=back?target:origin,end=back?origin:target;
 const destinations={
   '살곶이다리':[13009.3,4157.8,'성동교 북단','reedwalkback'],
   '행당동':[12608.4,3541.1,'성동교','campuswalk'],
   '왕십리역 8번 출구':[11997.8,3223.4,'왕십리 시계탑','wangwalkback']
 };
 const choose=async (label,here=end)=>{
   const a=(await diary()).realLast;
   await tap('#openMap');const link=p.locator('.continuations button').filter({hasText:label+' 방면'});
   await link.waitFor();
   assert((await p.locator('#content small').first().textContent()).includes('내 위치  ·  '+here));
   await shot(label);await link[hit]();await p.waitForSelector('#trail');
   const b=(await diary()).realLast;
   assert(Math.hypot(b.x-a.x,b.z-a.z)<.07)
 };
 try{
   await p.goto(url+(back||river?'?map=seoul':'?street=foxeightback'));await ready();
   if(back||river){
     await p.locator('.starts button').nth(5)[hit]();
     await name(river?start+' → 살곶이길 → '+end:'행당동 → 종이별 작업실 → 왕십리역 8번 출구')
   }
   await p.waitForSelector('#trail',{timeout:70000});await tap('#climateBtn');await name((process.env.HOUR||18)+'시');
   if(process.env.RAIN)await name('비');
   await name('이 풍경으로 걷기');await tap('#runBtn');
   if(!back&&!river){
     await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:26000});await choose('행당동',start)
   }
   const id=(river?'campusbank':'haengwalk')+(back?'back':'');
   await tap('#openMap');if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
   const options=await p.locator('.wayStops option').evaluateAll(list=>list.slice(1).map(o=>o.value));
   const shops=river?['행당동 필름 골목','행당 색연필길','살곶이 종이학 정원','살곶이다리']:['행당 별빛 재봉소','종이별 작업실','마조로 종이극장','행당동 필름 골목'];
   const summary=await p.locator('#content small').first().textContent();
   assert(summary.includes(start+'   →   '+end),summary);
   assert.deepEqual(options,back?shops.reverse():shops);await shot('course');await name('계속 걷기');
   assert.equal((await diary()).realLast.id,id);
   await p.evaluate(()=>{
     let last=0;window.framesTaken=[];
     function tick(t){if(last)window.framesTaken.push(t-last);last=t;requestAnimationFrame(tick)}
     requestAnimationFrame(tick)
   });
   const cdp=await p.context().newCDPSession(p);
   await tap('#trail');
   for(const m of [1130,1050,970,910,875,824,757,699,652,615,535,475,419,352,287,223,165,103,64,27].filter(m=>!river||m<897)){
     await p.waitForFunction(m=>{
       const s=document.querySelector('#routeName').textContent.match(/([.\d]+) (k?m)$/);
       return s&&Number(s[1])*(s[2]==='km'?1000:1)<=m
     },m,{timeout:31000});
     const t=await p.evaluate(()=>window.framesTaken.splice(0));
     const mean=t.reduce((a,b)=>a+b,0)/t.length;
     console.log(m,'FPS',Math.round(1000/mean),'p95',Math.round(t.sort((a,b)=>a-b)[Math.floor(t.length*.95)]),'heap MiB',Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576));
     await shot('at-'+m);if(m===757&&!pc)await p.setViewportSize(wide)
   }
   await p.waitForSelector('#trail',{state:'hidden',timeout:12000});
   const before=(await diary()).realLast;await shot('finish');
   assert.equal(before.id,undefined);
   const [x,z,label,next]=destinations[end];
   assert(Math.hypot(x-before.x,z-before.z)<.07);
   assert.equal((await diary()).collection.filter(t=>t.includes(river?'대학가에서 물새길까지 산책 도장':'행당 공방길 산책 도장')).length,1);
   await choose(label);await tap('#openMap');
   assert.equal((await diary()).realLast.id,next);await name('계속 걷기');
   assert.deepEqual(errors,[]);console.log('PASS',url,id,'four choices, walked and joined')
 }catch(e){await shot('error').catch(()=>{});console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
