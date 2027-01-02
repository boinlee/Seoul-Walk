// Local screenshot comparisons. Read the distance to pause via the game's
// follow control. These separate, staged views are not completion evidence.
// MARKS are metres from the selected start. Optional PAN values are drag pixels.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/seoul-views',base=process.env.BASE_URL||'http://127.0.0.1:8945/';
assert(['127.0.0.1','localhost'].includes(new URL(base).hostname));fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));
 const tap=s=>p.locator(s).tap(),pick=n=>p.getByRole('button',{name:n,exact:true}).tap();
 const shot=async name=>{await p.waitForTimeout(390);await p.screenshot({path:dir+'/'+name+'.jpg',quality:95})};
 try{
   await p.route('**/game.js',async r=>{
     const res=await r.fetch(),src=await res.text();
     await r.fulfill({response:res,body:src+'\nwindow.survey=()=>{const q=extra.route,i=extra.step,[a,b]=q.points[i];return {x:pos.x,z:pos.z,yaw,pitch,i,metres:q.remaining[0]-q.remaining[i]-Math.hypot(pos.x-a,pos.z-b),following:extra.following,calls:renderer.info.render.calls}}'})
   });
   await p.goto(base+(process.env.STREET?'?street='+process.env.STREET:'?map=seoul'));await p.waitForSelector('#loader',{state:'hidden',timeout:55000});
   if(!process.env.STREET){
     await p.locator('.starts button').nth(+(process.env.FROM||7)).tap();await p.selectOption('.destination',process.env.TO||'9');await tap('.depart')
   }
   await p.waitForSelector('#trail');await tap('#climateBtn');await pick((process.env.HOUR||18)+'시');await pick('이 풍경으로 걷기');
   if(process.env.WALK_ONLY!=='1')await tap('#runBtn');
   const pan=async (dx,dy)=>{
     const x=(844-dx)/2;await p.mouse.move(x,174);await p.mouse.down();await p.mouse.move(x+dx,174+dy,{steps:9});await p.mouse.up()
   };
   const marks=(process.env.MARKS||'802,809,814,821').split(',').map(Number);
   assert(marks.every((m,i)=>Number.isFinite(m)&&m>0&&(!i||m>marks[i-1])));
   for(const m of marks){
     await tap('#trail');
     await p.waitForFunction(m=>{
       const v=window.survey();
       if(v.metres<m||!v.following)return false;
       document.querySelector('#trail').click();return true
     },m,{timeout:900000});
     const v=await p.evaluate(()=>window.survey());console.log(m,JSON.stringify(v));
     assert(Math.abs(v.metres-m)<.9);await shot(m);
     if(process.env.PAN){
       for(const d of process.env.PAN.split(',').map(Number)){
         await pan(d,29);await shot(m+'-turn'+d);await pan(-d,-29)
       }
     }
   }
   assert.deepEqual(errors,[]);console.log('PASS')
 }catch(e){await shot('error');throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
