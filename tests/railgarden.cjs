// Select the two real-map counters, walk out and back through the park via
// the nearby map and take souvenir photos. Use the ordinary game controls.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/railgarden',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844},pc=!!process.env.PC;
 const p=await browser.newPage(pc?{viewport:{width:1200,height:730}}:{viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.64});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(13000);
 const hit=l=>pc?l.click():l.tap(),tap=s=>hit(p.locator(s)),press=name=>hit(p.getByRole('button',{name,exact:true}));
 const shot=async name=>{await p.waitForTimeout(550);await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 try{
   await p.goto(url+'?street=flowertrain');await ready();await p.waitForSelector('#osmCredit',{state:'visible'});
   if(process.env.NIGHT){await tap('#climateBtn');await press('20시');await press('눈');await press('이 풍경으로 걷기')}
   const arrive=async(name,file)=>{
     await tap('#openMap');const opt=p.locator('.pinList option').filter({hasText:name}).first();
     await p.selectOption('.pinList',await opt.getAttribute('value'));await shot(file+'-path');
     await tap('.followPin');await p.waitForSelector('#trail',{state:'hidden',timeout:24000});
     await p.waitForSelector('#nearby.market');await shot(file+'-arrival');
     const q=(await read()).realLast;console.log(name,q.x,q.z);
     assert(!q.id&&!q.nearby)
   };
   for(const [i,[name,what,owner,gift]] of [['숲길 꽃기차','계절 꽃','다온','노란 프리지어'],['숲길 과일청','과일청','은수','유자차']].entries()){
     if(i)await arrive(name,'fruit');
     await p.waitForSelector('#nearby.market');await shot('stall-'+i);
     assert.match(await p.locator('#nearby').innerText(),new RegExp(what));
     await tap('#nearby');await shot('talk-'+i);await press(gift);
     await press('같이 사진 찍기');await p.waitForSelector('#shutter');await shot('wide-'+i);
     if(!pc){await p.setViewportSize(tall);await shot('tall-'+i)}
     await tap('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(owner+' · '+gift));
     await press('앨범에 담기');await tap('#exitPhoto');
     if(!pc)await p.setViewportSize(wide);
     assert((await read()).collection.includes(gift))
   }
   await arrive('숲길 꽃기차','train');
   assert.match(await p.locator('#nearby').innerText(),/계절 꽃/);
   const book=await read();assert.deepEqual(book.realCourses,[]);assert.deepEqual(errors,[]);
   await p.goto(url+'?map=seoul');await ready();await hit(p.getByText(/마지막 위치에서 이어 걷기/));
   await p.waitForSelector('#nearby.market');await tap('#openMenu');await press('여행 앨범');
   const photos=p.locator('.albumGrid button span');await photos.first().waitFor();
   assert.deepEqual((await photos.allTextContents()).sort(),['숲길 꽃기차 · 다온 · 노란 프리지어','숲길 과일청 · 은수 · 유자차'].sort());
   await shot('album');
   console.log('PASS',url,'flower train, fruit tea, two portraits, nearby map in both directions')
 }catch(e){await shot('error');console.log(errors,(await read())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
