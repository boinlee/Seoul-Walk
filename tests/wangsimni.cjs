/* Local visual regression. Walk along the actual route, adding movement ticks
   for the approach. The three observation points are never spawn coordinates. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/wang-a';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
 const p=await browser.newPage({viewport:{width:1120,height:684}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(25000);
 await p.route('**/game.js',async req=>{
   const file=await req.fetch();
   const body=(await file.text()).replace('move(dt);updateCamera(dt)',`
     if(window.milestone&&extra?.following&&!data.tab){
       for(let j=0;j<10;j++){
         if(pos.x>12727&&pos.z>=window.milestone){
           window.at=[pos.x,pos.z,yaw];window.milestone=0;
           document.getElementById('trail').click();break
         }
         move(pos.x>12727&&Math.abs(pos.z-window.milestone)<4?.01:.08)
       }
     }else move(dt);
     updateCamera(dt)`);
   await req.fulfill({response:file,body:body+'\nwindow.sunset=()=>Object.assign(time,{mode:"fixed",minutes:1068,weather:0,season:2})'})
 });
 await p.goto('http://127.0.0.1:8945/?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:50000});
 await p.evaluate(()=>window.sunset());
 await p.locator('.starts button').nth(5).click();await p.locator('.course').filter({hasText:'성수'}).click();
 await p.waitForSelector('#trail');await p.click('#runBtn');await p.waitForTimeout(400);
 for(const z of [4324,4368,4450]){
   await p.evaluate(z=>{window.at=null;window.milestone=z},z);
   await p.click('#trail');
   await p.waitForFunction(()=>window.at,null,{timeout:130000});
   await p.waitForTimeout(1450);
   const at=await p.evaluate(()=>window.at);
   console.log(z,at);assert(Math.abs(at[1]-z)<.14);
   await p.screenshot({path:dir+'/'+z+'.jpg',quality:94})
 }
 await p.click('#trail');await p.waitForTimeout(1400);assert.match(await p.locator('#follow').innerText(),/멈춤/);
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
