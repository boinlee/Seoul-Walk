/* Compare the same bridge views after following the game course from town.
   Only the local approach is accelerated. Look-around and edge checks use
   normal mouse and keyboard input. No assignment to character coordinates. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/seoul-river';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
 const landscape=process.env.LANDSCAPE==='1';
 const p=await browser.newPage(landscape?{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1.35}:{viewport:{width:1120,height:684}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(24000);
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,220))});
 await p.route('**/game.js',async req=>{
   const file=await req.fetch();
   const body=(await file.text()).replace('move(dt);updateCamera(dt)',`
     if(window.mark&&extra?.following&&!data.tab){
       for(let j=0;j<11;j++){
         if(pos.z>=window.mark){
           window.at=[pos.x,pos.z,yaw];window.mark=0;
           document.getElementById('trail').click();break
         }
         move(Math.abs(pos.z-window.mark)<4?.01:.08)
       }
     }else move(dt);
     updateCamera(dt)`);
   await req.fulfill({response:file,body:body+'\nwindow.setHour=m=>Object.assign(time,{mode:"fixed",minutes:m,weather:0,season:2});window.here=()=>[pos.x,pos.z,yaw,renderer.info.render.calls,renderer.info.render.triangles,extra.counts]' })
 });
 const shot=async key=>{await p.waitForTimeout(250);await p.screenshot({path:dir+'/'+key+'.jpg',quality:94})};
 const hour=async minutes=>{await p.evaluate(t=>window.setHour(t),minutes);await p.waitForTimeout(420)};
 const turn=async dx=>{await p.mouse.move(590,332);await p.mouse.down();await p.mouse.move(590+dx,332,{steps:5});await p.mouse.up();await p.waitForTimeout(400)};
 await p.goto('http://127.0.0.1:8945/?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:55000});
 const visits=[];
 for(const [from,to,marks] of landscape?[[7,'한강',[5217]]]:[[7,'한강',[5231,5318,5570,5975]],[8,'잠실',[7040,7198,7446]],[3,'한강',[7000]]]){
   if(process.env.ONLY&&+process.env.ONLY!==from)continue;
   if(!await p.locator('.starts').isVisible())await p.click('#openMap');
   await hour(landscape?1251:1068);
   await p.locator('.starts button').nth(from).click();await p.locator('.course').filter({hasText:to}).click();
   await p.waitForSelector('#trail');if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await p.click('#runBtn');
   await p.waitForTimeout(490);
   for(const z of marks){
     await p.evaluate(z=>{window.at=null;window.mark=z},z);await p.click('#trail');
     await p.waitForFunction(()=>window.at,null,{timeout:105000});await p.waitForTimeout(780);
     const at=await p.evaluate(()=>window.here());console.log(z,JSON.stringify(at));assert(Math.abs(at[1]-z)<.14);
     await shot(z);
     if([5231,5318,5975,7198].includes(z)){
       await hour(1320);await shot(z+'-night');
       await hour(1068)
     }
     if([5975,7198,7000].includes(z)){
       await turn(-208);await shot(z+'-river');await turn(208)
     }
     if(!process.env.BASELINE&&[5217,5231,7198,7000].includes(z)){
       const bridge={5217:'서강대교',5231:'서강대교',7198:'잠실대교',7000:'원효대교'}[z];
       await p.click('#openMap');await p.waitForSelector('canvas[aria-label*="'+bridge+' 사진 지점"]');await shot(z+'-map');await p.click('#exit');
       await p.click('#nearby.bridgeView');await p.click('#shutter');
       await p.waitForSelector('#shot');assert((await p.locator('#overlay').innerText()).includes(bridge));
       if(landscape)assert(await p.locator('#modal').evaluate(el=>el.clientHeight>=el.scrollHeight));
       await shot(z+'-photo');await p.getByText('앨범에 담기',{exact:true}).click();
       await p.waitForSelector('#overlay',{state:'hidden'});await p.click('#exitPhoto');
       await p.waitForSelector('#nearby.bridgeView',{state:'hidden'});visits.push(bridge)
     }
     if(z===5570||z===7446){
       await p.keyboard.down('d');await p.waitForTimeout(810);await p.keyboard.up('d');
       const after=await p.evaluate(()=>window.here());
       const step=Math.hypot(after[0]-at[0],after[1]-at[1]);console.log('edge',z,step.toFixed(2));
       await shot(z+'-edge');
       if(!process.env.BASELINE)assert(step<1.65,'walked through railing');
       if(step>1.7)break
     }
   }
 }
 if(visits.length){
   await p.click('#openMenu');await p.getByText('산책 수첩',{exact:true}).click();
   const title=p.getByText('한강 다리 사진 '+visits.length+'/3',{exact:true});
   await title.scrollIntoViewIfNeeded();await shot('collection');
   await p.getByText('여행 앨범',{exact:true}).click();await p.waitForSelector('.albumGrid button');
   const photos=await p.locator('.albumGrid').innerText();for(const name of visits)assert(photos.includes(name));
   await shot('album')
 }
 assert.deepEqual(errors,[]);console.log('PASS · bridge views')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
