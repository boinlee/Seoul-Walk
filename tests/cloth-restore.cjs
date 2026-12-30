// Seed old saves in an isolated browser. These are compatibility fixtures,
// separate from the continuous, public-controls-only cloth-walk.cjs run.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/ddp-resume';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const {connect,restoreRoute}=await import('../site/dist/courseplan.js');
 const {courses}=require('../site/dist/assets/seoul/courses.json');
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1.45});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 try{
   await p.goto(url+'?street=bangsan');await ready();await p.waitForSelector('#trail');
   const original=await p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
   for(const back of [false,true]){
     for(const r of [connect(courses,...(back?[9,7]:[7,9])),restoreRoute(courses,{from:5,id:back?'bangsanback':'bangsan'})]){
       const i=r.points.findIndex(([x,z])=>x===9473.7&&z===2639.5);
       const step=i+(back?0:1);
       const last={from:r.from,id:r.id,x:9482.65,z:2642.25,yaw:back?1.54:-1.54,pitch:.04,step,
         visitedStops:['새벽 재봉실'],plazaVersion:1};
       // Insert the fixture after the previous page's normal save-on-hide.
       const key=String(back)+'-'+r.id;
       await p.addInitScript(({key,fixture})=>{
         if(location.hash.slice(1)===key)localStorage.setItem('wander.v2',JSON.stringify(fixture))
       },{key,fixture:{...original,realLast:last}});
       await p.goto(url+'?map=seoul&fixture='+encodeURIComponent(key)+'#'+key);await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#trail');
       await p.waitForTimeout(750);
       const now=await p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
       console.log(r.id,last.step,now.step,now.x,now.z);
       await p.screenshot({path:dir+'/'+r.from+'-'+(back?'west':'east')+'-'+(r.grove?'market':'city')+'.jpg',quality:93});
       assert.equal(now.id,r.id);assert.equal(now.step,last.step);assert.equal(now.clothVersion,1);
       assert(Math.hypot(now.x-9481.1,now.z-2639.1)<.03);
       assert.deepEqual(now.visitedStops,last.visitedStops)
     }
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,'four retired road saves moved to the sidewalk')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
