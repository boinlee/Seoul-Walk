/* Touch-only check of both the shutter preview and saved album view. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-landscape';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1.35});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(22000);
  const tap=s=>p.locator(s).tap(),text=s=>p.getByText(s,{exact:true}).tap();
  async function check(key,width,height){
    await p.setViewportSize({width,height});await p.waitForTimeout(340);
    const size=await p.locator('#modal').evaluate(el=>[el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth]);
    await p.screenshot({path:dir+'/'+key+'-'+width+'.jpg',quality:94});
    console.log(key,width,height,size);
    if(!process.env.BASELINE)assert(size.every(n=>n<=1),'clipped action or picture')
  }
  await p.goto(url+'?street=hongdae');await p.waitForSelector('#loader',{state:'hidden',timeout:55000});
  await p.waitForSelector('#osmCredit');await tap('#openPhoto');await tap('#shutter');await p.waitForSelector('#shot');
  for(const [w,h] of [[844,390],[667,375],[568,320],[390,844]])await check('preview',w,h);
  await text('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await tap('#exitPhoto');
  await tap('#openMenu');await text('여행 앨범');await tap('.albumGrid button');await p.waitForSelector('#shot');
  for(const [w,h] of [[844,390],[568,320]])await check('album',w,h);
  await text('목록으로');await p.waitForSelector('.albumGrid button');assert.deepEqual(errors,[]);
  console.log('PASS ·',url,'touch capture, rotate, save, review, return to list')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
