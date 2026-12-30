// Use the public street link to check each illustration, its photograph and PNG export.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-ginkgo';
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
   await p.goto(url+'?street=ginkgo');await ready();await p.waitForSelector('#nearby');
   await tap('#climateBtn');await name(pc?'18시':'20시');if(!pc)await name('비');
   await name('이 풍경으로 걷기');await shot('street');
   await tap('#nearby');
   const names=['강물','은행잎','밤길'];
   for(const i of (pc?[2,1,0]:[1,0,2])){
     await name(names[i]);const preview=p.locator('.folioDesk canvas');
     assert((await preview.getAttribute('aria-label')).startsWith(names[i]+' · '));
     await shot('card-'+i)
   }
   const n=pc?0:2;
   await name('수첩에 담고 사진 찍기');await p.waitForSelector('#shutter');await shot('portrait');
   if(!pc){await p.setViewportSize(wide);await shot('wide')}
   await tap('#shutter');await p.waitForSelector('#shot');
   await name('앨범에 담기');await tap('#exitPhoto');await shot('return');
   await p.reload();await ready();await shot('reload');
   const d=await saved();assert.equal(d.ginkgo,n);assert(d.landmarkPhotos.includes('송파 은행잎 서가'));
   await tap('#openMenu');await name('산책 수첩');await name('은행잎 서가  ·  '+names[n]);await shot('journal');
   const [item]=await Promise.all([p.waitForEvent('download'),tap('#content a[download]')]);
   assert.equal(item.suggestedFilename(),'은행잎-서가-'+names[n]+'.png');
   await item.saveAs(dir+'/poem.png');
   const png=fs.readFileSync(dir+'/poem.png');
   assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),600);
   await name('산책 수첩으로');assert.deepEqual(errors,[]);
   console.log('PASS',url,pc?'desktop':'mobile','all poems, album, reload, journal, PNG',png.length)
 }catch(e){await shot('error').catch(()=>{});console.error(errors);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
