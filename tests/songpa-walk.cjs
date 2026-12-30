// Walk three connecting OSM sections by public input, without editing the player or the clock.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-songpa';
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
 async function corners(){
   for(const label of ['오른쪽 건너기','왼쪽 보도']){
     await p.waitForFunction(text=>document.querySelector('#turnHint').textContent.includes(text),label,{timeout:41500});
     await shot('turn-'+label.split(' ')[0])
   }
 }
 const middle=!!process.env.SHORT,hit=pc?'click':'tap',title='송파 은행잎 서가';
 const legs=[
   ['postcardwalk','석촌호수','잠실역','호수 엽서길',78000],
   ['songpawalk','잠실역','잠실대교 남단','송파 은행길',72000],
   ['otterwalk','잠실대교 남단','자양로','수달 다리길',245000]
 ];
 if(!pc)legs.reverse();
 const going=middle?[legs[1]]:legs;
 try{
   const [key,from,to]=going[0],suffix=pc?'':'back',start=Date.now();
   if(pc){
     await p.goto(url+'?street='+key);await ready()
   }else{
     await p.goto(url+'?map=seoul');await ready();
     await p.locator('.starts button').nth(9).tap();await name(to+' → '+from)
   }
   await p.waitForSelector('#trail');await tap('#climateBtn');await name(pc?'18시':'20시');
   if(!pc)await name('비');
   await name('이 풍경으로 걷기');await shot('start');
   await forward(async()=>{await p.waitForTimeout(770);await shot('input')});
   for(const [i,[id,a,b,area,timeout]] of going.entries()){
     if(i){
       await tap('#openMap');await p.waitForSelector('.continuations');await shot(id+'-next');
       await p.locator('.continuations button').filter({hasText:(pc?b:a)+' 방면'})[hit]();
       await p.waitForSelector('#trail')
     }
     const begin=(await saved()).realLast;assert.equal(begin.id,id+suffix);
     console.log('started',id+suffix,begin.x,begin.z);
     if(id==='songpawalk'){
       await tap('#openMap');if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
       await p.selectOption('.wayStops',title);await shot('plan');await name('계속 걷기')
     }
     if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
     await tap('#trail');
     if(id==='otterwalk'){
       await p.waitForTimeout(pc?44300:92100);await shot('river')
     }
     if(id==='songpawalk'){
       await p.waitForTimeout(pc?6030:32000);await shot(pc?'station':'south');
       if(pc)await corners();
       await p.waitForFunction(q=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(q),title,{timeout:66000});
       await p.waitForTimeout(670);await shot('shelf');await tap('#nearby');
       await name(pc?'은행잎':'밤길');await name('수첩에 담고 사진 찍기');
       await p.waitForSelector('#shutter');await shot('book');await tap('#shutter');
       await p.waitForSelector('#shot');await name('앨범에 담기');await tap('#exitPhoto');
       const before=(await saved()).realLast;
       if(!pc)await p.setViewportSize(wide);
       await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/)[hit]();
       await p.waitForSelector('#trail');const d=await saved(),now=d.realLast;await shot('resume');
       assert.equal(now.id,id+suffix);assert.equal(now.step,before.step);
       assert(Math.hypot(before.x-now.x,before.z-now.z)<.04);
       assert.deepEqual(now.visitedStops,[title]);assert(d.landmarkPhotos.includes(title));assert.equal(d.ginkgo,pc?1:2);
       if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
       await tap('#trail');
       if(!pc){await corners();await p.waitForTimeout(29400);await shot('station')}
     }
     await p.waitForSelector('#trail',{state:'hidden',timeout});await shot(id+'-arrive');
     const d=await saved(),stamp=(pc?a+' → '+b:b+' → '+a)+' · '+area+' 산책 도장';
     assert(d.collection.includes(stamp),stamp);assert.deepEqual(d.realCourses,[]);
     console.log('earned',stamp,(Date.now()-start)/1000,d.realLast.x,d.realLast.z)
   }
   await tap('#openMap');await p.waitForSelector('.continuations');await shot('next');
   const dest=middle?(pc?'자양로':'석촌호수'):(pc?'일감호':'잠실역');
   await p.locator('.continuations button').filter({hasText:dest}).first()[hit]();
   await p.waitForSelector('#trail');await shot('onward');
   const next=(await saved()).realLast.id;
   assert.equal(next,middle?(pc?'otterwalk':'postcardwalkback'):(pc?'ilgamback':'postcardwalk'));
   assert.deepEqual(errors,[]);console.log('PASS',url,pc?'desktop W':'mobile joystick',going.length,'legs, footway, reload, poem, onward',next)
 }catch(e){await shot('error').catch(()=>{});console.error(errors,await saved().then(d=>d?.realLast));throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
