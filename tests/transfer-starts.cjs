const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),fs=require('fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/transfer-starts';fs.mkdirSync(dir,{recursive:true});
const url=process.env.BASE_URL||'http://127.0.0.1:8945/';
(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  try{
    for(const [i,key] of ['aquarium','aquariumback','platform','platformback'].entries()){
      const touch=i%2===1;
      const p=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1152,height:704},hasTouch:touch,isMobile:touch,deviceScaleFactor:1.2});
      p.setDefaultTimeout(24000);
      const errors=[];p.on('pageerror',e=>errors.push(e.message));
      const cdp=await p.context().newCDPSession(p);
      const press=s=>p.locator(s)[touch?'tap':'click']();
      const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
      const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
      const snap=t=>p.screenshot({path:dir+'/'+key+'-'+t+'.jpg',quality:95});
      await p.goto(url+'?street='+key);await ready();await p.waitForSelector('#trail');
      await p.waitForTimeout(840);const a=await saved();assert.equal(a.id,key);
      if(touch){
        const rect=await p.locator('#joystick').boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
        const drag=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x,y,id:0}]:[]});
        await drag('touchStart',y);await drag('touchMove',y-44);await p.waitForTimeout(1180);await snap('joystick');await drag('touchEnd')
      }else{await p.keyboard.down('w');await p.waitForTimeout(1270);await snap('keyboard');await p.keyboard.up('w')}
      await press('#trail');await p.waitForTimeout(3500);await press('#trail');await p.waitForTimeout(170);await snap('pause');
      const b=await saved();const d=Math.hypot(b.x-a.x,b.z-a.z);assert(d>15,key+' moved only '+d+' metres');
      await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/)[touch?'tap':'click']();await p.waitForSelector('#trail');
      await p.waitForTimeout(560);await snap('restore');const c=await saved();
      assert(Math.hypot(c.x-b.x,c.z-b.z)<.1);assert.equal(c.id,key);assert.deepEqual(errors,[]);console.log('PASS',key,d.toFixed(1),c.step);
      await p.close()
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
