// Use the same shop, nearby map, photo and album controls as a walker.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/pondstalls',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844},pc=!!process.env.PC;
 const p=await browser.newPage(pc?{viewport:{width:1200,height:730}}:{viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(12000);
 const hit=l=>pc?l.click():l.tap(),tap=s=>hit(p.locator(s)),press=name=>hit(p.getByRole('button',{name,exact:true}));
 const shot=async name=>{await p.waitForTimeout(430);await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 try{
   const {pondGifts}=await import('../site/dist/districts/pondgifts.js');
   await p.goto(url+'?map=seoul');await ready();await hit(p.locator('.starts button').nth(8));await press('건대입구 금붕어 그림방');
   await p.waitForSelector('#osmCredit',{state:'visible'});await p.getByRole('button',{name:'금붕어 색칠하기'}).waitFor();
   await tap('#climateBtn');await press('18시');await press('이 풍경으로 걷기');
   const shops=Object.entries(pondGifts);
   await tap('#runBtn');
   for(const [i,[title,[topic,name,intro,...gifts]]] of shops.entries()){
     if(!pc)await p.setViewportSize(i%2?tall:wide);
     await tap('#openMap');const opt=p.locator('.pinList option').filter({hasText:title}).first();
     await p.selectOption('.pinList',await opt.getAttribute('value'));await shot(i+'-plan');
     await tap('.followPin');await p.waitForSelector('#trail',{state:'hidden',timeout:30000});
     const q=(await read()).realLast;console.log('Arrival',title,q.x,q.z);
     await shot(i+'-shop');await press(topic+' 구경하기');
     assert.equal(await p.locator('#modalTitle').innerText(),name+'\n'+title);
     assert((await p.locator('#content').innerText()).includes(intro));
     const [gift]=gifts[pc?1:0];await press(gift);await shot(i+'-gift');
     if(i===4){
       await press('같이 사진 찍기');await p.waitForSelector('#shutter');await shot('portrait');
       await tap('#shutter');await p.waitForSelector('#shot');await press('앨범에 담기');await tap('#exitPhoto')
     }else await press('산책 계속하기');
     const d=await read();assert(d.collection.includes(gift));assert.deepEqual(d.realCourses,[])
   }
   assert.deepEqual(errors,[]);
   console.log('PASS',url,pc?'PC':'touch','eight local routes, shopkeepers, gifts, souvenir photo')
 }catch(e){await shot('error');console.log(errors,(await read())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
