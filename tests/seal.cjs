// Direct visits and walks use ordinary UI controls. Only observe local
// save data, the exported image and the DOM exposed by the game.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-seal';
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
 try{
   const walk=!!process.env.WALK,title='종로 낙관방';
   if(walk){
     await p.goto(url+'?map=seoul');await ready();
     await p.locator('.starts button').nth(4).click();await p.selectOption('.destination','2');
     await tap('.depart');await p.waitForSelector('#trail');
     await tap('#openMap');await name('코스 전체');await p.selectOption('.wayStops',title);
     await shot('course');await name('계속 걷기');
     await tap('#runBtn');await tap('#trail');
     await p.waitForFunction(t=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(t),title,{timeout:70000});
     await shot('arrive')
   }else{
     await p.goto(url+'?street=seal');await ready();await p.waitForSelector('#nearby')
   }
   await tap('#climateBtn');await name(pc?'18시':'20시');if(!pc)await name('비');
   await name('이 풍경으로 걷기');await shot('street');
   const seal='수첩에 찍고 사진 찍기',input=p.getByLabel('새길 글자');
   const designs=[['서울산책','주홍'],['달빛','쪽빛']];
   for(const [i,[text,color]] of designs.entries()){
     await name('내 낙관 새기기');
     await input.fill('   !!');assert(await btn(seal).isDisabled());
     await input.fill(text);await name(color);
     const card=p.locator('.folioDesk canvas');
     assert.equal(await card.getAttribute('aria-label'),color+' 낙관 · '+text);
     await shot('edit-'+i);
     await name(seal);await p.waitForSelector('#shutter');await shot('photo-'+i);
     if(!pc){await p.setViewportSize(wide);await shot('wide-'+i)}
     await tap('#shutter');await p.waitForSelector('#shot');await name('앨범에 담기');await tap('#exitPhoto');
     await shot('return-'+i)
   }
   await name('내 낙관 새기기');await input.fill('취소');await p.locator('#exit').click();
   if(walk)await tap('#openMap');
   await p.reload();await ready();
   if(walk){await p.getByText(/마지막 위치에서 이어 걷기/).click();await p.waitForSelector('#trail')}
   await shot('reload');
   const d=await saved();assert.deepEqual(d.seals,[{text:'서울산책',ink:0},{text:'달빛',ink:1}]);
   assert(d.landmarkPhotos.includes(title));
   if(walk)assert.deepEqual(d.realLast.visitedStops,[title]);
   if(!pc)await p.setViewportSize(tall);
   await tap('#openMenu');await name('산책 수첩');await name('종로 낙관방  ·  2개');
   await name('서울산책 · 주홍');await shot('journal');
   const [item]=await Promise.all([p.waitForEvent('download'),tap('#content a[download]')]);
   assert.equal(item.suggestedFilename(),'종로-낙관-서울산책-주홍.png');
   await item.saveAs(dir+'/seal.png');
   const png=fs.readFileSync(dir+'/seal.png');
   assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),600);
   await name('산책 수첩으로');assert.deepEqual(errors,[]);
   if(walk){
     await tap('#exit');await tap('#runBtn');await tap('#trail');
     await p.waitForSelector('#trail',{state:'hidden',timeout:64000});
     assert.deepEqual((await saved()).realCourses,['4-2']);await shot('complete')
   }
   console.log('PASS',url,pc?'desktop':'mobile',walk?'Ikseon → Cheonggyecheon':'direct visit','2 seals, restore, journal, export')
 }catch(e){await shot('error').catch(()=>{});console.error(errors);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
