// Public controls only. Cross, reverse in place, reload on a refuge, finish.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-plaza';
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
 const hit=pc?'click':'tap';
 const cue=n=>p.waitForFunction(i=>document.querySelector('#turnHint')?.textContent.includes('횡단보도 '+i+'/4'),n,{timeout:16500});
 const check=async n=>{
   await cue(n);
   console.log('crossing',await p.locator('#turnHint').textContent(),await p.locator('#routeName').textContent());
 };
 try{
   await p.goto(url+'?map=seoul');await ready();
   await p.locator('.starts button').nth(5)[hit]();
   await name(pc?'왕십리역 8번 출구 → 왕십리 시계탑':'왕십리 시계탑 → 왕십리역 8번 출구');
   await p.waitForSelector('#trail');
   await tap('#climateBtn');await name(pc?'18시':'22시');if(!pc)await name('비');
   await name('이 풍경으로 걷기');await shot('start');
   const initial=(await saved()).realLast;
   await forward(async()=>{await p.waitForTimeout(810);await shot('walk')});
   await tap('#trail');
   for(let n=1;n<=4;n++){
     await check(n);await shot('cross-'+n);
     if(n===2&&!pc)await p.setViewportSize(wide)
   }
   await p.waitForSelector('#trail',{state:'hidden'});await shot('arrive');
   const d=await saved(),first=d.realLast;
   assert(Math.hypot(first.x-initial.x,first.z-initial.z)>83);
   assert.equal(d.collection.filter(s=>s.includes('왕십리 건널목')).length,1);
   await tap('#openMap');await shot('map');await p.locator('.continuations button').filter({hasText:pc?'왕십리역 8번 출구 방면':'왕십리 시계탑 방면'})[hit]();
   await p.waitForSelector('#trail');await tap('#trail');await check(1);
   await p.waitForFunction(()=>document.querySelector('#turnHint').textContent.includes('보행섬'));
   await tap('#trail');await shot('island');
   const prev=(await saved()).realLast;
   assert.equal(prev.id,pc?'wangwalk':'wangwalkback');
   await p.goto(url+'?map=seoul');await ready();
   await p.getByText(/마지막 위치에서 이어 걷기/)[hit]();await p.waitForSelector('#trail');await shot('resume');
   const pos=(await saved()).realLast;
   assert.equal(pos.step,prev.step);assert.equal(pos.id,prev.id);
   assert(Math.hypot(pos.x-prev.x,pos.z-prev.z)<.04);
   await tap('#trail');
   for(let n=2;n<=4;n++){
     await check(n);await shot('return-'+n)
   }
   await p.waitForSelector('#trail',{state:'hidden'});await shot('finish');
   const end=await saved();assert.deepEqual(end.realCourses,[]);
   assert.equal(end.collection.filter(s=>s.includes('왕십리 건널목')).length,2);
   assert(Math.hypot(end.realLast.x-initial.x,end.realLast.z-initial.z)<.07);
   assert.deepEqual(errors,[]);
   console.log('PASS',url,pc?'desktop W':'touch joystick',prev.id,'saved step',prev.step,prev.x,prev.z)
 }catch(e){
   await shot('error').catch(()=>{});console.error(errors);throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
