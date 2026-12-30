/* Check the atlas location against the selected departure. No location overrides. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/seoul-labels';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const pc=!!process.env.PC,tall={width:390,height:844};
 const p=await browser.newPage({viewport:pc?{width:1440,height:844}:tall,hasTouch:!pc,isMobile:!pc,deviceScaleFactor:pc?1:1.6});
 p.setDefaultTimeout(17000);
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const shot=async n=>{await p.waitForTimeout(470);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const hit=pc?'click':'tap',tap=s=>p.locator(s)[hit](),name=t=>p.getByRole('button',{name:t,exact:true})[hit]();
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:60000});
 try{
   const group=process.env.GROUP||'east';
   const walks=group==='west'?[['foxwalk','왕십리 시계탑'],['starfox','왕십리 별빛정원'],['foxeight','왕십리역 8번 출구']]:
     [['haengwalkback','행당동'],['haengwalk','왕십리역 8번 출구'],['campuswalk','행당동']];
   for(const [key,label] of walks){
     await p.goto(url+'?street='+key);await ready();await p.waitForSelector('#osmCredit',{timeout:60000});
     await tap('#openMap');await p.waitForSelector('button.streetChoice');
     await shot(key);
     const text=await p.locator('#content small').first().textContent();
     assert(text.startsWith('● 내 위치  ·  '+label),text);
     console.log(key,text);
     await name('계속 걷기')
   }
   assert.deepEqual(errors,[]);console.log('PASS',url,group)
 }catch(e){await shot('error');console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
