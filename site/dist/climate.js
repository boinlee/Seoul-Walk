import * as T from 'three';
export const seasons=['봄','여름','가을','겨울'],weathers=['맑음','비','눈','안개'];
export function clockText(m){return [Math.floor(m/60)%24,Math.floor(m)%60].map(s=>String(s).padStart(2,'0')).join(':')}
const palettes=[
 ['#feb4cb','#ff90af','#bce795','#f3b0c5'],
 ['#449764','#70bc50','#2a7953','#9cc946'],
 ['#ffbf39','#e65327','#638444','#dca05b'],
 ['#dbe4f4','#bcd7e7','#82a7b0','#bdc6d8']
];
function recolor(map,color){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=384;
  const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(map.image,0,0,384,384);
  const data=c.getImageData(0,0,384,384),a=data.data;
  const rgb=color.match(/[\da-f]{2}/gi).map(v=>parseInt(v,16));
  for(let i=0;i<a.length;i+=4){
    const y=.34*a[i]+.49*a[i+1]+.17*a[i+2],gain=.53+y*.0037;
    for(let j=0;j<3;j++)a[i+j]=rgb[j]*gain+Math.max(0,y-150)*.34
  }
  c.putImageData(data,0,0);const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t
}
export function precipitation(scene,mode,count){
  const rain=mode==='rain',geo=new T.BufferGeometry(),a=new Float32Array(count*(rain?6:3));
  const particles=Array.from({length:count},()=>[Math.random()*26-13,Math.random()*15,Math.random()*26-13,Math.random()]);
  geo.setAttribute('position',new T.BufferAttribute(a,3));
  let brush;
  if(!rain){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=48;const c=canvas.getContext('2d');
    c.fillStyle='white';c.beginPath();c.ellipse(24,24,mode==='snow'?20:12,20,.56,0,Math.PI*2);c.fill();
    brush=new T.CanvasTexture(canvas)
  }
  const options={color:rain?0xb6e1ff:mode==='snow'?0xffffff:0xffaec9,transparent:true,depthWrite:false,opacity:rain?.6:.96};
  const m=rain?new T.LineSegments(geo,new T.LineBasicMaterial(options)):new T.Points(geo,new T.PointsMaterial({...options,map:brush,size:mode==='snow'?.076:.118}));
  // Keep a foreground flake from filling a portrait. Fade in eye space,
  // since the camera can orbit several metres away from the walker.
  m.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying float weatherFade;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      weatherFade = smoothstep(0.92, 2.75, -mvPosition.z);
    `);
    shader.fragmentShader='varying float weatherFade;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      diffuseColor.a *= weatherFade;
      #include <opaque_fragment>
    `)
  };
  m.frustumCulled=false;scene.add(m);m.visible=false;
  return (enabled,t,p,root,season)=>{
    if(mode==='petals')m.material.color.setHex(season===2?0xffc839:0xffbfcb);
    if(root!==m.parent)root.add(m);
    m.visible=enabled;if(!enabled)return;
    // Preserve rain beyond the bridge openings while sheltering the rider.
    const roof=root.userData.weatherRoof,deck=roof?.near(p.x,p.z);
    let offset=0;
    for(const [x,y,z,k] of particles){
      const X=x+Math.sin(k*29+t*.76)*(rain?.4:1.64),Y=(15+y-(t*(rain?12+k*4:.9+k*.79))%15)%15-2;
      if(deck&&Y+p.y<roof.height&&roof.contains(deck,X+p.x,z+p.z))continue;
      a[offset++]=X;a[offset++]=Y;a[offset++]=z;
      if(rain){a[offset++]=X+.056;a[offset++]=Y+.32;a[offset++]=z}
    }
    geo.setDrawRange(0,offset/3);
    m.position.copy(p);geo.attributes.position.needsUpdate=true
  }
}
export function climate(scene,w,city,hemi,sun,fill,options){
  let last=-1;
  const maps=new Map([[2,w.blades.map(m=>m.map)]]),lerp=T.MathUtils.lerp,ss=T.MathUtils.smoothstep;
  const C=c=>new T.Color(c),rain=precipitation(scene,'rain',1520),snow=precipitation(scene,'snow',1190),petals=precipitation(scene,'petals',255);
  // Let snow settle on upward-facing eaves and tiles, leaving vertical
  // paintwork and lit windows clear. These materials are shared by GLB clones.
  const cover={value:0},coated=new Set();
  for(const key of ['dabang','village','hanok','gate']){
    w.models[key].traverse(o=>{
      const m=o.material;if(!o.isMesh||coated.has(m)||m.name.includes('hanji'))return;
      coated.add(m);
      m.onBeforeCompile=shader=>{
        shader.uniforms.snowCover=cover;
        shader.vertexShader='varying float snowTop;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          snowTop=smoothstep(.3,.91,(mat3(modelMatrix)*normal).y/length(modelMatrix[1].xyz))*smoothstep(1.6,2.35,(modelMatrix*vec4(position,1.)).y);
        `);
        shader.fragmentShader='uniform float snowCover; varying float snowTop;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.882,.99),snowTop*snowCover);
        `)
      }
    })
  }
  const stone=[],greens=[],windows=new Set();
  scene.traverse(o=>{
    if(o.material?.map?.source===w.cache.get('paving').source)stone.push(o.material);
    if(o.material?.userData?.foliage!==undefined)greens.push(o.material);
    if(o.material?.name?.includes('hanji'))windows.add(o.material)
  });
  function update(t,dt,pos,inside=false,root=scene){
    const date=new Date();
    if(options.mode==='live')options.minutes=(date.getUTCHours()*60+540+date.getUTCMinutes()+date.getUTCSeconds()/60)%1440;
    else if(options.mode==='walk')options.minutes=(options.minutes+dt*1.1)%1440;
    const h=options.minutes/60,day=ss(h,5.35,7.4)*(1-ss(h,15.4,17.8)),night=(1-ss(h,4.65,5.7))+ss(h,18,19.8);
    const dawn=ss(h,4.32,5.1)*(1-ss(h,5.3,6.57)),mist=Math.max(options.weather===3?1:0,dawn*.78);
    const wet=options.weather===1,flurry=options.weather===2,season=options.season;
    cover.value=season===3?.89:flurry?.42:0;
    const vec=w.sky.material.uniforms;
    vec.cycle.value.set(day,night,mist,wet?1:flurry?.68:0);
    vec.sun.value.set(.037+(day*.22)*Math.sin(h/4),.35+day*.48-.211*dawn+.08*night,-1).normalize();
    scene.fog.color.setHex(0xffba99).lerp(C(0xfff0d6),day).lerp(C(0xc4cadd),wet?.78:mist).lerp(C(0x323354),night);
    scene.fog.density=.0107+mist*.032+night*.003+(wet?.009:flurry?.012:0);
    hemi.color.setHex(0xe8dbff).lerp(C(0xe1f0ff),day).lerp(C(0x97abff),night);
    hemi.intensity=lerp(1.59+day*.33,.96,night);fill.intensity=.64-night*.35;
    sun.color.setHex(0xffdf9f).lerp(C(0xfff4ce),day).lerp(C(0x96b7ff),night);
    sun.intensity=(3.34+.4*day-2.77*night)*(wet?.46:flurry?.63:1);
    w.cityLights.value=night;
    w.glowM.opacity=lerp(.95,.26,day);
    w.horizon.traverse(o=>{if(o.material?.color)o.material.color.setRGB(1-.86*night,1-.87*night,1-.709*night)});
    for(const m of windows)m.emissiveIntensity=.48+.33*night-.35*day;
    w.flat.color.setScalar(1-.33*day);
    if(!maps.has(season))maps.set(season,palettes[season].map((c,i)=>recolor(w.cache.get('leaves'+i),c)));
    if(last!==season){
      w.air.visible=season===2;w.hill.material.color.set(season===3?0xf5f7ff:season===2?0xbabe84:0x8ab86a);
      if(!w.hill.material.userData.original)w.hill.material.userData.original=w.hill.material.map;
      w.hill.material.map=season===3?null:w.hill.material.userData.original;w.hill.material.needsUpdate=true;
      w.scene.traverse(o=>{if(o.geometry===w.fanG)o.visible=season===2});
      last=season;
    }
    function leaves(m){
      const ix=m?.userData?.foliage;if(ix===undefined)return;
      m.map=maps.get(season)[ix];m.color.setRGB(1-night*.81,1-night*.78,1-night*.50)
    }
    for(const m of greens)leaves(m);
    for(const kit of city.active.values())kit.group.traverse(o=>leaves(o.material));
    for(const m of stone){
      m.color.setHex(wet?0xa3abb9:0xffffff);
      m.emissive.setHex(0xd3ecff);m.emissiveIntensity=(season===3?.42:flurry?.23:0)*(1-night*.85)
    }
    rain(!inside&&wet,t,pos,root);snow(!inside&&flurry,t,pos,root);petals(!inside&&!wet&&!flurry&&(season===0||season===2&&root!==scene),t,pos,root,season);
    return {night,leaves,sunOffset:new T.Vector3(22-44*dawn,31+day*22-10*ss(h,17.75,18.8)+night*18,-28)}
  }
  return {update}
}
