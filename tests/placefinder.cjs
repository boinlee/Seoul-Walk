// Search, dismiss, and start through the same atlas controls used on phones.
const {checkPreview}=require('./city-length.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/atlas-search',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(16500);
 const tap=s=>p.locator(s).tap(),press=name=>p.getByRole('button',{name,exact:true}).tap();
 const shot=async n=>{await p.waitForTimeout(300);await p.screenshot({path:dir+'/'+n+'.jpg',quality:95})};
 const query=s=>p.locator('.placeFinder input').fill(s);
 const first=p.locator('.placeResult').first();
 const pos=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wander.v2')).realLast);
 const ready=()=>p.waitForSelector('#loader',{state:'hidden',timeout:65000});
 const fits=async()=>{
   const w=await p.evaluate(()=>{const m=document.querySelector('#modal');return m.scrollWidth-m.clientWidth});
   assert(w<=1,'overflow '+w)
 };
 try{
   await p.goto(url+'?map=seoul');await ready();await p.waitForSelector('.findPlaces');
   console.log('Catalogue');
   for(const [width,height] of [[390,844],[844,390],[320,568],[568,320],[1280,760]]){
     await p.setViewportSize({width,height});await shot('map-'+width);await fits();
     await press('장소 찾기');await query('별 동물');await shot('results-'+width);await fits();
     assert.equal(await p.locator('.placeResult').count(),2);
     assert.match(await first.innerText(),/842 m/);
     const gap=await p.evaluate(()=>{
       const trigger=document.querySelector('.findPlaces').getBoundingClientRect(),field=document.querySelector('.placeFinder input').getBoundingClientRect();
       return field.top-trigger.bottom
     });assert(gap>=3,'search field too close to header on '+width);
     await press('지도로 돌아가기')
   }
   await p.setViewportSize({width:390,height:844});await press('장소 찾기');
   await query('');console.log(await p.locator('.placeFinder>small').innerText());
   await tap('.morePlaces');assert.equal(await p.locator('.placeResult').count(),36);
   await query('ㅅㅊ ㄷㅌㄲ ㅇㅂㅅ');assert.match(await first.innerText(),/신촌 달토끼 음반사/);await shot('record-search');
   await query('ㅂㄱㄹ ㅁㄷ');assert.match(await first.innerText(),/행당 별고리 마당/);await shot('ring-search');
   await query('홍대에서 잠실까지');await shot('pair');await tap('.pairPreview');
   assert.equal(await p.locator('.destination').inputValue(),'9');
   await checkPreview(p);
   assert.equal(await p.locator('.wayStops option').count(),122);await shot('preview');
   await press('장소 찾기');await query('잠실 홍대');await tap('.pairPreview');
   assert.equal(await p.locator('.destination').inputValue(),'7');
   assert.match(await p.locator('.tripPath').innerText(),/^잠실.*홍대$/);
   await press('장소 찾기');
   await query('잘못입력한장소');await shot('empty');await press('모두 보기');
   await query('ㄷㅌㄲ');await shot('initials');assert.match(await first.innerText(),/달토끼/);
   await query('충정로');await press('코스');await shot('walks');assert(await p.locator('.placeResult').count()>=3);
   await query('별동물');await first.tap();await p.waitForSelector('#trail',{timeout:55000});
   const a=await pos();assert.equal(a.id,'lanternwalk');await shot('arrival');
   await tap('#openMap');await p.waitForSelector('.starts');await press('장소 찾기');await query('성수');await shot('during');
   await p.keyboard.press('Escape');await p.waitForSelector('.starts');await press('계속 걷기');
   const c=await pos();assert.equal(c.id,a.id);assert.equal(c.stopName,a.stopName);assert(Math.hypot(a.x-c.x,a.z-c.z)<.1);
   await tap('#openMap');await press('장소 찾기');await query('북아현 ㄷㅌㄲ');await press('장소');await first.tap();
   await p.getByRole('button',{name:'달토끼 등불 내리기'}).waitFor({timeout:45000});await shot('rabbit');
   await tap('#openMap');await press('장소 찾기');await query('석촌호수');await press('동네');await first.tap();
   await p.waitForSelector('#overlay',{state:'hidden',timeout:45000});assert.equal((await pos()).from,9);
   await shot('lake');assert.deepEqual(errors,[]);
   console.log('PASS',url,'5 widths, input, initials, filtering, cancel without losing a tour, a course, a photo spot and a district')
 }catch(e){await shot('error');console.error(errors);throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
