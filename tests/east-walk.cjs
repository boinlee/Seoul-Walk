/* Real keyboard walk along two store approaches on the real street map. No modifications to the game. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/east-walk',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   for(const [key,title,h,x,z,min] of [
     ['toegye','떡볶이 구경하기',20,10473.79,2693.85,138],
     ['jayangwalk','꽃다발 구경하기',18,16232.01,6034.41,261]
   ]){
     await p.goto(url+'?street='+key);await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
     await p.waitForSelector('#osmCredit');await p.click('#climateBtn');await click(h+'시');await click('이 풍경으로 걷기');
     await p.waitForTimeout(780);await shot(key+'-start');
     const button=p.getByRole('button',{name:title,exact:true});
     await p.keyboard.down('Shift');await p.keyboard.down('w');
     const begin=Date.now();
     let i=0;
     while(Date.now()-begin<41000&&!await button.isVisible()){
       await p.waitForTimeout(210);
       if(Date.now()-begin>3300+4200*i)await shot(key+'-'+i++)
     }
     await p.keyboard.up('w');await p.keyboard.up('Shift');await shot(key+'-stop');
     assert(await button.isVisible(),title);
     await p.keyboard.press('e');await p.waitForSelector('.dialog');
     const {realLast:q,realCourses}=await saved();
     const metres=Math.hypot(q.x-x,q.z-z);assert(metres>min);assert.deepEqual(realCourses,[]);
     console.log(key,metres.toFixed(1),q)
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,'two continuous keyboard walks')
 }catch(e){await shot('error');console.error(errors,(await saved())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
