/* Unmodified game on Chromium, using phone touch events. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/sf-profile',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(14000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 const shot=async n=>{await p.waitForTimeout(375);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const time=async h=>{
  await tap('#climateBtn');await name(h+'시');await name('이 풍경으로 걷기');await p.waitForTimeout(650)
 };
 const cdp=await p.context().newCDPSession(p);
 try{
   const wonhyo=!!process.env.WONHYO,station=!!process.env.STATION,word=!!process.env.WORD,campus=!!process.env.CAMPUS,stitch=!!process.env.STITCH,river=!!process.env.RIVER,inlet=!!process.env.INLET,bridge=!!process.env.SOGANG;
   await p.goto(url+'?street='+(wonhyo?'wonhyowalk':station?'stationwalk':word?'wordwalkback':campus?'campuswalk':stitch?'ribbonwalkback':bridge?'wingwalk':inlet?'ttukwalkback':river?'grovebankback':'forestback'));await ready();await p.waitForSelector('#trail');await time(20);
   const profile=[];
   await tap('#runBtn');await tap('#trail');
   await p.evaluate(()=>{
     window.gaps=[];let last=performance.now();
     function frame(t){
       if(t>last)window.gaps.push(t-last);
       last=t;if(!document.querySelector('#trail').hidden)requestAnimationFrame(frame)
     }
     requestAnimationFrame(frame)
   });
   const start=Date.now();
   const marks=wonhyo?[1205,1160,1110,1050,1006,970,905,833,770,705,655,601,533,470,414,370,323,291,207,131,65,26]:station?[214,205,190,172,151,132,118,103,87,71,61,51,40,28,15]:word?[718,704,684,645,591,553,527,494,457,398,365,321,275,242,207,186,166,146,102,55,18]:campus?[530,510,480,453,432,405,363,330,297,265,233,192,142,91,52,20]:stitch?[800,756,695,637,585,526,488,442,395,349,320,295,257,206,151,129,105,77,28]:bridge?[1505,1415,1302,1256,1177,1075,965,877,756,713,685,668,598,513,398,264,166,89,26]:inlet?[2110,2010,1840,1710,1580,1510,1420,1320,1230,1110,960,879,844,809,753,590,475,302,148,58]:river?[1202,1154,1122,1058,971,867,781,670,579,535,420,356,240,139,56]:[1480,1390,1319,1296,1264,1236,1206,1178,1137,1030,926,805,690,532,393,262,111,38];
   for(const m of marks){
     await p.waitForFunction(m=>{
       const s=document.querySelector('#routeName').textContent.match(/([.\d]+) (k?m)$/);
       return s&&Number(s[1])*(s[2]==='km'?1000:1)<=m
     },m,{timeout:42000});
     const ms=await p.evaluate(()=>window.gaps.splice(0)),count=ms.length;
     const mean=ms.reduce((a,b)=>a+b,0)/count;
     const row={m,fps:Math.round(1000/mean),p95:Math.round(ms.sort((a,b)=>a-b)[Math.floor(count*.95)]),heapMiB:Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576)};
     profile.push(row);console.log(row);
     await shot('night-'+m);
     if(m===1296){
       await name('수련등 색 고르기');await name('라일락빛');await shot('from-trail');
       await tap('#exitPhoto');await tap('#trail')
     }
     if(m===(wonhyo?905:station?132:word?527:campus?363:stitch?488:bridge?1075:inlet?1510:river?781:1178))await p.setViewportSize(wide);
   }
   await p.waitForSelector('#trail',{state:'hidden',timeout:20000});await shot('finish');
   const saved=await diary();assert.equal(saved.realLast.id,undefined);
   assert(saved.collection.includes(wonhyo?'원효대교 북단 → 원효대교 남단 · 원효대교 물고기길 산책 도장':station?'성수 공방길 → 성수역 · 성수역 모형기차길 산책 도장':word?'청계광장 → 광화문 · 해치의 낱말길 산책 도장':campus?'행당동 → 성동교 · 행당 대학가 산책 도장':stitch?'신당 → 동대문 DDP · 퇴계로 수예길 산책 도장':bridge?'서강대교 북단 → 서강 나루 대여소 · 서강대교 산책길 산책 도장':inlet?'건대입구역 → 뚝섬 나루 대여소 · 뚝섬 나루길 산책 도장':river?'성수 강변 대여소 → 서울숲호수 · 서울숲 한강길 산책 도장':'서울숲호수 → 뚝섬역 · 서울숲 산책 도장'));
   assert.deepEqual(errors,[]);console.log('PASS',url,(Date.now()-start)/1000,'s, Chromium emulated phone, stock game timing');
   fs.writeFileSync(dir+'/profile.json',JSON.stringify(profile))
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
