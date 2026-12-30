/* Real keyboard walk from four merchants and a bridge viewpoint. No modifications to the game. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/mapo-pc',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(20000);
 const shot=n=>p.screenshot({path:dir+'/'+n+'.jpg',quality:94});
 const click=t=>p.getByRole('button',{name:t,exact:true}).click();
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 try{
   await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
   const select=async(title,area)=>{
     if(!await p.locator('.starts').isVisible())await p.keyboard.press('m');
     await p.locator('.starts button').nth(area).click();
     await click(title);await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForTimeout(790)
   };
   for(const [area,start,owner,gift,key] of [
     [7,'상수 음반 골목','윤재','상수 음반 책갈피','sangsu'],
     [7,'독막로 찻집 거리','보라','독막로 꽃차','dokmak'],
     [6,'여의도 소풍길','하나','한강 소풍 바구니','lawn'],
     [6,'한강 야시장','단우','달걀 한강 라면','night']
   ]){
     await select(start,area);
     await p.click('#climateBtn');await click(key==='night'?'20시':'18시');await click('이 풍경으로 걷기');
     await p.waitForTimeout(600);await shot(key+'-street');
     // The first prompt can belong to a passing neighbour. Only stop at the counter.
     const label={sangsu:'음반',dokmak:'다실',lawn:'소풍 바구니',night:'한강 라면'}[key]+' 구경하기';
     await p.keyboard.down('w');
     try{await p.getByRole('button',{name:label,exact:true}).waitFor({timeout:6400})}
     finally{await p.keyboard.up('w')}
     await shot(key);await p.keyboard.press('e');await p.waitForSelector('.dialog');
     assert.equal((await p.locator('#modalTitle').innerText()).split('\n')[0],owner);
     await shot(key+'-dialog');await click(gift);await shot(key+'-receipt');await click('같이 사진 찍기');
     await p.waitForTimeout(680);await shot(key+'-pose');
     await p.locator('#shutter').click();await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(owner+' · '+gift));
     await click('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await p.locator('#exitPhoto').click();
     assert((await saved()).collection.includes(gift));console.log(key,(await saved()).realLast)
   }
   await select('서강대교 북단',6);await p.keyboard.down('w');
   await p.waitForSelector('#nearby.bridgeView',{timeout:7200});await p.keyboard.up('w');
   await click('한강 사진 찍기');await p.waitForTimeout(850);await shot('bridge');
   await p.keyboard.press('p');
   assert.deepEqual((await saved()).realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'four shop walks, conversations, mementos and portraits, bridge walk')
 }catch(e){await shot('error');console.error(errors,(await saved())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
