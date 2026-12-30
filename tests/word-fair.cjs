// Shop and save words on a walk or via each share link.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/pg-fair',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const tall={width:390,height:844},wide={width:844,height:390},snow=!!process.env.SNOW;
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async n=>{await p.waitForTimeout(465);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const tap=s=>p.locator(s).tap(),btn=t=>p.getByRole('button',{name:t,exact:true}),name=t=>btn(t).tap();
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:96000});
 const start=async id=>{
   await p.goto(url+'?street='+id);await ready();await p.waitForSelector('#osmCredit');
   await tap('#climateBtn');await name((process.env.HOUR||20)+'시');if(snow)await name('눈');await name('이 풍경으로 걷기')
 };
 try{
   const direct=!!process.env.DIRECT;
   if(!direct){await start('wordwalk');await tap('#runBtn')}
   const cases=process.env.ALT?
     [['poemstand','시 한 수','버스 창가 시집','창가'],['vowelcup','자음 그릇','기역 찻잔','기억'],['wordshop','낱말 서림','꽃잠 낱말책','꽃잠']]:
     [['poemstand','시 한 수','은행잎 시집','은행잎'],['vowelcup','자음 그릇','미음 접시','마음'],['wordshop','낱말 서림','윤슬 낱말책','윤슬']];
   for(const [key,title,item,word] of cases){
     if(direct)await start(key);
     else{
       await tap('#openMap');
       if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
       await p.selectOption('.wayStops',title);await shot(key+'-plan');await name('계속 걷기');
       await tap('#trail');await p.waitForFunction(n=>JSON.parse(localStorage.getItem('wander.v2')).realLast.visitedStops?.includes(n),title,{timeout:76000})
     }
     await btn(title+' 구경하기').waitFor({timeout:10500});await shot(key+'-door');
     await name(title+' 구경하기');await shot(key+'-offer');await name(item);await shot(key+'-receipt');
     assert((await p.locator('#content').innerText()).includes('‘'+word+'’'));
     assert((await diary()).collection.includes(item));await name('같이 사진 찍기');await shot(key+'-photo');
     await p.setViewportSize(tall);await shot(key+'-tall');await p.setViewportSize(wide);
     await tap('#shutter');await p.waitForSelector('#shot');assert((await p.locator('#modalTitle').innerText()).includes(item));
     await name('앨범에 담기');await tap('#exitPhoto');console.log('PASS',key,item)
   }
   if(!direct){
     await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:45000});await shot('finish')
   }
   await p.setViewportSize(tall);await start('booklion');await name('해치에게 낱말 남기기');
   for(const [,,,word] of cases){await name(word);assert.equal(await p.getByLabel('책에 남길 낱말').inputValue(),word)}
   await shot('words');await name('책에 쓰고 사진 찍기');await shot('page');
   assert.equal((await diary()).plazaWord,cases.at(-1)[3]);assert.deepEqual(errors,[]);
   console.log('PASS',url,direct?'share links':'three mapped detours and arrival','three word choices')
 }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
