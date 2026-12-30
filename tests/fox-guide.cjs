/* Real atlas clicks and touch photos in fresh browser storage. No location overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/fox-guide';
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
 const title='왕십리 별빛정원',button='별여우와 사진 찍기';
 const back=!!process.env.REVERSE,detour=!!process.env.DETOUR,picker=!!process.env.PICKER;
 const id=(detour||picker?'wangwalk':back?'foxeight':'foxwalk')+((detour||picker)&&back?'back':'');
 async function crossing(n){
   await p.waitForFunction(i=>document.querySelector('#turnHint').textContent.includes('횡단보도 '+i+'/3'),n,{timeout:24500});
   await shot('cross-'+n)
 }
 const resume=async()=>{
   const a=(await diary()).realLast;
   await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/)[hit]();
   await p.waitForSelector('#trail');const b=(await diary()).realLast;
   assert.equal(b.id,a.id);assert.equal(b.step,a.step);assert(Math.hypot(b.x-a.x,b.z-a.z)<.09);
   await shot('resumed')
 };
 try{
   await p.goto(url+'?street='+id);await ready();await p.waitForSelector('#trail');
   await tap('#climateBtn');await name((process.env.HOUR||20)+'시');
   if(process.env.RAIN)await name('비');await name('이 풍경으로 걷기');
   if(picker){
     await tap('#runBtn');
     for(const place of [title,'걷던 코스']){
       await tap('#openMap');
       const pin=p.locator('.pinList option').filter({hasText:place}).first();
       await p.selectOption('.pinList',await pin.getAttribute('value'));
       const metres=parseInt((await p.locator('.nearPanel strong').textContent()).match(/(\d+) m/)[1]);
       assert(metres>=(place===title?(back?74:78):(back?64:67)),place+' '+metres);
       await shot(place===title?'pin':'return-pin');await tap('.followPin');
       await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.nearby?.title===t,place);
       await p.waitForFunction(()=>!JSON.parse(localStorage.getItem('wander.v2')).realLast.nearby,null,{timeout:28000});
       if(place===title){
         await p.getByRole('button',{name:button,exact:true}).waitFor();await shot('garden')
       }
     }
     await shot('back');assert.equal((await diary()).realLast.id,id);
     assert.deepEqual(errors,[]);console.log('PASS',url,id,'nearby map via marked crossings, out and back');return
   }
   if(detour){
     await tap('#openMap');
     if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
     await p.selectOption('.wayStops',title);await shot('plan');await name('계속 걷기');
     await tap('#runBtn');await tap('#trail');
     await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(t),title,{timeout:35000});
     await shot('detour');await resume()
   }else{
     await tap('#trail');await crossing(1);await crossing(2);await tap('#trail');await resume();
     await tap('#trail');await crossing(3);await p.waitForSelector('#trail',{state:'hidden'});
     await shot('arrival')
   }
   const d=await diary(),n=d.realLast;
   assert(Math.hypot(n.x-12007.7,n.z-3186.6)<1.25);assert.equal(n.id,detour?id:undefined);
   assert.equal(d.collection.filter(s=>s.includes('별여우 산책 도장')).length,detour?0:1);
   await name(button);await tap('.foxAction');await p.waitForTimeout(515);await shot('star');await tap('#exitPhoto');
   if(detour){
     await tap('#trail');
     await p.waitForFunction(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast.nearby?.returning===true);
     await shot('rejoin')
   }else{
     await tap('#openMap');await shot('links');
     await p.locator('.continuations button').filter({hasText:back?'왕십리 시계탑 방면':'왕십리역 8번 출구 방면'})[hit]();
     await tap('#trail');await crossing(1);await crossing(2);await crossing(3)
   }
   await p.waitForSelector('#trail',{state:'hidden',timeout:44000});await shot('finish');
   const end=await diary(),q=end.realLast;
   assert(Math.hypot(q.x-(back?11943:11997.8),q.z-(back?3158.6:3223.4))<.4);
   assert.equal(end.collection.filter(s=>s.includes(detour?'왕십리 건널목':'별여우 산책 도장')).length,detour?1:2);
   assert.equal(end.foxStars,1);assert.deepEqual(errors,[]);
   console.log('PASS',url,id,'reload, star,',detour?'return to original course':'continue to opposite end')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
