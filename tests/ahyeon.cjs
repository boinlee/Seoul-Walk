/* Real keyboard walk from three marked byways. No modifications to the game. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/ahyeon-pc',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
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
   const select=async title=>{
     if(!await p.locator('.starts').isVisible())await p.keyboard.press('m');
     await p.locator('.starts button').nth(7).click();
     await click(title);await p.waitForSelector('#overlay',{state:'hidden'});await p.waitForTimeout(790)
   };
   for(const [start,owner,gift,key] of [['이대 앞 옷장길','나리','배꽃 리본','ewha'],['북아현 예술 골목','유진','북아현 창문 그림','studio']]){
     await select(start);await shot(key+'-street');
     await p.keyboard.down('w');await p.locator('#nearby.market').filter({hasText:key==='ewha'?'리본':'수채화'}).waitFor({timeout:10000});await p.keyboard.up('w');
     await shot(key);await p.keyboard.press('e');await p.waitForSelector('.dialog');
     assert.equal((await p.locator('#modalTitle').innerText()).split('\n')[0],owner);
     await shot(key+'-dialog');await click(gift);await shot(key+'-receipt');await click('같이 사진 찍기');
     await p.waitForTimeout(680);await shot(key+'-pose');
     await p.locator('#shutter').click();await p.waitForSelector('#shot');
     assert((await p.locator('#modalTitle').innerText()).includes(owner+' · '+gift));
     await click('앨범에 담기');await p.waitForSelector('#overlay',{state:'hidden'});await p.locator('#exitPhoto').click();
     assert((await saved()).collection.includes(gift));
     const last=(await saved()).realLast;
     assert.equal(last.yaw,key==='ewha'?-1.528:-1.199);
     console.log(key,last)
   }
   await select('홍대 레드로드');await shot('redroad');
   await p.keyboard.down('w');await p.waitForTimeout(2100);await p.keyboard.up('w');
   await click('거리 공연 보기');await click('기타 연주 듣기');
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('wander.v2')).collection.includes('레드로드 공연 티켓'));
   await p.waitForTimeout(2790);await shot('show');
   await p.keyboard.down('s');await p.waitForSelector('#nearby.bridgeView',{state:'hidden'});await p.keyboard.up('s');
   await select('홍대 레드로드');await click('거리 공연 보기');await p.getByRole('button',{name:'기타 연주 듣기'}).waitFor();
   assert.deepEqual((await saved()).realCourses,[]);assert.deepEqual(errors,[]);
   console.log('PASS',url,'two shops, keyboard approach, stage, leave, return without sound or stamp')
 }catch(e){await shot('error');console.error(errors,(await saved())?.realLast);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
