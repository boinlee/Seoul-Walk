// Seed old saves in an isolated browser. These are compatibility fixtures,
// separate from the continuous cloth-walk.cjs and bangsan-walk.cjs runs.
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
   const jong=!!process.env.JONG,nam=!!process.env.NAM;
   const market=!!process.env.MARKET;
   const corners=market?[
     {name:'creek',point:[7565.1,2413.6],old:[7564.4,2416.4],target:[7563.85,2418.75],
       stop:'청계 등불 사진관',version:'marketVersion',shift:0},
     {name:'changgyeong',point:[8658.6,2512.4],old:[8662.65,2522.45],target:[8666.8,2511.65],
       stop:'을지로 전구 골목',version:'marketVersion',shift:0}
   ]:nam?[
     {name:'hangang',point:[6435.1,5271.4],old:[6429.95,5281.35],target:[6436.2,5280.1],
       stop:'남산팔각정',version:'namVersion',shift:0},
     {name:'lane77',point:[6403.6,5294.7],old:[6417.25,5309.45],target:[6406.15,5317.35],
       stop:'남산팔각정',version:'namVersion',shift:0},
     {name:'wonhyo',point:[6247,5361.9],old:[6246.45,5376.3],target:[6239.5,5365.6],
       stop:'남영역 철길',version:'namVersion',shift:0}
   ]:jong?[
     {name:'west',end:2,point:[7844.2,2171.8],old:[7834.9,2182.45],target:[7834.7,2172.65],
       stop:'종로 낙관방',version:'jongVersion',shift:0},
     {name:'east',end:5,point:[7902,2168.4],old:[7915.1,2176.3],target:[7914.45,2167.55],
       stop:'종로 낙관방',version:'jongVersion',shift:0},
     {name:'bridge',end:5,point:[7968.4,2432.3],old:[7999.45,2435.35],target:[8000.85,2430.3],
       stop:'종로 낙관방',version:'jongVersion',shift:0}
   ]:[
     {name:'chung',point:[8126.9,2612.2],old:[8155.2,2618.2],target:[8158.3,2610.5],
       stop:'충무로 골목극장',version:'chungVersion',shift:0},
     {name:'ddp',point:[9473.7,2639.5],old:[9482.65,2642.25],target:[9481.1,2639.1],
       stop:'새벽 재봉실',version:'clothVersion',shift:0},
     {name:'eulji',point:[8439.6,2595.3],old:[8535,2594.325],target:[8534.6571,2589.5245],
       stop:'을지로 전구 골목',version:'arcadeVersion',shift:1}
   ];
   for(const c of corners)for(const back of [false,true]){
     const trips=c.name==='creek'?[connect(courses,...(back?[9,7]:[7,9]))]:nam?[connect(courses,...(back?[6,3]:[3,6]))]:jong?[connect(courses,...(back?[c.end,4]:[4,c.end]))]:
       [connect(courses,...(back?[9,7]:[7,9])),restoreRoute(courses,{from:5,id:back?'bangsanback':'bangsan'})];
     for(const r of trips){
       const i=r.points.findIndex(([x,z])=>x===c.point[0]&&z===c.point[1]);
       const added=(c.name==='creek'?back:!back)&&r.legs.some(l=>l.id==='2-5')?3:0;
       const step=i+(back?0:1)-added;
       const last={from:r.from,id:r.id,x:c.old[0],z:c.old[1],yaw:back?1.54:-1.54,pitch:.04,step,
         visitedStops:[c.stop],plazaVersion:1};
       // Insert the fixture after the previous page's normal save-on-hide.
       const key=c.name+'-'+String(back)+'-'+r.id;
       await p.addInitScript(({key,fixture})=>{
         if(location.hash.slice(1)===key)localStorage.setItem('wander.v2',JSON.stringify(fixture))
       },{key,fixture:{...original,realLast:last}});
       await p.goto(url+'?map=seoul&fixture='+encodeURIComponent(key)+'#'+key);await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();await p.waitForSelector('#trail');
       await p.waitForTimeout(750);
       const now=await p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
       console.log(r.id,last.step,now.step,now.x,now.z);
       await p.screenshot({path:dir+'/'+c.name+'-'+r.from+'-'+(back?'west':'east')+'-'+(r.grove?'market':'city')+'.jpg',quality:93});
       assert.equal(now.id,r.id);assert.equal(now.step,last.step+added+(back?-1:1)*c.shift);assert.equal(now[c.version],1);
       assert(Math.hypot(now.x-c.target[0],now.z-c.target[1])<.03);
       assert.deepEqual(now.visitedStops,last.visitedStops)
     }
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,nam||jong||market?6:12,'retired road saves moved to the sidewalk')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
