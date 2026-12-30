// Six counters, ink changes, a real reload and an exported player postcard.
// Use only the game controls, including the short paths between the stalls.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/redfair',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const {fair,fairPrize}=await import('../site/dist/districts/redfair.js');
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844},walk=!!process.env.WALK,pc=!!process.env.PC;
 const p=await browser.newPage(pc?{viewport:{width:1220,height:720}}:{viewport:wide,isMobile:true,hasTouch:true,deviceScaleFactor:1.64});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(16000);
 const hit=l=>pc?l.click():l.tap(),tap=s=>hit(p.locator(s)),press=name=>hit(p.getByRole('button',{name,exact:true}));
 const shot=async name=>{await p.waitForTimeout(430);await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 try{
   await p.goto(url+'?street='+(walk?'wausan':'redfair'));await ready();await p.waitForSelector('#osmCredit',{state:'visible'});
   if(process.env.NIGHT){await tap('#climateBtn');await press('22시');await press('비');await press('이 풍경으로 걷기')}
   if(walk){
     await tap('#openMap');await press('코스 전체');await p.selectOption('.wayStops',fair[0].pin.title);
     await shot('map');await press('계속 걷기');await tap('#runBtn');await tap('#trail')
   }
   for(const [i,f] of fair.entries()){
     if(walk){
       await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(t),f.pin.title,{timeout:i?20000:69000})
     }else await p.waitForSelector('#trail',{state:'hidden'});
     const label=f.name+' 도장';
     await p.getByRole('button',{name:label,exact:true}).waitFor();
     await shot('stall-'+i);
     const at=(await read()).realLast;
     console.log(i,at.x.toFixed(2),at.z.toFixed(2),at.id||'free');
     assert(Math.hypot(at.x-f.pin.x,at.z-f.pin.z)<1.1);
     if(walk){assert.equal(at.id,'wausan');assert.deepEqual(at.visitedStops,fair.slice(0,i+1).map(m=>m.pin.title))}
     await press(label);
     if(i===0){await shot('blank');await press('청록 도장')}
     await press(i%2?'청록 도장':'다홍 도장');await shot('marks-'+i);
     assert.equal((await read()).redMarks[i],1+i%2);
     if(i===1){
       if(!pc)await p.setViewportSize(tall);await shot('vertical');
       await press(f.who+'와 사진 찍기');await p.waitForSelector('#shutter');await shot('photo');
       await tap('#shutter');await p.waitForSelector('#shot');await press('앨범에 담기');await tap('#exitPhoto');
       if(!pc)await p.setViewportSize(wide);await press(label)
     }
     if(i===2){
       await tap('#exit');await p.goto(url+'?map=seoul');await ready();await hit(p.getByText(/마지막 위치에서 이어 걷기/));
       await p.waitForSelector('#osmCredit',{state:'visible'});await press(label);
       assert.deepEqual((await read()).redMarks,[1,2,1,0,0,0]);await shot('restored')
     }
     if(i<5)await press(fair[i+1].name+'까지 걷기')
   }
   if(!pc)await p.setViewportSize(tall);await shot('complete');
   const dl=p.waitForEvent('download');await hit(p.getByRole('link',{name:'그림엽서 저장',exact:true}));
   await (await dl).saveAs(dir+'/card.png');assert(fs.statSync(dir+'/card.png').size>20000);
   await press('청록 도장');const book=await read();assert.deepEqual(book.redMarks,[1,2,1,2,1,2]);
   assert.equal(book.collection.filter(t=>t===fairPrize).length,1);
   await tap('#exit');await tap('#openMenu');await press('산책 수첩');await hit(p.getByRole('button',{name:/레드로드 여섯 가게.*6\/6/}));
   await shot('journal');await tap('#exit');
   if(walk){
     await tap('#trail');await p.waitForTimeout(5700);await tap('#trail');await tap('#openMap');
     const last=(await read()).realLast;assert.equal(last.id,'wausan');assert(last.x>2414);await shot('continuation')
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,walk?'course':'free','all six counters, stamp colors, portrait, restore, PNG, journal')
 }catch(e){await shot('error');console.log(errors, (await read())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
