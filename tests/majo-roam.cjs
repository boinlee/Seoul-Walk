// Chromium input only. Route vertices serve as targets, never as writes to
// game state. Opening the map refreshes the game's own last-position save.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const dir=process.env.SHOTS||'/tmp/majo-roam',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox','--enable-precise-memory-info','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  const records=!!process.env.RECORDS,campus=!!process.env.CAMPUS,lamps=!!process.env.LAMPS,rail=!!process.env.RAIL,post=!!process.env.POST,river=records||campus||!!process.env.REEDS||post||rail||lamps,pc=!!process.env.PC,hit=pc?'click':'tap',width=pc?1280:844,height=pc?720:390;
  const p=await browser.newPage({viewport:{width,height},hasTouch:!pc,isMobile:!pc,deviceScaleFactor:pc?1:1.5});
  p.setDefaultTimeout(21000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const shot=async n=>{await p.waitForTimeout(380);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
  const press=s=>p.locator(s)[hit](),button=t=>p.getByRole('button',{name:t,exact:true})[hit]();
  const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
  const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:90000});
  try{
    const {stage}=await import('../site/dist/districts/majopath.js');
    const {restoreRoute}=await import('../site/dist/courseplan.js');
    const {courses}=JSON.parse(fs.readFileSync(__dirname+'/../site/dist/assets/seoul/courses.json'));
    const route=river?(records?'easttoy':campus?'campuswalk':lamps?'lanternwalk':rail?'railwalk':post?'postwalk':'reedwalk')+(process.env.REVERSE?'back':''):'haengwalk';
    const {points}=restoreRoute(courses,{from:campus?5:records||lamps?7:river?8:5,id:route});
    const cdp=await p.context().newCDPSession(p);
    const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,id:0,radiusX:2,radiusY:2}]});
    await p.goto(url+'?street='+(river?route:'paperstage'));await ready();await p.waitForSelector('#osmCredit');
    await press('#climateBtn');await button((process.env.HOUR||18)+'시');
    if(process.env.RAIN)await button('비');
    if(process.env.SNOW){await button('겨울');await button('눈')}
    await button('이 풍경으로 걷기');await press('#runBtn');
    async function here(){
      await press('#openMap');await p.getByRole('button',{name:'계속 걷기',exact:true}).waitFor();
      const v=(await diary()).realLast;await button('계속 걷기');return v
    }
    let pos=await here(),covered=0;
    const turn=async angle=>{
      const dx=Math.atan2(Math.sin(angle-pos.yaw),Math.cos(angle-pos.yaw))/.0058;
      if(Math.abs(dx)<.75)return;
      const x=(width-dx)*.5,y=height*.447;
      if(pc){
        await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:9});await p.mouse.up()
      }else{
        await touch('touchStart',x,y);
        for(let j=1;j<=9;j++)await touch('touchMove',x+dx*j/9,y);
        await touch('touchEnd')
      }
      pos=await here()
    };
    const speed=(await p.locator('#runBtn').getAttribute('aria-pressed'))==='true'?11.2:4.28;
    const pad=pc?null:await p.locator('#joystick').boundingBox();
    const path=river?points.slice(1):process.env.REVERSE?[points[28],points[27],[12430,3474],points[26]]:
      [points[29],[12464,3404.7],...points.slice(30,37)];
    assert.equal(pos.id,river?route:undefined);
    await shot('start');
    // Record only continuous input, excluding map dialogs, snapshots and turns.
    if(process.env.PROFILE)await p.evaluate(()=>{
      const dt=[],heap=[];
      let last=0,active=false,watch=0;
      function frame(now){
        if(active&&last&&now>last){
          dt.push(now-last);
          if(performance.memory&&now>=watch){
            heap.push(Math.round(performance.memory.usedJSHeapSize/1048576));watch=now+5000
          }
        }
        last=active?now:0;
        requestAnimationFrame(frame)
      }
      window.measureWalk=go=>{active=go;last=0};
      window.walkStats=()=>{
        dt.sort((a,b)=>a-b);
        return {frames:dt.length,fps:+(1000*dt.length/dt.reduce((a,b)=>a+b,0)).toFixed(1),
          p95:Math.round(dt[Math.floor(.95*dt.length)]),over100:dt.filter(v=>v>=100).length,heapMiB:heap}
      };
      requestAnimationFrame(frame)
    });
    const itinerary=river?path:[...path,...path.slice(0,-1).reverse(),stage.spot];
    for(const [n,[tx,tz]] of itinerary.entries()){
      for(let j=0;j<7;j++){
        const dx=tx-pos.x,dz=tz-pos.z,d=Math.hypot(dx,dz);
        if(d<.72)break;
        if(pc||!j)await turn(Math.atan2(-dx,-dz));
        const ms=Math.max(28,1000*d/speed-12);
        if(process.env.PROFILE)await p.evaluate(()=>window.measureWalk(true));
        if(pc){
          await p.keyboard.down('w');
          try{await p.waitForTimeout(ms)}finally{await p.keyboard.up('w')}
        }else{
          const x=pad.x+pad.width/2,y=pad.y+pad.height/2,c=Math.cos(pos.yaw),s=Math.sin(pos.yaw);
          await touch('touchStart',x,y);
          await touch('touchMove',x+49*(c*dx-s*dz)/d,y+49*(s*dx+c*dz)/d);
          try{await p.waitForTimeout(ms)}finally{await touch('touchEnd')}
        }
        if(process.env.PROFILE)await p.evaluate(()=>window.measureWalk(false));
        await p.waitForTimeout(128);
        const next=await here();
        covered+=Math.hypot(next.x-pos.x,next.z-pos.z);pos=next;
        console.log(n,j,Math.round(covered),'m',pos.x,pos.z,'gap',Math.hypot(tx-pos.x,tz-pos.z).toFixed(2))
      }
      assert(Math.hypot(tx-pos.x,tz-pos.z)<1.04,'missed turn '+n);await shot('turn-'+n)
    }
    if(river){
      if(process.env.PROFILE)console.log('PROFILE',JSON.stringify(await p.evaluate(()=>window.walkStats())));
      assert(records?covered>749&&covered<789:campus?covered>540&&covered<584:lamps?covered>836&&covered<872:rail?covered>897&&covered<948:post?covered>402&&covered<450:covered>372&&covered<425);
      assert.deepEqual(errors,[]);
      console.log('PASS',url,route,pc?'W + mouse':'touch only',covered.toFixed(1),'m');
      return
    }
    await turn(stage.angle);await shot('return');
    await button(stage.button);await press('.paperAction');await shot('play');await press('#exitPhoto');
    await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/)[hit]();
    await p.waitForSelector('#osmCredit');const end=await here();
    assert(Math.hypot(end.x-pos.x,end.z-pos.z)<.03);assert.equal((await diary()).majoAct,1);
    assert.deepEqual(errors,[]);
    console.log('PASS',url,pc?'W + mouse':'touch only',covered.toFixed(1),'m, theatre return and restored position')
  }catch(e){await shot('error');console.error(errors,(await diary())?.realLast);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
