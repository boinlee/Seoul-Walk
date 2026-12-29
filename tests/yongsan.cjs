/* From the actual map picker, take four free walks with keyboard input.
   No route interception, changes to the clock or position assignments. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/yongsan-pc',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(20000);
 const shot=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:94});
 const click=t=>p.getByRole('button',{name:t,exact:true}).click();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 try{
   await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   for(const [key,title] of [['haebangchon','해방촌 뜨개 골목'],['huam','후암동 책방길'],['wonhyo','원효로 전자 골목'],['namyeong','남영역 철길']]){
     await p.locator('.starts button').nth(3).click();if(key==='haebangchon')await shot('map');
     await click(title);await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForTimeout(670);
     await p.keyboard.down('w');await p.waitForTimeout(1380);await shot(key);
     if(key==='namyeong')break;
     await p.keyboard.up('w');await p.keyboard.press('m')
   }
   await p.waitForTimeout(7620);await p.keyboard.up('w');await shot('underpass');
   await p.keyboard.down('a');
   await p.waitForSelector('#nearby.transit',{timeout:5400});await p.keyboard.up('a');
   await shot('entrance');await p.keyboard.press('e');await p.waitForSelector('.boarding');
   assert.match(await p.locator('#modalTitle').innerText(),/남영역 1번 출구/);
   await click('한강');await shot('ticket');await click('한강에서 내리기');
   await p.waitForSelector('#overlay',{state:'hidden'});
   await p.waitForFunction(()=>document.querySelector('#district').innerText.includes('한강'));
   await shot('arrival');
   const d=await saved();
   assert(d.collection.includes('한강행 지하철 승차권'));assert(!d.realLast.id);
   assert.deepEqual(d.realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'4 keyboard walks, Namyeong exit 1, ticket, no course stamp')
 }catch(e){await shot('error');console.error(errors,(await saved())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
