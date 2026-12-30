// Render the game's real materials at known camera depths in an isolated canvas.
// Do not depend on a particle drifting past the lens by chance during the test.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const url=process.env.BASE_URL||'http://127.0.0.1:8945/';
(async()=>{
  const b=await chromium.launch({args:['--no-sandbox','--enable-gpu','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  try{
    const p=await b.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,540))});
    // Keep the game's import map. The test needs no player, save or game loop.
    await p.route('**/game.js',route=>route.fulfill({contentType:'text/javascript',body:''}));
    await p.goto(url);
    const results=await p.evaluate(async()=>{
      const T=await import('./vendor/three.js'),{precipitation}=await import('./climate.js');
      const renderer=new T.WebGLRenderer({alpha:true}),n=320,rt=new T.WebGLRenderTarget(n,n);
      const camera=new T.PerspectiveCamera(60,1,.065,50),pixels=new Uint8Array(n*n*4);
      renderer.setSize(n,n);renderer.setRenderTarget(rt);renderer.setClearColor(0,0);
      const rows=[];
      for(const mode of ['petals','snow','rain']){
        const scene=new T.Scene(),pos=new T.Vector3(0,0,0);
        const update=precipitation(scene,mode,1),m=scene.children[0],a=m.geometry.attributes.position;
        update(true,0,pos,scene,2);
        a.setXYZ(0,0,0,0);
        if(mode==='rain')a.setXYZ(1,.056,.32,0);
        a.needsUpdate=true;
        const peak=d=>{
          // The particle and the player stay still. Only the lens moves.
          camera.position.z=d;renderer.render(scene,camera);
          renderer.readRenderTargetPixels(rt,0,0,n,n,pixels);
          let alpha=0;
          for(let j=3;j<pixels.length;j+=4)alpha=Math.max(alpha,pixels[j]);
          return alpha
        };
        // Texture mipmaps soften tiny distant flakes. Compare the same
        // sizes with an unmodified Three.js material at each distance.
        const depths=[.12,.29,.91,1.4,1.84,2.35,2.75,4,7],values=depths.map(peak);
        const faded=m.material,control=faded.clone();
        m.material=control;const reference=depths.map(peak);
        m.material=faded;control.dispose();
        update(false,0,pos,scene,2);const indoors=peak(3);
        rows.push({mode,values,reference,indoors});m.geometry.dispose();m.material.map?.dispose();m.material.dispose()
      }
      rt.dispose();renderer.dispose();return rows
    });
    assert.deepEqual(errors,[]);
    for(const {mode,values:v,reference,indoors} of results){
      console.log(mode,v.join(' '));
      assert.deepEqual(v.slice(0,3),[0,0,0]);assert.equal(indoors,0);
      assert(v[3]>0&&v[3]<v[4]&&v[4]<v[5]&&v[5]<v[6]);
      assert(reference.every(a=>a>0));assert(Math.abs(v[4]/reference[4]-.5)<.04);
      assert.deepEqual(v.slice(6),reference.slice(6))
    }
    console.log('PASS',url,'three materials, nine distances, indoor hiding')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
