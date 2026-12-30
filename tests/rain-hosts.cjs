// Check both screen orientations at every junction, using only public UI.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/start-umbrellas',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.25});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
 p.setDefaultTimeout(14000);
 const tap=s=>p.locator(s).tap(),name=t=>p.getByRole('button',{name:t,exact:true}).tap();
 const shot=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:91});
 try{
   await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:65000});
   for(const i of [7,4,9,8,5,2,1,0,3,6]){
     await p.locator('.starts button').nth(i).tap();
     await p.selectOption('.destination',i===9?'7':'9');await tap('.depart');await p.waitForSelector('#trail');
     if(i===7){await tap('#climateBtn');await name('여름');await name('20시');await name('이 풍경으로 걷기')}
     await p.waitForTimeout(640);
     const bubble=p.locator('#markers .bubble:not(.walkHello):visible');
     for(const [k,size] of Object.entries({wide,tall})){
       await p.setViewportSize(size);await p.waitForTimeout(330);await shot(k+i);
       const mark=await bubble.first().boundingBox({timeout:2800});
       const x=mark.x+mark.width/2,y=mark.y+mark.height/2;
       const top=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.getAttribute('aria-label'),[x,y]);
       console.log(i,k,Math.round(x),Math.round(y),top);
       assert.match(top,/대화하기/);
       assert(Math.abs(x-size.width/2)>32,'host directly behind walker');
       assert(x>33&&x<size.width-33&&y>22&&y<size.height-22);
       // Speech balloons bob continuously, so tap the actual screen position.
       await p.touchscreen.tap(x,y);await p.waitForSelector('.reply button');
       await p.locator('.reply button').first().tap();await name('산책 계속하기')
     }
     await p.setViewportSize(wide);if(i!==6)await tap('#openMap')
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,'10 hosts, 20 visible tap targets')
 }catch(e){await shot('error').catch(()=>{});console.error(errors,e);throw e}finally{await browser.close()}
})().catch(()=>{process.exitCode=1})
