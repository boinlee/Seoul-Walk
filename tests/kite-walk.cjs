// Walk the crossing in both directions, stop to fly a kite and resume in place.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-kite-walk';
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
 const hit=pc?'click':'tap',title='성수 연 공방',from='성동교 북단',to='숲 우체국 앞';
 const cross=async()=>{
   await p.waitForFunction(label=>document.querySelector('#turnHint').textContent.includes(label),
     pc?'성수 연 공방 방면':'건너서 왼쪽',{timeout:44000});
   console.log('crossing',await p.locator('#turnHint').innerText(),await p.locator('#routeName').innerText());
   await shot('cross')
 };
 const connect=async(label,id)=>{
   const prev=(await saved()).realLast;
   await tap('#openMap');await p.waitForSelector('.continuations');await shot('next-'+id);
   await p.locator('.continuations button').filter({hasText:label})[hit]();
   await p.waitForSelector('#trail');
   const now=(await saved()).realLast;
   assert.equal(now.id,id);assert(Math.hypot(now.x-prev.x,now.z-prev.z)<.06)
 };
 const post=async()=>{
   await p.waitForSelector('#trail');await tap('#trail');
   await p.waitForTimeout(10500);await shot('garden');
   await p.waitForSelector('#trail',{state:'hidden',timeout:54000});
   await shot('post');
   assert((await saved()).collection.some(s=>s.endsWith('뚝섬 우표길 산책 도장')))
 };
 try{
   if(pc){await p.goto(url+'?street=kitewalk');await ready()}
   else{
     await p.goto(url+'?map=seoul');await ready();
     await p.locator('.starts button').nth(8)[hit]();await name('뚝섬역 → '+to);
     await p.waitForSelector('#trail');await tap('#runBtn');await post();await connect(from,'kitewalkback')
   }
   await p.waitForSelector('#trail');
   await tap('#climateBtn');await name(pc?'18시':'20시');await name('이 풍경으로 걷기');await shot('start');
   const start=(await saved()).realLast;
   await forward(async()=>{await p.waitForTimeout(810);await shot('walk')});
   await tap('#openMap');await name('코스 전체');await p.selectOption('.wayStops',title);
   await shot('map');await name('계속 걷기');if(pc)await tap('#runBtn');await tap('#trail');
   if(pc)await cross();
   await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(t),title,{timeout:52000});
   await shot('shop');
   const stop=(await saved()).realLast;
   await name('방패연 날리기');await name('홍매화');await name('실 풀기');
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('wander.v2')).collection.some(s=>s.includes('하늘 높이 방패연')));
   await shot('kite');await tap('#exitPhoto');await shot('resume');
   const pos=(await saved()).realLast;
   assert.equal(pos.id,stop.id);assert.equal(pos.step,stop.step);
   assert(Math.hypot(pos.x-stop.x,pos.z-stop.z)<.04);
   if(!pc)await p.setViewportSize(wide);
   await tap('#trail');if(!pc)await cross();
   await p.waitForSelector('#trail',{state:'hidden',timeout:54000});await shot('finish');
   const end=await saved();assert.deepEqual(end.realCourses,[]);
   assert(end.collection.some(s=>s.endsWith('성수 바람길 산책 도장')));
   assert(Math.hypot(start.x-end.realLast.x,start.z-end.realLast.z)>380);
   if(pc){
     await connect('뚝섬역','postwalk');await post();await connect('서울숲호수','forest')
   }else await connect(to,'kitewalk');
   assert.deepEqual(errors,[]);
   console.log('PASS',url,pc?'desktop W':'touch joystick',pos.id,'workshop',pos.step,pos.x,pos.z,'postwalk, onward at both junctions')
 }catch(e){await shot('error').catch(()=>{});console.error(errors.slice(0,3));throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
