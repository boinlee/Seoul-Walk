// Hold back one dependency in an isolated browser, then retry through the
// actual loader. A failed import must not reset the walker's old diary.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/module-load';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
   const p=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:50000});
   const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
   const open=url+'?street=breadtrain';
   await p.goto(open);await ready();await p.getByText('빵열차에 빵 싣기',{exact:true}).tap();
   await p.getByRole('button',{name:'단팥빵',exact:true}).tap();
   await p.getByText('승차권 받고 사진 찍기',{exact:true}).tap();
   await p.waitForSelector('#shutter');await p.locator('#exitPhoto').tap();
   assert.deepEqual((await saved()).breadPasses,[0]);
   for(const broken of ['offline','mixed']){
     await p.route('**/districts/namwalk.js',r=>broken==='offline'?r.abort('failed'):r.fulfill({contentType:'text/javascript',body:'export const outdated=true;'}),{times:1});
     await p.reload();
     const retry=p.getByRole('button',{name:'다시 불러오기',exact:true});
     await retry.waitFor({timeout:18000});await p.screenshot({path:dir+'/'+broken+'.jpg'});
     assert.deepEqual((await saved()).breadPasses,[0]);
     await retry.tap();await ready();await p.waitForSelector('#nearby');
     assert.equal(p.url(),open);assert.deepEqual((await saved()).breadPasses,[0]);
   }
   await p.screenshot({path:dir+'/back.jpg'});assert.deepEqual(errors,[]);
   console.log('PASS',url,'missing module and incompatible module, retry, same share link and ticket')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
