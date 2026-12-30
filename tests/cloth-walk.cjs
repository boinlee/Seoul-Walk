// Public input, three crossings and a continuation. No save injection or clock changes.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-clothwalk';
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
 const cdp=await p.context().newCDPSession(p);
 async function forward(wait){
   if(pc)await p.keyboard.down('w');
   else{
     const r=await p.locator('#joystick').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-47,id:0}]})
   }
   try{await wait()}finally{
     if(pc)await p.keyboard.up('w');
     else await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   }
 }
 const hit=pc?'click':'tap',id=pc?'clothwalk':'clothwalkback';
 try{
   if(pc){await p.goto(url+'?street=clothwalk');await ready()}
   else{
     await p.goto(url+'?map=seoul');await ready();
     await p.locator('.starts button').nth(5)[hit]();await name('동대문 DDP → 새벽 재봉실 앞')
   }
   await p.waitForSelector('#trail');await tap('#climateBtn');await name(pc?'18시':'20시');
   if(!pc)await name('비');
   await name('이 풍경으로 걷기');await shot('start');
   const begin=(await saved()).realLast;
   assert.equal(begin.id,id);
   await forward(async()=>{await p.waitForTimeout(860);await shot('walk')});
   await tap('#runBtn');await tap('#trail');
   const pavement=async()=>{
     await p.waitForFunction(()=>document.querySelector('#where').innerText.includes('원단길'),null,{timeout:25500});
     await p.waitForTimeout(1840);await shot('cloth')
   };
   if(pc)await pavement();
   for(const n of [1,2,3]){
     await p.waitForFunction(i=>document.querySelector('#turnHint').textContent.includes('횡단보도 '+i+'/3'),n,{timeout:27000});
     console.log(id,await p.locator('#turnHint').innerText());
     if(n===2){
       await tap('#trail');await shot('cross-2');
       const prev=(await saved()).realLast;
       if(!pc)await p.setViewportSize(wide);
       await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/)[hit]();
       await p.waitForSelector('#trail');const now=(await saved()).realLast;
       assert.equal(now.step,prev.step);assert.equal(now.id,id);
       assert(Math.hypot(now.x-prev.x,now.z-prev.z)<.04);await shot('resume');
       await tap('#runBtn');await tap('#trail')
     }else await shot('cross-'+n)
   }
   if(!pc)await pavement();
   await p.waitForSelector('#trail',{state:'hidden',timeout:67000});await shot('end');
   const end=await saved();assert.deepEqual(end.realCourses,[]);
   assert(end.collection.some(s=>s.endsWith('동대문 원단길 산책 도장')));
   assert(Math.hypot(begin.x-end.realLast.x,begin.z-end.realLast.z)>315);
   await tap('#openMap');await p.waitForSelector('.continuations');await shot('next');
   await p.locator('.continuations button').filter({hasText:pc?'을지로':'동대문 DDP'})[hit]();
   await p.waitForSelector('#trail');
   assert.equal((await saved()).realLast.id,pc?'bangsanback':'clothwalk');
   assert.deepEqual(errors,[]);console.log('PASS',url,pc?'desktop W':'touch joystick',id,'crossings, reload, stamp, onward')
 }catch(e){await shot('error').catch(()=>{});console.error(errors.slice(0,3));throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
