/* Real keyboard walk through four shops on the real street map. No modifications to the game. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/east-stores',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   for(const [area,start,owner,action,gift,key] of [
     [5,'신당 떡볶이 골목','연주','떡볶이 담기','신당 치즈 떡볶이','sindang'],
     [5,'행당동 종이 공방','규리','판화 찍기','행당 노을 판화','haengdang'],
     [8,'자양로 꽃집 거리','수빈','꽃다발 묶기','자양 살구 장미','jayang'],
     [8,'잠실대교 북단 도시락집','경호','도시락 싸기','나루 꼬마김밥','naru']
   ]){
     await select(start,area);
     await p.click('#climateBtn');await click(key==='sindang'||key==='naru'?'20시':'18시');await click('이 풍경으로 걷기');
     await p.waitForTimeout(550);await shot(key+'-street');
     // A passing neighbour uses the same button as the shopkeeper.
     // Keep walking until this shop's interaction is actually offered.
     const trade={sindang:'떡볶이',haengdang:'종이 공방',jayang:'꽃다발',naru:'소풍 도시락'}[key];
     await p.keyboard.down('w');
     try{
       await p.waitForFunction(label=>{
         const b=document.getElementById('nearby');
         return !b.hidden&&b.textContent===label
       },trade+' 구경하기',{timeout:7600,polling:'raf'})
     }finally{await p.keyboard.up('w')}
     await shot(key+'-near');await p.keyboard.press('e');await p.waitForSelector('.dialog');
     assert.equal((await p.locator('#modalTitle').innerText()).split('\n')[0],owner);
     await shot(key+'-dialog');await click('가게 안으로 들어가기');await p.getByText('골목으로 나가기').waitFor();
     const outside=(await saved()).realLast;
     assert(outside.x>10000&&outside.z>2000);await p.waitForTimeout(520);await shot(key+'-inside');
     await p.keyboard.down('w');await p.getByText(action,{exact:true}).waitFor({timeout:4300});await p.keyboard.up('w');
     await p.keyboard.press('e');await click(gift);await shot(key+'-receipt');await click('계산대에서 같이 찍기');
     await p.waitForTimeout(450);await shot(key+'-pose');await p.click('#shutter');await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(owner+' · '+gift));
     await click('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await p.click('#exitPhoto');
     assert.equal((await saved()).eastVisits[key].item,gift);
     assert.deepEqual((await saved()).realLast,outside);
     await p.keyboard.press('Escape');await p.waitForSelector('#osmCredit');await p.waitForTimeout(450);
     await shot(key+'-return');const now=(await saved()).realLast;
     assert.equal(now.x,outside.x);assert.equal(now.z,outside.z);assert.equal(now.yaw,outside.yaw);
     console.log(key,now,await p.locator('#district').innerText())
   }
   assert((await saved()).collection.includes('동쪽 네 가게 완주 엽서'));
   await p.click('#openMenu');await click('산책 수첩');await p.getByText(/동쪽 네 가게 산책/).scrollIntoViewIfNeeded();
   await shot('stamps');await click('네 가게 완주 엽서');
   await p.waitForSelector('.card canvas');await shot('postcard');
   assert((await p.locator('#content').innerText()).includes('사진 4장'));
   const src=await p.locator('a[download]').getAttribute('href');
   assert(src.startsWith('data:image/jpeg'));fs.writeFileSync(dir+'/print.jpg',Buffer.from(src.split(',')[1],'base64'));
   await click('산책 수첩으로');await click('여행 앨범');
   await p.waitForFunction(()=>document.querySelectorAll('.albumGrid button').length===4);await shot('album');
   assert.deepEqual((await saved()).realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'4 shops, 4 counters, 4 saved photos, stamps, return to same coordinates')
 }catch(e){await shot('error');console.error(errors,(await saved())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
