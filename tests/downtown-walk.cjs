/* Keyboard input then uninterrupted in-game follow mode. No coordinate or time overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/downtown-pc',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   for(const [i,j,marks] of [[4,2,[903,701,570,444,389,353,316,284,253,213,95,43]],[2,5,[688,655,607,575,503,480,442,417,388,300,234,121,41]],[4,5,[892,820,688,477,305,189,143,111,53]]]){
     if(process.env.ONLY&&i+''+j!==process.env.ONLY)continue;
     if(!await p.locator('.starts').isVisible())await p.keyboard.press('m');
     await p.locator('.starts button').nth(i).click();await p.selectOption('.destination',String(j));
     await p.click('.depart');await p.waitForSelector('#trail');await p.waitForSelector('#overlay',{state:'hidden'});
     await p.click('#climateBtn');await click((i===4&&j===5?'18':'20')+'시');await click('이 풍경으로 걷기');
     const id=i+'-'+j;assert.equal((await saved()).realLast.id,id);
     await p.keyboard.down('Shift');await p.keyboard.down('w');await p.waitForTimeout(310);await p.keyboard.up('w');
     const start=Date.now();await p.click('#trail');
     for(const m of marks){
       await p.waitForFunction(m=>{
         const s=document.querySelector('#routeName').textContent.match(/([.\d]+) (k?m)$/);
         return s&&Number(s[1])*(s[2]==='km'?1000:1)<=m
       },m,{timeout:55000});
       console.log(id,m,Math.round((Date.now()-start)/1000));await shot(id+'-'+m)
     }
     await p.waitForSelector('#trail',{state:'hidden',timeout:16000});await p.keyboard.up('Shift');
     assert((await saved()).realCourses.includes(id));await shot(id+'-done');
     console.log('PASS',id,Math.round((Date.now()-start)/1000),'s')
   }
   assert.deepEqual(errors,[]);console.log('PASS full unmodified walks',url)
 }catch(e){await shot('error');console.error(errors,(await saved())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
