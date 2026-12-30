/* Compare the same stopping points on a localhost snapshot and a local build.
   Only increase the number of movement ticks. Do not use this to measure FPS. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.SHOTS||'/tmp/seoul-render',url=process.env.BASE_URL||'http://127.0.0.1:8945/';
assert(['localhost','127.0.0.1'].includes(new URL(url).hostname));
fs.mkdirSync(dir,{recursive:true});
const mountain=process.env.NAMSAN==='1';
const night=mountain?[167,680,1470,184,873,1310,1730,2450,3515,4130,4560,4695,4753]:
  [274,927,1210,2140,309,1310,17,625,40,1350,4162,4391];
const walks=mountain?[
  [3,'한강',[23,167,435,680,990,1290,1470,1580]],
  [5,'남산',[36,184,353,515,723,873,1050,1310,1480,1730,1764,1986,2150,2286,2450,2626,2840,2886,3229,3250,3515,3586,3830,3925,4090,4130,4350,4486,4560,4645,4695,4730,4753]]
]:[
  [5,'성수',[40,274,508,927,976,1210,1940,2140,3316]],
  [7,'광화문',[103,309,515,1110,1310,1595,1751,1854]],
  [0,'익선동',[17,93,235,625,1230]],
  [8,'잠실',[40,201,506,1350,1414,3720,4162,4391,5520]]
];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const portrait={width:390,height:844},wide={width:844,height:390};
 const p=await browser.newPage({viewport:wide,isMobile:true,hasTouch:true,deviceScaleFactor:1.35});
 const tap=s=>p.locator(s).tap();
 const shot=key=>p.screenshot({path:dir+'/'+key+'.jpg',quality:95});
 const errors=[],measurements=[];
 try{
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,255))});
  await p.route('**/game.js',async r=>{
    const res=await r.fetch();
    const code=(await res.text()).replace('move(dt);updateCamera(dt)',`
      if(window.mark&&extra?.following&&!data.tab){
        for(let i=0;i<${mountain?18:12};i++){
          if(window.walked>=window.mark){
            window.mark=0;document.getElementById('trail').click();break
          }
          const {x,z}=pos;move(window.mark-window.walked<2?.008:.08);
          window.walked+=Math.hypot(pos.x-x,pos.z-z)
        }
      }else move(dt);
      updateCamera(dt)`);
    await r.fulfill({response:res,body:code+`
      window.obstructions=()=>{
        const ray=new T.Raycaster();ray.camera=camera;ray.near=.05;
        return [.52,.97,1.46].filter(y=>{
          const to=pos.clone().add(new T.Vector3(0,y,0)).sub(camera.position);
          ray.far=to.length()-.52;ray.set(camera.position,to.normalize());
          return ray.intersectObjects(extra.scene.children,true).some(({object:o})=>{
            const m=o.material;
            return o.isMesh&&(m?.isMeshLambertMaterial||m?.isMeshBasicMaterial)&&
              !m.transparent&&m.userData.foliage===undefined
          })
        })
      };
      window.measure=()=>{
        const signs=new Set();
        let sprites=0,faces=0;
        extra.scene.traverse(m=>{
          if(m.isSprite)sprites++;
          const mat=m.material;
          if(mat?.isMeshBasicMaterial&&mat.map?.isCanvasTexture&&mat.alphaTest===.19){
            signs.add(mat.map);
            faces+=m.isInstancedMesh?m.count:m.geometry.index.count/6
          }
        });
        let pixels=0;
        for(const m of signs)pixels+=m.image.width*m.image.height;
        const {render,memory}=renderer.info;
        return {x:pos.x,z:pos.z,angle:yaw,calls:render.calls,textures:memory.textures,
          geometries:memory.geometries,sprites,faces,maps:signs.size,pixels,cells:extra.counts}
      };
      window.setTime=m=>Object.assign(time,{mode:'fixed',minutes:m,weather:0,season:2});
      window.walked=0`})
  });
  await p.goto(url+'?map=seoul');await p.waitForSelector('#loader',{state:'hidden',timeout:60000});
  for(const [from,to,marks] of walks){
    if(process.env.FROM&&!process.env.FROM.split(' ').includes(String(from)))continue;
    if(!await p.locator('.starts').isVisible())await tap('#openMap');
    await p.locator('.starts button').nth(from).tap();await p.locator('.course').filter({hasText:to}).tap();
    await p.waitForSelector('#trail');await p.evaluate(()=>{window.walked=0});
    if(await p.locator('#runBtn').getAttribute('aria-pressed')!=='true')await tap('#runBtn');
    if(from===0&&process.env.PAUSE_TEST)marks.splice(1,0,90);
    for(const mark of marks){
      await p.evaluate(([n,time])=>{window.mark=n;window.setTime(time)},[mark,night.includes(mark)?1310:1068]);
      await tap('#trail');await p.waitForFunction(()=>!window.mark,null,{timeout:110000});
      await p.waitForTimeout(mountain?450:810);
      const stats=await p.evaluate(()=>window.measure());
      assert(Math.abs((await p.evaluate(()=>window.walked))-mark)<.1);
      measurements.push({from,mark,...stats});
      console.log(from,mark,stats.calls,stats.textures,stats.maps,stats.pixels,stats.faces,stats.sprites,stats.geometries);
      await shot(mountain?from+'-'+to+'-'+mark:from+'-'+mark);
      if(mountain&&!process.env.BASELINE){
        const hidden=await p.evaluate(()=>window.obstructions());
        assert(!hidden.includes(.97)&&!hidden.includes(1.46),'Camera blocked at '+from+' / '+mark)
      }
      if(from===0&&mark===93&&!process.env.BASELINE){
        assert(Math.hypot(stats.x-7544.98,stats.z-830.44)<.15,'Skipped the turn on 북촌로12길');
        assert.deepEqual(await p.evaluate(()=>window.obstructions()),[],'Blocked view on 북촌로12길')
      }
      if(!mountain&&[274,976,1310,17,93,4391].includes(mark)){
        await p.setViewportSize(portrait);await p.waitForTimeout(320);await shot(from+'-'+mark+'-p');
        await p.setViewportSize(wide)
      }
    }
  }
  fs.writeFileSync(dir+'/stats.json',JSON.stringify(measurements,null,2));
  assert.deepEqual(errors,[]);console.log('PASS · mobile street rendering',measurements.length)
 }catch(e){await shot('error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
