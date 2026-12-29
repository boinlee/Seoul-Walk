// The objects are tied to the building rings in 7-4, not the camera. Only a
// streamed summit block requests the Blender asset. Keep one parsed template
// across visits, just like the gate and tower in world.js.
import * as T from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {face,brass,wood,iron,strand} from './streets.js';
import {lantern} from './streetlife.js';

const {sin,cos,PI,hypot}=Math;
const X=7743.55,Z=4255,angle=-2.56;
let template;
export function pavilion(){
  const group=new T.Group();
  group.position.set(X,0,Z);
  group.rotation.y=angle-PI/8;
  let removed=false;
  template??=new GLTFLoader().loadAsync(new URL('../assets/palgakjeong.glb',import.meta.url).href)
    .then(({scene})=>{
      scene.traverse(m=>{
        if(!m.isMesh)return;
        m.castShadow=m.receiveShadow=true;
        m.material.side=T.DoubleSide
      });
      return scene
    }).catch(()=>{template=null;return null});
  template.then(model=>{
    if(removed)return;
    if(model){group.add(model.clone());return}
    // A dropped optional model request still leaves a covered rest stop.
    for(const [y,r,w,h,c] of [[.2,2.86,2.86,.4,0xceaf8b],[4.86,3.54,.17,2,0x354462]]){
      const m=new T.Mesh(new T.CylinderGeometry(w,r,h,8),new T.MeshLambertMaterial({color:c}));
      m.position.y=y;group.add(m)
    }
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      const m=new T.Mesh(new T.CylinderGeometry(.16,.16,3.52,8),new T.MeshLambertMaterial({color:0xa73629}));
      m.position.set(cos(a)*2.28,2.12,sin(a)*2.28);group.add(m)
    }
  });
  return {group,dispose(){
    removed=true;group.removeFromParent();
    for(const m of group.children)if(m.isMesh){m.geometry.dispose();m.material.dispose()}
  }}
}

// Only paint the shaft of this instance. The original walk shares the source
// GLB materials and its own lighting cycle.
export function summitLights(tower){
  const intensity={value:0},own=[];
  tower.traverse(m=>{
    if(!m.isMesh||!m.name.startsWith('01'))return;
    const mat=m.material=m.material.clone();own.push(mat);
    mat.onBeforeCompile=shader=>{
      shader.uniforms.uSummit=intensity;
      shader.vertexShader='varying float level;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        level=(modelMatrix*vec4(transformed,1.)).y;`);
      shader.fragmentShader='varying float level; uniform float uSummit;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        vec3 beam=mix(vec3(.89,.13,.09),vec3(.092,.33,.93),smoothstep(12.,44.,level));
        totalEmissiveRadiance+=beam*uSummit*(.42+.54*pow(abs(level-26.)/22.,2.));`)
    }
  });
  return {update:night=>intensity.value=night,dispose:()=>own.forEach(m=>m.dispose())}
}
function eaveLights(k){
  const p=face(k,X,Z,angle);
  p.box(0,2.99,2.476,1.69,.56,.108,0x64382e);
  p.sign('팔 각 정',0,2.99,2.54,1.58,.48,'#183535','#ffe497');
  for(let i=0;i<8;i++){
    const a=angle+(i+.5)*PI/4,s=sin(a),c=cos(a);
    const side=face(k,X+3.06*s,Z+3.06*c,a);
    lantern(side,0,3.46,0,i%2?0xff5c38:0xffc973);
    k.pool(X+3*s,Z+3*c,a,5.76,5.76,0xff9346);
    side.glow(0,2.84,.22,2.4,0xff7d32)
  }
  // The central, warm paper lantern is visible through the open bays.
  p.ball(0,2.55,0,.47,.78,.47,0xffdb96,true);
  p.glow(0,2.57,.44,4.51,0xff9042);
  p.cyl(0,3.495,0,.035,.535,brass);
  for(const s of [-1,1])p.cyl(0,2.55+s*.719,0,.22,.116,iron);
  k.pool(X,Z,0,9.33,9.33)
}
const stones=[0xbca998,0xbbaead,0xd1b79d,0xc5b098,0xb49c8f,0xdacabc,0xaaa09a];
export function fortress(p,w,seed){
  p.box(0,1.34,0,w+.058,2.68,1.08,0x8c7f79);
  for(let row=0;row<6;row++){
    const n=Math.max(1,Math.round(w/(1.13-.074*row)));
    for(let j=0;j<n;j++){
      const color=stones[(row*5+seed+3*j)%7];
      p.box(w*((j+.5)/n-.5),.225+row*.445,0,w/n-.025,.421,1.27-.031*row,color)
    }
  }
  p.box(0,2.704,0,w+.047,.104,1.32,0xe5cfaf);
  const n=Math.max(1,Math.ceil(w/2.09));
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5),l=w/n;
    p.box(u,3.05,0,l*.83,.626,.7,0xccbcad);
    for(const s of [-1,1])p.box(u,3.036,s*.355,.157,.252,.029,0x51474e);
    p.box(u,3.398,0,l*.91,.117,.88,0x554f54)
  }
}
function beacons(k){
  const p=face(k,7732.73,4210.98,-.143);
  for(let i=0;i<8;i++){
    const count=14+(i%2);
    for(let j=0;j<count;j++)p.box(16.06*((j+.5)/count-.5),.162+.328*i,0,16.06/count-.027,.315,4.46-i*.024,stones[(i*5+j*3)%7])
  }
  p.box(0,2.66,0,16.23,.151,4.63,0xd8c1a7);
  for(let i=-2;i<=2;i++){
    const u=i*3.06;
    p.cyl(u,2.87,0,1.206,.312,0x8b7d79,1.12);
    for(let j=0;j<9;j++){
      const r=1.12-.049*j;
      p.cyl(u,3.12+j*.226,0,r,.215,j%2?0x9d8a81:0xb19886,r-.04)
    }
    p.cyl(u,5.112,0,.796,.176,0x595159);
    for(const side of [-1,1]){
      p.box(u,3.332,side*1.052,.578,.698,.067,0x393341);
      p.ball(u,3.691,side*1.001,.286,.286,.058,0x393341);
      p.glow(u,3.382,side*1.12,1.319,0xff892a)
    }
  }
  p.sign('남산 봉수대',0,1.814,2.281,3.09,.698,'#393240','#ffe8bd')
}
function antenna(k){
  const p=face(k,7725.5,4311.4);
  for(let i=0;i<10;i++){
    const r=9.19-i*.831,h=5.36*i,t=r-.831,c=i<7?0x756978:i%2?0xc44437:0xd9d3cd;
    for(const x of [-1,1])for(const z of [-1,1]){
      p.rod([x*r,h,z*r],[x*t,h+5.36,z*t],.166,c);
      p.rod([x*r,h,z*r],[x*t,h+5.36,-z*t],.083,c);
      p.rod([x*r,h,z*r],[-x*t,h+5.36,z*t],.083,c);
      p.rod([x*r,h,z*r],[z*r,h,-x*r],.123,c)
    }
    if(i===6||i===9)p.box(0,h,0,r*2+.98,.54,r*2+.98,iron)
  }
  for(let i=0;i<5;i++)p.cyl(0,54.24+i*1.28,0,.24,1.28,i%2?0xfff2d1:0xbf382d);
  p.ball(0,60,0,.211,.26,.211,0xff4444,true);p.glow(0,60,0,3.16,0xff4f41)
}
export function summitClear(x,z){
  if(x<7710||x>7810||z<4190||z>4320)return false;
  // Leave the approach between the two map pins clear across the lawn.
  if(z>4217&&z<4245&&Math.abs(x-7731.9-.144*(z-4220.3))<3.47)return true;
  if(x>7711&&x<7722&&z>4212&&z<4222)return true;
  return hypot(x-X,z-Z)<6.94||hypot(x-7737.54,z-4246.11)<4.88||hypot(x-7792,z-4296)<10.2||
    (x>7733&&x<7760&&z>4238&&z<4261)||(x>7721&&x<7746&&z>4203&&z<4217)||hypot(x-7731.9,z-4220.3)<6.36
}
export function summit(k,owns){
  if(owns(X,Z))eaveLights(k);
  if(owns(7717.3,4216)){
    // South-east face of the souvenir shop. The mapped stairs come right
    // up to its east corner, leaving room for a shallow display only.
    const p=face(k,7717.3,4216,.633);
    p.box(0,1.69,.057,6.83,3.35,.143,0x67382e);
    p.box(0,1.49,.158,6.48,1.95,.076,0xffc071,0,0,0,true);
    for(let i=-4;i<=4;i++)p.box(i*.784,1.47,.232,.06,1.994,.055,0x7e5146);
    for(const h of [.51,1.17,1.77,2.446])p.box(0,h,.26,6.62,.076,.19,wood);
    for(let j=0;j<3;j++)for(let i=-7;i<=7;i++){
      const u=i*.392,h=.785+.604*j;
      p.box(u,h+.09,.237,.16,.176,.052,iron);
      p.box(u,h+.074,.271,.087,.12,.034,0xffdc9d,0,0,0,true);
      p.box(u,h-.047,.274,.237,.191,.112,[0xb63137,0x35657c,0xd39641,0xe75677][(i+9+j)%4])
    }
    p.sign('사랑의 자물쇠',0,2.955,.145,4.86,.772,'#813139','#fff3ce');
    for(const s of [-1,1])lantern(p,s*2.888,2.705,.374,0xff8563);
    p.shade(0,6.7,.29)
  }
  if(owns(7728.2,4193.95)){
    const p=face(k,7728.2,4193.95,.515);
    p.box(0,12.12,.162,10.47,1.997,.394,0x7d3134);
    p.sign('남산 케이블카',0,12.12,.375,10.15,1.818,'#933134','#ffe8b1');
    p.box(0,10.96,.178,10.74,.165,.449,0xffd291,0,0,0,true);
    for(let i=-3;i<=3;i++){
      p.box(i*1.555,8.722,.172,.097,4.25,.379,0x673b39);
      p.box(i*1.555,6.35,.212,.103,.198,.311,0xffdeba,0,0,0,true)
    }
  }
  if(owns(7732.73,4210.98))beacons(k);
  if(owns(7725.5,4311.4))antenna(k);
  if(owns(7748.4,4245.01)){
    const p=face(k,7748.4,4245.01,-.38);
    for(const u of [-5.54,0,5.54]){
      p.cyl(u,1.91,0,.081,3.81,wood);
      p.cyl(u,.21,0,.18,.421,0xb9aba1);
      p.ball(u,3.86,0,.112,.16,.112,brass);
      p.wall(u,0,.22,.22);
      lantern(p,u,3.136,.12,0xff8f57);
      if(u<5)strand(k,p.point(u,3.7,0),p.point(u+5.54,3.7,0),.536,9,[0xffecb9,0xffb76a])
    }
    for(let j=-3;j<=3;j++)p.wall(1.479*j,0,1.388,.628,.76);
    p.box(0,1.81,0,3.053,.639,.14,iron);
    p.sign('← 봉수대   ·   서울타워 →',0,1.81,.092,2.937,.552,'#225044','#ffefc4');
    p.sign('남산공원',0,1.81,-.092,2.937,.552,'#225044','#ffefc4',false,PI);
    for(let i=-3;i<=3;i++){
      p.box(i*1.479,.265,0,1.438,.49,.726,0xae7e58);
      for(let j=-2;j<=2;j++){
        const x=i*1.479+j*.235;
        p.ball(x,.624,0,.317,.274,.31,0x567050);
        p.ball(x,.805,.117,.145,.141,.145,(j+i)%2?0xef765d:0xffca6c)
      }
    }
  }
}
