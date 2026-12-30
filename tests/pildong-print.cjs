// Check the desktop keyboard flow and render every combination using the game artist.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/pd-pc',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000);
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
  const button=name=>p.getByRole('button',{name,exact:true}).click();
  await p.goto(url+'?street=boriink');await p.waitForSelector('#osmCredit',{timeout:90000});
  const read=async()=>{
    await p.keyboard.press('m');await p.waitForSelector('#modal');
    const v=(await saved()).realLast;await p.keyboard.press('Escape');await p.waitForSelector('#modal',{state:'hidden'});return v
  };
  const a=await read();
  await p.keyboard.down('w');await p.waitForTimeout(274);await p.keyboard.up('w');
  const b=await read(),distance=Math.hypot(b.x-a.x,b.z-a.z);assert(distance>.26);
  await p.keyboard.press('e');await button('하늘색 봉투');
  await p.screenshot({path:dir+'/preview.jpg',quality:93});await p.keyboard.press('Escape');
  assert(!(await saved()).bori);
  await p.keyboard.press('e');await button('귤빛 봉투');await button('이 장면 담기');await button('산책 계속하기');
  assert.equal((await saved()).bori[0],0);
  await p.keyboard.press('e');await button('하늘색 봉투');await button('이 장면으로 저장');
  assert.equal((await saved()).bori[0],1);
  await button('그림책 펼치기');await p.screenshot({path:dir+'/partial.jpg',quality:93});
  const total=await p.evaluate(async()=>{
    const {page}=await import('./districts/boriprint.js');
    const canvas=document.createElement('canvas'),images=new Set();
    for(let code=0;code<64;code++){
      page(canvas,Array.from({length:6},(_,i)=>(code>>i)&1));
      if(canvas.width!==1380||canvas.height!==1824)throw Error('unexpected JPEG size');
      images.add(canvas.toDataURL('image/jpeg',.72))
    }
    return images.size
  });
  assert.equal(total,64);assert.deepEqual(errors,[]);
  console.log('PASS',url,'desktop W/M/E,',distance.toFixed(2),'m, dismiss, save and edit,',total,'distinct 1380 × 1824 pages')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
