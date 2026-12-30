// Use the in-game ticket window, real downloads and a fresh map session.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/marquee',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844},pc=!!process.env.PC;
 const p=await browser.newPage(pc?{viewport:{width:1200,height:730}}:{viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(12000);
 const hit=l=>pc?l.click():l.tap(),tap=s=>hit(p.locator(s)),press=name=>hit(p.getByRole('button',{name,exact:true}));
 const shot=async name=>{await p.waitForTimeout(430);await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 try{
   await p.goto(url+'?street=marquee');await ready();await p.waitForSelector('#osmCredit',{state:'visible'});
   if(process.env.NIGHT){await tap('#climateBtn');await press('22시');await press('비');await press('이 풍경으로 걷기')}
   await shot('arrival');
   const label='별밤극장 포스터 고르기',names=['한강의 아침','지붕 위의 달','왕십리 막차'];
   if(pc){
     await p.keyboard.down('s');await p.waitForTimeout(1790);await p.keyboard.up('s');await shot('outside');
     await p.getByRole('button',{name:label,exact:true}).waitFor({state:'hidden'});
     await p.keyboard.down('w');await p.getByRole('button',{name:label,exact:true}).waitFor();await p.keyboard.up('w');
     await shot('walk');await p.keyboard.press('e')
   }else await press(label);
   for(const [i,title] of names.entries()){
     if(!pc&&i>0)await p.setViewportSize(tall);
     await press(title);await shot('pick-'+i);
     await press('수첩에 담기');const dl=p.waitForEvent('download');
     await hit(p.getByRole('link',{name:'기기에 저장'}));
     await (await dl).saveAs(dir+'/poster-'+i+'.png');
     assert(fs.statSync(dir+'/poster-'+i+'.png').size>10000);
     await shot('saved-'+i)
   }
   await tap('#exit');await p.goto(url+'?map=seoul');await ready();
   await hit(p.getByText(/마지막 위치에서 이어 걷기/));await p.waitForSelector('#osmCredit',{state:'visible'});
   await tap('#openMenu');await press('산책 수첩');await hit(p.getByRole('button',{name:/별밤극장 포스터.*3\/3/}));
   await press(names[1]);await shot('journal');await press('수첩으로');
   const data=await read();assert.deepEqual(data.collection.filter(s=>s.startsWith('왕십리 별밤극장')),names.map(s=>'왕십리 별밤극장 · '+s));
   assert.deepEqual(data.realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,pc?'keyboard':'touch','three different prints, PNG, journal after reload')
 }catch(e){await shot('error');console.log(errors,(await read())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
