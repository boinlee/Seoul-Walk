// Control the particle positions in a local test response, leaving the game and shader files untouched.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const dir=process.env.SHOTS||'/tmp/weather-portrait';fs.mkdirSync(dir,{recursive:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,600))});
 const button=name=>p.getByRole('button',{name,exact:true}).tap();
 // Force only the weather particles into the same view-space pattern on both builds.
 await p.route('**/game.js',async route=>{
  const f=await route.fetch();let s=await f.text();
  s=s.replace('const step=Math.floor(time.minutes/4);',`
    if(window.fixture&&room==='real'){
      time.weather=window.fixture-1;
      const m=roomScene.children.find(o=>o.visible&&o.frustumCulled===false&&(o.isPoints||o.isLineSegments)&&[255,1190,3040].includes(o.geometry.attributes.position.count));
      if(m){
        const a=m.geometry.attributes.position;let j=0;
        camera.updateMatrixWorld();
        for(const [x,y,d] of [[0,.22,.29],[-.55,.04,1.48],[.61,-.37,1.97],[-.658,.408,2.91],[.67,.52,3.54],[-.68,-.37,3.4],[.83,.24,4.7]]){
          const v=V(x*d/camera.projectionMatrix.elements[0],y*d/camera.projectionMatrix.elements[5],-d).applyMatrix4(camera.matrixWorld).sub(m.position);
          a.setXYZ(j++,v.x,v.y,v.z);
          if(m.isLineSegments)a.setXYZ(j++,v.x+.056,v.y+.32,v.z)
        }
        m.geometry.setDrawRange(0,j);a.needsUpdate=true;window.pattern=a.count
      }
    }
    const step=Math.floor(time.minutes/4);`);
  await route.fulfill({response:f,body:s})
 });
 await p.goto((process.env.BASE_URL||'http://127.0.0.1:8945/')+'?street=catrecord');await p.waitForSelector('#osmCredit');await p.waitForSelector('#loader',{state:'hidden'});
 await p.tap('#climateBtn');await button('18시');await button('이 풍경으로 걷기');
 await button('강의실 레코드 구경하기');await button('새벽 고양이');await button('산책 계속하기');await p.tap('#openMenu');
 await button('내 인형 상자');await button('인형 안고 찍기');
 for(const [i,k,n] of [[1,'leaf',255],[3,'snow',1190],[2,'rain',3040]]){
   await p.evaluate(i=>{window.fixture=i},i);await p.waitForFunction(n=>window.pattern===n,n,{timeout:12000});
   await p.waitForTimeout(620);await p.screenshot({path:dir+'/'+k+'.jpg',quality:94});console.log('PASS',k)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
