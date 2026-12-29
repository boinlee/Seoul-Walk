/* Production-safe keyboard walk. Collect film in Songpa and inspect the
   crossing and southbound bridge without modifying the simulation. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/songpa-pc',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const select=async title=>{
     if(!await p.locator('.starts').isVisible())await p.keyboard.press('m');
     await p.locator('.starts button').nth(9).click();
     await click(title);await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForTimeout(790)
   };
   await select('송파대로 산책로');await shot('market');
   await p.keyboard.down('w');await p.waitForSelector('#nearby.market',{timeout:4500});await p.keyboard.up('w');
   await shot('shop');await p.keyboard.press('e');await p.waitForSelector('.dialog');
   await shot('dialog');await click('송파의 노을 필름');await shot('receipt');await click('산책 계속하기');
   assert((await saved()).collection.includes('송파의 노을 필름'));
   await select('잠실역 사거리');await shot('intersection');
   await p.keyboard.down('w');await p.waitForTimeout(8040);await p.keyboard.up('w');await shot('crossed');
   await select('잠실대교 야경길');await shot('bridge');
   await p.keyboard.down('w');await p.waitForTimeout(2300);await p.keyboard.up('w');
   await click('한강 사진 찍기');await shot('bridge-frame');await p.locator('#exitPhoto').click();
   await select('타워 전망길');await shot('tower');
   assert.deepEqual((await saved()).realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'Songpa souvenir, intersection, bridge, tower, no course stamp')
 }catch(e){await shot('error');console.error(errors,(await saved())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
