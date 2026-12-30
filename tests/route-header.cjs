const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const dir=process.env.SHOTS||'/tmp/route-header';fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:1120,height:684}});
  await p.goto((process.env.BASE_URL||'http://127.0.0.1:8945/')+'?street=tramwalk');await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
  await p.waitForSelector('#trail');
  await p.keyboard.down('w');await p.waitForTimeout(810);await p.keyboard.up('w');await p.waitForTimeout(1050);
  for(const [width,height] of [[1120,684],[1440,900],[960,610],[761,580],[844,390],[740,360],[667,375],[570,320],[390,844],[320,640]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(270);
    const result=await p.evaluate(()=>{
      const [a,b,c]=['#where','#trail','nav'].map(s=>document.querySelector(s).getBoundingClientRect());
      const apart=(l,r)=>l.right<=r.left||l.bottom<=r.top||r.bottom<=l.top;
      return {district:document.querySelector('#district').innerText,clear:apart(a,b)&&apart(b,c)&&apart(a,c),edges:[a.right,b.left,b.right,c.left]}
    });
    console.log(width,result);await p.screenshot({path:dir+'/'+width+'.jpg',quality:92});assert(result.clear)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
