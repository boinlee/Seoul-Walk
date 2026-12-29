/* Follow two courses in real time. Use the first subway exit to change
   districts, then board from a covered stop on the way to Euljiro. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/walk-ride';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1.35});
 const shot=async n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:94});
 try{
  p.setDefaultTimeout(17000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const tap=s=>p.locator(s).tap(),text=t=>p.getByRole('button',{name:t,exact:true}).tap();
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
  await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:55000});
  for(const [id,direction,kind,to,key] of [[9,'성수','지하철','청계천','subway'],[2,'을지로','버스','홍대','bus']]){
    if(!await p.locator('.starts').isVisible())await tap('#openMap');
    await p.locator('.starts button').nth(id).tap();await p.locator('.course').filter({hasText:direction}).tap();
    await p.waitForSelector('#trail');if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
    await tap('#trail');
    await p.waitForSelector('#nearby.transit',{timeout:48000});await shot(key+'-approach');await tap('#nearby.transit');
    const title=await p.locator('#modalTitle').innerText();console.log(key,title);
    assert.match(title,id===9?/지하철 2-3번 출구/:/을지로2가/);
    await text('계속 걷기');assert.match(await p.locator('#follow').innerText(),/따라 걷기/);
    await p.waitForTimeout(540);await shot(key);await tap('#openMap');await shot(key+'-map');await tap('#exit');
    await p.keyboard.press('e');await p.waitForSelector('.boarding');await text(to);await shot(key+'-board');
    await text(to+'에서 내리기');await p.waitForSelector('#overlay',{state:'hidden',timeout:35000});
    await p.waitForFunction(to=>document.querySelector('#district').innerText.includes(to),to);
    const d=await saved();assert(d.collection.includes(to+'행 '+kind+' 승차권'));assert(!d.realLast.id);
    assert.deepEqual(d.realCourses,[])
  }
  assert.deepEqual(errors,[]);console.log('PASS ·',url,'real-time exit and shelter, keyboard and touch, two tickets')
 }catch(e){await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
