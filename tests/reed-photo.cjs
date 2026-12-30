// Walk both sections with the normal guide, stopping for two different
// pictures. Neither the clock nor the route is driven from game internals.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/reed-photo',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},back=!!process.env.REVERSE;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(21000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(510);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:90000});
 const route='reedwalk'+(back?'back':'');
 const {birdStamp,paperBird,riverViews,reedWalk,wishes}=await import('../site/dist/districts/jungnang.js');
 try{
   if(process.env.DIRECT){
     await p.goto(url+'?street=reedgarden');await ready()
   }else{
     await p.goto(url+'?map=seoul');await ready();
     await p.locator('.starts button').nth(8).tap();
     await name(back?'살곶이다리 → 성동교 북단':'성동교 북단 → 살곶이다리')
   }
   await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR||18)+'시');
   if(process.env.SNOW)await name('눈');
   await name('이 풍경으로 걷기');
   const sights=process.env.DIRECT?[paperBird]:back?[riverViews[0],paperBird]:[paperBird,riverViews[0]];
   for(const [j,site] of sights.entries()){
     if(!process.env.DIRECT){
       await tap('#openMap');
       if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
       await p.selectOption('.wayStops',site.name);await shot('plan-'+j);
       await name('계속 걷기');
       if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
       await tap('#trail');
       await p.waitForFunction(n=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(n),site.name,{timeout:51000})
     }
     await p.waitForTimeout(810);await shot(site.key+'-walk');
     const before=(await diary()).realLast;
     await name(site.button);
     const choice=Number(process.env.WISH??(back?2:1));
     if(site===paperBird){
       await shot('wishes');await name(wishes[choice][0])
     }
     await shot(site.key+'-wide');
     await p.setViewportSize(tall);await shot(site.key+'-tall');await tap('#shutter');await p.waitForSelector('#shot');
     const caption=await p.locator('#modalTitle').innerText();
     if(site===paperBird)assert(caption.includes(wishes[choice][0]));
     assert(caption.includes(site.name));await shot(site.key+'-album');
     await name('앨범에 담기');await tap('#exitPhoto');
     await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
     await p.waitForSelector('#osmCredit');await shot('return-'+j);
     if(site===paperBird){
       for(const width of [320,360,390,430,844]){
         await p.setViewportSize({width,height:width===844?390:844});
         const info=await p.evaluate(()=>{
           const name=document.querySelector('#district'),right=document.querySelector('#where').getBoundingClientRect().right;
           return [name.textContent,name.clientWidth,name.scrollWidth,document.querySelector('nav').getBoundingClientRect().left-right]
         });
         console.log(width,...info);
         assert(info[0].includes('종이학 정원')&&info[1]>=info[2]&&info[3]>0);
         if(width===320)await shot('narrow')
       }
     }
     const d=await diary();assert(d.landmarkPhotos.includes(site.name));assert(d.collection.some(t=>t.startsWith(site.name+' · ')));
     assert(Math.hypot(d.realLast.x-before.x,d.realLast.z-before.z)<.1);
     if(site===paperBird)assert.equal(d.paperWish,choice);
     if(!process.env.DIRECT)assert.equal(d.realLast.id,route);
     assert.equal(d.collection.filter(t=>t===birdStamp).length,j);
     await p.setViewportSize(wide);
     console.log('restored',site.name,before.x,before.z)
   }
   if(!process.env.DIRECT){
     if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
     await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:49000});await shot('finish');
     await tap('#openMap');const link=p.locator('.continuations button').filter({hasText:back?'성수 방면':'행당동 방면'});
     await link.waitFor();await shot('join');await link.tap();
     const s=await diary(),w=reedWalk(back);assert.equal(s.realLast.id,back?'airmail':'campusbankback');
     assert(s.collection.includes(w.grove.labels[0]+' → '+w.title+' · 살곶이 물새길 산책 도장'))
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,process.env.DIRECT?'garden':route,'photos, stamps and restoration')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
