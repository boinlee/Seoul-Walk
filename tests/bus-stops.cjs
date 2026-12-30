/* Keyboard approach, four journeys via the two directional lookout stops.
   Jumps use the in-game skip button and do not count as continuous walks. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/bus-stops',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(19000);
 const shot=async n=>{await p.waitForTimeout(385);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const click=t=>p.getByRole('button',{name:t,exact:true}).click();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const waitStop=()=>p.getByRole('button',{name:'버스 타기',exact:true}).waitFor({timeout:6200});
 const key=s=>p.keyboard.press(s);
 try{
   await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   for(const [start,title,from,to,side,h] of [
     [8,'자양동 노을버스','자양동','전망쉼터','south',18],[9,'잠실대교 전망쉼터','전망쉼터','잠실역','west',20],
     [9,'잠실역 노을버스','잠실역','전망쉼터','north',20],[9,'전망쉼터 동편','전망쉼터','자양동','east',18]
   ]){
     if(!await p.locator('.starts').isVisible())await key('m');
     await p.locator('.starts button').nth(start).click();await click(title);await p.waitForSelector('#overlay',{state:'hidden'});
     await p.click('#climateBtn');await click(h+'시');await click('이 풍경으로 걷기');
     await shot(side+'-start');await p.keyboard.down('w');await waitStop();await p.keyboard.up('w');await shot(side+'-stop');
     await key('m');await p.waitForSelector('.starts');await shot(side+'-map');
     const label=await p.locator('#content canvas').first().getAttribute('aria-label');
     assert(label.includes('노을버스'),label);
     await click('계속 걷기');await key('e');await p.waitForSelector('.localBus');await shot(side+'-select');
     assert((await p.locator('.localBus').innerText()).includes(from+' 출발'));
     await click(to+'까지 타기');await p.waitForSelector('.busPane');
     await shot(side+'-front');await key('v');await shot(side+'-side');await key('Escape');
     await p.waitForSelector('.busPane',{state:'detached'});await shot(side+'-arrival');
     if(to==='전망쉼터'){
       await waitStop();await key('e');await p.waitForSelector('.localBus');
       assert((await p.locator('.localBus strong').innerText()).includes('전망쉼터 출발'));await click('계속 걷기')
     }
     const saved=await diary();
     assert(saved.collection.includes('노을버스 '+from+' → '+to+' 승차권'));
     assert.deepEqual(saved.realCourses,[]);
     console.log(side,from,to,saved.realLast)
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,'keyboard, map, four stops and alighting, skip, onward boarding')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
