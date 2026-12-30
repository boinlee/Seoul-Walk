/* Pause after walking the same measured distance on a selected walk.
   Default route Hongdae → Gwanghwamun. Set FROM and TO for other routes,
   or STREET to open a guided local walk by its share key.
   More movement ticks per draw for the local approach, ordinary input during
   each stop. Don't assign world coordinates or change the route guide. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const dir=process.env.SHOTS||'/tmp/west-street';
const marks=(process.env.MARKS||Array.from({length:31},(_,i)=>80+225*i).join(' ')).split(' ').map(Number);
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:1120,height:684}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(25000);
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,1400))});
  await p.route('**/game.js',async req=>{
   const file=await req.fetch();
   const body=(await file.text()).replace('move(dt);updateCamera(dt)',`
    if(window.target&&extra?.following&&!data.tab){
      for(let j=0;j<12;j++){
        if(window.walked>=window.target){
          window.target=0;document.getElementById('trail').click();break
        }
        const {x,z}=pos;
        move(window.target-window.walked<2?.005:.08);
        window.walked+=Math.hypot(pos.x-x,pos.z-z)
      }
    }else move(dt);
    updateCamera(dt)`);
   await req.fulfill({response:file,body:body+'\nwindow.walked=0;window.clockAt=opt=>Object.assign(time,{mode:"fixed",...opt});window.sample=()=>[pos.x,pos.z,yaw,extra.road,renderer.info.render.calls,renderer.info.render.triangles,renderer.info.memory.geometries,renderer.info.memory.textures]' })
  });
  const shoot=async name=>p.screenshot({path:dir+'/'+name+'.jpg',quality:93});
  const street=process.env.STREET;
  await p.goto('http://127.0.0.1:8945/?'+(street?'street='+encodeURIComponent(street):'map=seoul'));await p.waitForSelector('#loader',{state:'hidden',timeout:55000});
  await p.evaluate(opt=>window.clockAt(opt),{minutes:Number(process.env.MINUTES||1068),weather:Number(process.env.WEATHER||0),season:Number(process.env.SEASON||2)});
  if(!street){
    await p.locator('.starts button').nth(Number(process.env.FROM||7)).click();
    await p.locator('.course').filter({hasText:process.env.TO||'광화문'}).click();
  }
  if(process.env.BIKE){
    await p.waitForTimeout(550);await shoot('dock');
    await p.getByRole('button',{name:'자전거 빌리기',exact:true}).click();
    await p.getByRole('button',{name:new RegExp(process.env.BIKE+'.*까지 타기')}).click()
  }else{await p.waitForSelector('#trail');await p.click('#runBtn')}
  await p.waitForSelector('#trail');await p.waitForTimeout(480);
  if(process.env.DIRECT==='1'){
    await p.click('#openMap');
    if(!await p.locator('.wayStops').isVisible())await p.getByRole('button',{name:'코스 전체',exact:true}).click();
    await p.selectOption('.wayStops','');await p.getByRole('button',{name:'계속 걷기',exact:true}).click()
  }
  for(const mark of marks){
    await p.evaluate(m=>window.target=m,mark);await p.click('#trail');
    await p.waitForFunction(()=>!window.target,null,{timeout:140000});await p.waitForTimeout(590);
    const [distance,...sample]=await p.evaluate(()=>[window.walked,...window.sample()]);
    assert(Math.abs(distance-mark)<.1);console.log(mark,...sample);await shoot(mark);
    if(process.env.NORTH==='1'){
      const dx=Math.round(Math.atan2(Math.sin(-sample[2]),Math.cos(-sample[2]))/.0058);
      const drag=async(d,h)=>{
        await p.mouse.move(510,322);await p.mouse.down();
        await p.mouse.move(510+d,322+h,{steps:11});await p.mouse.up();await p.waitForTimeout(420)
      };
      await drag(dx,46);await shoot(mark+'-north');await drag(-dx,-46)
    }
  }
  assert.deepEqual(errors,[]);console.log('PASS · measured walk')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
