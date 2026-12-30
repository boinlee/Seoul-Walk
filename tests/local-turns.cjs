// Use only the public touch controls and check actual saved positions on each join.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/',dir=process.env.SHOTS||'/tmp/turns';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const before=!!process.env.BASELINE;
 const browser=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const wide={width:844,height:390},tall={width:390,height:844};
 const p=await browser.newPage({viewport:wide,hasTouch:true,isMobile:true,deviceScaleFactor:1.45});
 p.setDefaultTimeout(19000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const tap=sel=>p.locator(sel).tap(),name=text=>p.getByRole('button',{name:text,exact:true}).tap();
 const shot=async key=>{await p.waitForTimeout(400);await p.screenshot({path:dir+'/'+key+'.jpg',quality:92})};
 const diary=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')));
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:89000});
 const begin=async key=>{
   await p.goto(url+'?street='+key);await ready();await p.waitForSelector('#trail');
   assert.equal((await diary()).realLast.id,key)
 };
 async function join(key,destination,id){
   await tap('#openMap');
   const link=p.locator('.continuations button').filter({hasText:destination+' 방면'});
   if(before){await shot(key);console.log(key,'before',await link.count());return}
   await link.waitFor();await link.scrollIntoViewIfNeeded();await shot(key);
   const a=(await diary()).realLast;assert(!a.id);
   await link.tap();await p.waitForSelector('#trail');
   const b=(await diary()).realLast;assert.equal(b.id,id);
   assert(Math.hypot(a.x-b.x,a.z-b.z)<.01);
   if(id==='aquarium')assert.equal(b.step,process.env.CORNER?2:1);
   console.log('PASS',key,id,b.x,b.z)
 }
 try{
   if(process.env.LONG){
     // Optional local simulation. Repeat normal guide ticks between frames,
     // without assigning positions, skipping route vertices or changing saves.
     if(process.env.FAST){
       assert(['localhost','127.0.0.1'].includes(new URL(url).hostname));
       await p.route('**/game.js',async req=>{
         const response=await req.fetch(),code=await response.text();
         assert(code.includes('move(dt);updateCamera(dt)'));
         const body=code.replace('move(dt);updateCamera(dt)',
           'for(let i=0;i<7&&extra?.following&&!data.tab;i++)move(.055);move(dt);updateCamera(dt)');
         await req.fulfill({response,body})
       })
     }
     const routes=[
       ['aquariumback','자양로','aquarium'],['aquarium','성수역','aquariumback'],
       ['yeonnam','홍대','yeonnamback'],['jungnangback','뚝섬역','jungnang'],
       ['threadwalk','이대 옷장길','threadwalkback']
     ];
     for(const [id,destination,next] of routes){
       if(!process.env.LONG.split(',').includes(id))continue;
       await begin(id);
       if(id==='threadwalk'){
         await tap('#openMap');if(!await p.locator('.wayStops').isVisible())await name('코스 전체');
         await p.selectOption('.wayStops','');await name('계속 걷기')
       }
       if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
       await tap('#trail');await p.waitForSelector('#trail',{state:'hidden',timeout:process.env.FAST?75000:390000});
       await shot(id+'-arrival');await join(id+'-join',destination,next)
     }
   }else if(!process.env.SIDE){
     await begin('donuimun');
     if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
     for(const [id,destination,next,title] of [['donuimun','돈의문 골목','donuimunback','서대문 사진관'],['donuimunback','서울 전차 381호','tramwalk','돈의문 골목']]){
       await tap('#trail');await p.waitForTimeout(4100);await shot(id+'-walk');
       await p.waitForSelector('#trail',{state:'hidden',timeout:30000});await shot(id+'-arrival');
       assert((await diary()).collection.some(v=>v.includes(' → '+title+' · 돈의문 산책 도장')));
       await join(id+'-join',destination,next);if(before)break;
       if(next==='donuimunback'){
         await p.goto(url+'?map=seoul');await ready();await p.getByText(/마지막 위치에서 이어 걷기/).tap();
         await p.waitForSelector('#trail');assert.equal((await diary()).realLast.id,next);
         if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn')
       }
     }
   }else{
     const starts=process.env.CORNER?[['aquarium','자양로']]:[['yeonnamback','홍대'],['threadwalkback','이대 옷장길'],['aquariumback','성수역'],['jungnang','뚝섬역'],['threadwalk','북아현 팝업북'],['yeonnam','동진시장']];
     for(const [i,[id,label]] of starts.entries()){
       await p.setViewportSize(i%2?wide:tall);await begin(id);
       await tap('#openMap');await name('안내 종료');await join(id,label,id);
       if(!before){await tap('#trail');await p.waitForTimeout(1300);await shot(id+'-walk')}
     }
   }
   assert.deepEqual(errors,[])
 }catch(e){console.log(errors,(await diary())?.realLast);await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
