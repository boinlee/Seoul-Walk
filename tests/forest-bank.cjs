// Exercise the public controls without changing the game clock, movement or saves.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/forest-bank-play';
fs.mkdirSync(dir,{recursive:true});
const cases=[
 ['namsanwalk','해방촌','namsanwalk','남영역','huamwalk'],
 ['namsanwalkback','남산서울타워','namsanwalkback','해방촌','namsanwalk'],
 ['huamwalk','남영역','huamwalk','새창로','hyochangwalk'],
 ['huamwalkback','해방촌','huamwalkback','남산서울타워','namsanwalkback'],
 ['hyochangwalk','새창로','hyochangwalk','원효대교 북단','pixelwalk'],
 ['hyochangwalkback','남영역','hyochangwalkback','해방촌','huamwalkback'],
 ['pixelwalk','원효대교 북단','pixelwalk','원효대교 남단','wonhyowalk'],
 ['pixelwalkback','새창로','pixelwalkback','남영역','hyochangwalkback'],
 ['wonhyowalk','원효대교 남단','wonhyowalk','여의도한강공원','yeouiwalk'],
 ['wonhyowalkback','원효대교 북단','wonhyowalkback','새창로','pixelwalkback'],
 ['yeouiwalk','여의도한강공원','yeouiwalk','원효대교 남단','yeouiwalkback'],
 ['yeouiwalkback','원효대교 남단','yeouiwalkback','원효대교 북단','wonhyowalkback'],
 ['stationwalk','성수역','stationwalk','자양로','aquarium'],
 ['stationwalkback','성수 공방길','stationwalkback','성동교','airmailback'],
 ['jayanglink','자양로 남쪽','jayanglink','잠실대교 남단','naruspan'],
 ['jayanglinkback','자양로 북쪽','jayanglinkback','자양로 남쪽','jayanglink'],
 ['naruspan','잠실대교 남단','naruspan','잠실역','songpawalkback'],
 ['naruspanback','자양로 남쪽','naruspanback','성수역','aquariumback'],
 ['wordwalk','청계광장','wordwalk','소원등','lanterns'],
 ['wordwalkback','광화문','wordwalkback','서대문역','saemunanback'],
 ['lanternsback','청계광장','lanternsback','광화문','wordwalkback'],
 ['campuswalk','성동교','campuswalk','성수','airmail'],
 ['campuswalkback','행당동','campuswalkback','신당','platformback'],
 ['ribbonwalk','신당','ribbonwalk','행당동','platform'],
 ['ribbonwalkback','동대문 DDP','ribbonwalkback','새벽 재봉실 앞','clothwalkback'],
 ['mapowalk','서강대교 북단','mapowalk','서강 나루 대여소','wingwalk'],
 ['sogang','홍대','mapowalkback','서강대교 북단','mapowalk'],
 ['sogang','서강 나루 대여소','wingwalk','여의도한강공원','sogangpark'],
 ['wingwalkback','서강대교 북단','wingwalkback','홍대','mapowalkback'],
 ['sogangpark','여의도한강공원','sogangpark','물빛광장 대여소','mulbitparkback'],
 ['sogangparkback','서강 나루 대여소','sogangparkback','여의도한강공원','sogangpark'],
 ['mulbitpark','여의도한강공원','mulbitpark','여의나루 대여소','narugateback'],
 ['mulbitparkback','물빛광장 대여소','mulbitparkback','여의도한강공원','mulbitpark'],
 ['narugate','여의도한강공원','narugate','서강 나루 대여소','sogangparkback'],
 ['narugateback','여의나루 대여소','narugateback','여의도한강공원','narugate'],
 ['ttukbike','건대입구역','ttukwalk','일감호','ilgam'],
 ['ttukwalkback','뚝섬 나루 대여소','ttukwalkback','건대입구역','ttukwalk'],
 ['jayangbike','자양로','jaybank','일감호','ilgamback'],
 ['jaybankback','자양 둔치 대여소','jaybankback','자양로','jaybank'],
 ['seongsubike','서울숲호수','grovebankback','뚝섬역','forestback'],
 ['ducklings','성수 강변 대여소','grovebank','서울숲호수','grovebankback'],
 ['northbike','잠실대교 남단','dockbridge','잠실역','songpawalkback'],
 ['northbike','자양로','dockstreet','일감호','ilgamback'],
 ['dockbridgeback','잠실대교 북단 대여소','dockbridgeback','자양로','dockstreet'],
 ['dockstreetback','잠실대교 북단 대여소','dockstreetback','잠실대교 남단','dockbridge']
];
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const pc=process.env.PC==='1',viewport=pc?{width:1120,height:684}:process.env.WIDE?{width:844,height:390}:{width:390,height:844};
 const p=await b.newPage({viewport,isMobile:!pc,hasTouch:!pc,deviceScaleFactor:pc?1:1.45});
 const errors=[];p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(22000);
 const click=l=>pc?l.click():l.tap(),tap=s=>click(p.locator(s)),name=s=>click(p.getByRole('button',{name:s,exact:true}));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const shot=async n=>{await p.waitForTimeout(460);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const choose=async(label,id,suffix)=>{
   await tap('#openMap');const link=p.locator('.continuations button').filter({hasText:label==='일감호'?'일감호 →':label+' 방면'});
   await link.waitFor();await link.scrollIntoViewIfNeeded();await shot(suffix);
   const a=(await diary()).realLast;assert(!a.id);await click(link);await p.waitForSelector('#trail');
   const v=(await diary()).realLast;assert.equal(v.id,id);assert(Math.hypot(a.x-v.x,a.z-v.z)<.01)
 };
 try{
  for(const [key,label,id,next,goal] of cases){
   if(process.env.ONLY&&!process.env.ONLY.split(',').includes(id))continue;
   await p.goto(url+'?street='+key);await ready();await p.waitForTimeout(480);
   if(key===id){await p.waitForSelector('#trail');await tap('#openMap');await name('안내 종료')}
   await choose(label,id,id+'-map');
   await p.goto(url+'?map=seoul');await ready();await click(p.getByText(/마지막 위치에서 이어 걷기/));
   await p.waitForSelector('#trail');assert.equal((await diary()).realLast.id,id);
   if(id==='wordwalk'||id==='ribbonwalk'){
     assert.equal((await diary()).realLast.stopName,id==='wordwalk'?'해치 책마당':'달단추 수예점');
     await tap('#openMap');if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
     await p.selectOption('.wayStops','');await name('계속 걷기');
     await p.goto(url+'?map=seoul');await ready();await click(p.getByText(/마지막 위치에서 이어 걷기/));
     await p.waitForSelector('#trail');const resumed=(await diary()).realLast;
     assert.equal(resumed.id,id);assert.equal(id==='wordwalk'?resumed.wordTour:resumed.ribbonTour,false);assert.equal(resumed.stopName,undefined)
   }
   const a=(await diary()).realLast;
   assert.match(await p.locator('#follow').innerText(),/따라 걷기/);
   if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
   await tap('#trail');await p.waitForTimeout(1180);
   if(pc){
     await p.keyboard.down('w');await p.waitForTimeout(340);await p.keyboard.up('w')
   }else{
     const cdp=await p.context().newCDPSession(p),box=await p.locator('#joystick').boundingBox();
     const x=box.x+box.width/2,y=box.y+box.height/2;
     const touch=(type,dy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dy==null?[]:[{x,y:y+dy,id:0}]});
     await touch('touchStart',0);await touch('touchMove',-43);await p.waitForTimeout(340);await touch('touchEnd');await cdp.detach()
   }
   await p.waitForTimeout(240);assert.match(await p.locator('#follow').innerText(),/따라 걷기|코스 복귀/);
   await tap('#trail');await p.waitForTimeout(4200);await shot(id+'-walk');
   const v=(await diary()).realLast;assert(Math.hypot(v.x-a.x,v.z-a.z)>7);
   if(!process.env.SHORT){
     await p.waitForSelector('#trail',{state:'hidden',timeout:270000});await shot(id+'-arrival');
     const s=await diary();assert(!s.realLast.id);assert(s.collection.some(t=>t.includes(' → '+label+' · ')&&t.includes('산책 도장')));
     await choose(next,goal,id+'-onward')
   }
   console.log('PASS',key,id,process.env.SHORT?'resume and walk':'stamp and join '+goal)
  }
  assert.deepEqual(errors,[])
 }catch(e){console.log(errors,(await diary())?.realLast);await shot('error');throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
