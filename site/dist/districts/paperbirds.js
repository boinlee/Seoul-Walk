import * as T from 'three';
import {diary} from '../journey.js';
import {flight,paperColors,byWater,riverAngle,spanPosts} from './sogang.js';
import {face,brass,cream,iron,strand} from './streets.js';
const {sin,cos,PI}=Math;

// A folded paper bird. Each vane turns at the body fold, with the crease
// and the shaded underside carried together. All birds share three batches.
function fold(triangles){
  const g=new T.BufferGeometry(),vertices=[],tints=[];
  for(const [a,b,c,t] of triangles){
    vertices.push(...a,...b,...c);
    for(let j=0;j<3;j++)tints.push(t,t,t)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  return g
}
function flock(k){
  const keystone=[0,.228,.023],chest=[0,-.294,.229],tail=[0,.336,-1.286],
    brow=[0,.706,.916],beak=[0,.47,1.238],chin=[0,.492,.884];
  const body=[];
  for(const d of [-1,1]){
    const shoulder=[d*.167,.015,.29],hip=[d*.117,-.094,-.389];
    body.push([shoulder,chest,hip,.625],[shoulder,hip,keystone,.947],
      [keystone,tail,hip,.864],[chest,hip,tail,.484],
      [keystone,shoulder,brow,.98],[shoulder,chin,brow,.83],[brow,chin,beak,.58],
      [shoulder,chest,chin,.745])
  }
  const tip=[1.617,.053,-.755],root=[.04,.016,.309],edge=[.095,-.032,-.477],flap=[.58,.21,-.27];
  const wing=fold([[root,flap,tip,1],[root,edge,flap,.75],[edge,tip,flap,.55],[root,tip,edge,.54]]);
  const poses=[
    [0,0,0,1.94],[-5.9,5.6,.73,1.27],[4.3,5,1.69,1.46],[-7.7,9.8,2.4,.94],
    [8.1,9,2.42,1.04],[-1.7,13.92,3.28,.86],[11.73,16,4.1,.77],[-13,17,3.7,.896]
  ];
  const paper=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const lining=paper.clone();
  const add=(g,mat)=>{
    const mesh=new T.InstancedMesh(g,mat,poses.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;k.group.add(mesh);return mesh
  };
  const shapes=[add(fold(body),lining),add(wing.clone().scale(-1,1,1),paper),add(wing,paper)];
  const pivot=new T.Object3D(),matrix=new T.Matrix4();
  k.feature=flight.key;
  k.tick((t,night)=>{
    const [,main,accent]=paperColors[diary.flightInk]||paperColors[0];
    paper.color.setHex(main).multiplyScalar(1.17+night*.325);
    lining.color.setHex(accent).multiplyScalar(1.18+night*.33);
    const age=t-(k.showtime??-10);
    for(const [i,[along,away,h,size]] of poses.entries()){
      const f=Math.min(1,Math.max(0,(age-i*.104)/2.11)),r=f*f*(3-2*f);
      const s=t*.739+i*.848,phase=t*2.016+i*.48;
      const distance=2.51+(8.54+away+sin(s)*1.19)*r;
      const [x,z]=byWater(255+(5.76+along+cos(s)*1.41)*r,distance);
      const y=2.06+(3.11+.446*sin(phase)+h)*r+1.171*sin(r*PI);
      const scale=size*(.246+.754*r);
      pivot.position.set(x,y,z);pivot.scale.setScalar(scale);
      pivot.rotation.set(-.093+.05*cos(phase),riverAngle+.24+.27*sin(s),.142*sin(s),'YXZ');
      pivot.updateMatrix();shapes[0].setMatrixAt(i,pivot.matrix);
      for(const side of [-1,1]){
        matrix.makeRotationZ(side*(.222+.507*cos(phase)-.42*(1-r)));
        matrix.premultiply(pivot.matrix);shapes[side<0?1:2].setMatrixAt(i,matrix)
      }
    }
    for(const mesh of shapes)mesh.instanceMatrix.needsUpdate=true
  })
}

const palette=[0xff9d69,cream,0x86e9ef,0xffb8d4];
function gateway(k,x,z,a,title){
  const p=face(k,x,z,a);
  for(const side of [-1,1]){
    const u=side*1.263;
    p.cyl(u,2.246,0,.066,4.492,iron);
    p.cyl(u,1.28,0,.121,.272,brass);
    p.rod([u,3.37,0],[u*.49,4.255,0],.05,iron);
    p.rod([u,4.39,0],[0,4.83,0],.047,brass);
    p.ball(u,4.455,0,.111,.148,.111,cream,true);p.glow(u,4.43,0,1.97,0xffb749);
    for(const d of [-1,1]){
      p.rod([u,3.847,0],[u*1.32,3.97,d*.322],.036,brass);
      p.rod([u*1.32,3.97,d*.322],[u*1.32,3.565,d*.322],.014,iron);
      p.ball(u*1.32,3.496,d*.322,.13,.18,.132,d===1?palette[2]:palette[0],true);
      p.glow(u*1.32,3.496,d*.322,1.41,palette[d===1?2:0])
    }
  }
  p.box(0,4.012,0,2.875,.704,.16,0xb48544);
  for(const d of [-1,1])p.sign(title|| (d===1?'홍대  ↑':'여의도  ↑'),0,4.012,d*.089,2.79,.642,
    title?'#72394e':'#17566c','#fff0c4',true,d===1?0:PI);
  strand(k,p.point(-1.24,3.68,.11),p.point(1.24,3.68,.11),.329,8,palette,.075);
  k.pool(x,z,a,4.5,6.6,0xffab82)
}
// Narrow pools of light alternate with open sky. The rail lanterns and
// their supports all sit on the far side of the 2.1 m pedestrian strip.
function garland(k,x,z,a,i){
  const p=face(k,x,z,a),h=4.142+.192*sin(i);
  for(const side of [-1,1]){
    const u=side*1.236;
    p.cyl(u,h/2,0,.048,h,0x214553);
    p.cyl(u,1.57,0,.074,.863,0x964c40);
    for(const y of [1.314,1.803,h-.132])p.cyl(u,y,0,.082,.056,brass);
    p.ball(u,h+.022,0,.083,.114,.083,cream,true);
    p.rod([u,h-.688,0],[u*1.466,h-.401,0],.036,iron);
    p.rod([u*1.466,h-.401,0],[u*1.466,h-1.045,0],.017,brass);
    const tint=palette[(i+(side===1?1:0))%4];
    p.ball(u*1.466,h-1.069,0,.187,.298,.187,tint,true);
    for(const y of [h-.821,h-1.321])p.cyl(u*1.466,y,0,.103,.062,brass);
    p.glow(u*1.466,h-1.08,0,1.98,tint)
  }
  strand(k,p.point(-1.236,h,0),p.point(1.236,h,0),.377,9,i%2?palette:[cream,0xffb773],.081);
  k.pool(x,z,a,4.68,8.23,palette[i%4])
}

export function paperLights(k,owns){
  if(owns(...flight.spot))flock(k);
  for(const {at:[x,z],angle,arch,title,i} of spanPosts){
    if(!owns(x,z))continue;
    if(arch)gateway(k,x,z,angle,title);
    else garland(k,x,z,angle,i)
  }
  for(let m=0;m<612;m+=27){
    if(Math.abs(m-255)<23)continue;
    const [x,z]=byWater(m,1.21);if(!owns(x,z))continue;
    const p=face(k,x,z,riverAngle),color=palette[m/27%4];
    p.rod([0,1.047,0],[-.358,1.826,0],.036,iron);
    p.rod([-.358,1.826,0],[-.72,1.85,0],.028,brass);
    p.cyl(-.72,1.55,0,.156,.478,color,.139,true);
    for(const h of [1.312,1.799])p.cyl(-.72,h,0,.161,.032,iron);
    p.glow(-.72,1.55,0,2.2,color)
  }
}
