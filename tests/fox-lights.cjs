/* Real atlas clicks and touch photos in fresh browser storage. No location overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/fox-lights';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const pc=!!process.env.PC,wide=process.env.SMALL?{width:568,height:320}:{width:844,height:390},tall={width:wide.height,height:wide.width};
 const p=await browser.newPage({viewport:pc?{width:1440,height:844}:tall,hasTouch:!pc,isMobile:!pc,deviceScaleFactor:pc?1:1.6});
 p.setDefaultTimeout(17000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const shot=async n=>{await p.waitForTimeout(470);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const hit=pc?'click':'tap',tap=s=>p.locator(s)[hit](),name=t=>p.getByRole('button',{name:t,exact:true})[hit]();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const title='왕십리 별빛정원',button='별여우와 사진 찍기';
 try{
   await p.goto(url+'?street=starfox');await ready();await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR||20)+'시');
   if(process.env.SNOW){await name('겨울');await name('눈')}
   await name('이 풍경으로 걷기');await shot('entry');
   const a=(await diary()).realLast;
   await name(button);await shot('pose');
   if(!pc)await p.setViewportSize(wide);
   for(const [j,tone] of ['살구빛','민트빛','라일락빛'].entries()){
     const rect=await p.locator('.foxAction').boundingBox();
     for(const id of ['#exitPhoto','#toggleHero','#shutter','#zoom']){
       const box=await p.locator(id).boundingBox();
       assert(rect.y+rect.height<=box.y||rect.y>=box.y+box.height||rect.x+rect.width<=box.x||rect.x>=box.x+box.width,id)
     }
     const txt=await p.locator('.foxAction').innerText();
     assert(txt.startsWith(tone)&&txt.endsWith(j+'/3'),txt);
     await tap('.foxAction');await p.waitForTimeout(560);await shot('lights-'+j);
     if(j===2)assert.match(await p.locator('.foxAction').innerText(),/도장 획득.*3\/3/);
     const d=await diary();assert.equal(d.foxStars,2**(j+1)-1);assert.equal(d.foxLight,j)
   }
   await p.waitForTimeout(1450);await tap('#toggleHero');await shot('moon');await tap('#toggleHero');
   await tap('#shutter');await p.waitForSelector('#shot');await shot('print');
   assert.match(await p.locator('#modalTitle').innerText(),/왕십리 별빛정원.*라일락빛/);
   await name('앨범에 담기');await tap('#exitPhoto');await shot('back');
   const b=(await diary()).realLast;
   assert(Math.hypot(b.x-a.x,b.z-a.z)<.03);
   await p.reload();await ready();await name(button);
   const d=await diary();
   assert(d.landmarkPhotos.includes(title));assert.equal(d.foxLight,2);
   assert.match(await p.locator('.foxAction').innerText(),/^살구빛.*3\/3$/);
   await tap('.foxAction');await shot('again');
   assert.equal((await diary()).collection.filter(s=>s.includes('별여우의 세 가지 소원')).length,1);
   assert.deepEqual(errors,[]);console.log('PASS',url,'three wishes, album, pose, reload and replay')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
