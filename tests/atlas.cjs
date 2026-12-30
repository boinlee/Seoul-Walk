// Rotate after scrolling a long neighbourhood list, without setting scroll offsets.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-atlas';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const pc=!!process.env.PC;
 const tall={width:360,height:760},wide={width:844,height:390},desktop={width:1280,height:720};
 const p=await browser.newPage(pc?{viewport:desktop}:{viewport:tall,hasTouch:true,isMobile:true,deviceScaleFactor:1.7});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.stack));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1800))});
 p.setDefaultTimeout(14000);
 const tap=s=>p.locator(s)[pc?'click':'tap'](),btn=name=>p.getByRole('button',{name,exact:true}),name=t=>btn(t)[pc?'click':'tap']();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const shot=async id=>{await p.waitForTimeout(370);await p.screenshot({path:dir+'/'+id+'.jpg',quality:95})};
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const hit=pc?'click':'tap';
 try{
   await p.goto(url+'?map=seoul');await ready();
   let choices=0;
   for(let i=0;i<10;i++){
     await p.locator('.starts button').nth(i)[hit]();
     const dest=await p.locator('.destination').boundingBox(),first=await p.locator('.streetChoice').first().boundingBox();
     assert(dest.y<first.y);
     const buttons=await p.locator('.streetChoice').count();assert(buttons>0);choices+=buttons
   }
   const byName=t=>p.getByRole('button',{name:t,exact:true});
   for(const [t,d] of [['잠실역 → 잠실대교 남단','857 m'],['석촌호수 → 잠실역','528 m'],['자양로 → 잠실대교 남단','2.17 km']]){
     assert.equal(await byName(t).locator('small').innerText(),d)
   }
   await shot('start');
   await byName('타워 전망길').scrollIntoViewIfNeeded();await shot('places');
   if(!pc)await p.setViewportSize(wide);
   await byName('타워 전망길').scrollIntoViewIfNeeded();await shot('scroll');
   const map=await p.locator('.atlasView canvas').boundingBox();
   assert(map.y>=0&&map.y+map.height<=(pc?desktop:wide).height);
   const pick=byName('잠실역 → 잠실대교 남단');
   await pick.scrollIntoViewIfNeeded();await shot('walks');await pick[hit]();
   await p.waitForSelector('#trail');assert.equal((await saved()).realLast.id,'songpawalk');
   await tap('#openMap');await name('코스 전체');await shot('course');
   assert.match(await p.locator('.atlasView canvas').getAttribute('aria-label'),/은행잎 서가.*857 m/);
   assert.deepEqual(errors,[]);console.log('PASS',url,pc?'desktop':'mobile',choices,'street choices, distances, sticky map, start')
 }catch(e){await shot('error').catch(()=>{});console.error(errors);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
