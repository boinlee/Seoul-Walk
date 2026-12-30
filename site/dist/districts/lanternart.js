import * as T from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {face,brass,cream,ink,strand} from './streets.js';
import {skyLamps,lowered} from './lanternpath.js';

let pack;
function models(){
  return pack??=new GLTFLoader().loadAsync(new URL('../assets/lanterns.glb',import.meta.url).href).then(({scene})=>{
    // The luminous core and the shadow of each paper rib are baked in Blender.
    const paper=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    scene.traverse(q=>{if(q.isMesh)q.material=paper});
    return scene
  }).catch(()=>{pack=null;return null})
}

function puppet(k,e){
  const rig=new T.Group();
  rig.userData.sharedTemplate=true;k.group.add(rig);
  models().then(scene=>{
    if(!rig.parent)return;
    const lamp=scene?.getObjectByName(e.model);
    if(lamp){
      const body=lamp.clone();body.position.set(0,0,0);rig.add(body)
    }else{
      rig.userData.sharedTemplate=false;
      const paper=new T.MeshBasicMaterial({color:e.tone});
      const oval=new T.Mesh(new T.SphereGeometry(.86,14,10),paper);
      oval.scale.y=1.18;rig.add(oval)
    }
  });
  const cord=new T.Mesh(new T.CylinderGeometry(.018,.018,1,6),new T.MeshBasicMaterial({color:0x673839}));
  k.group.add(cord);
  const [x,z]=e.target,up=new T.Vector3(0,1,0),anchor=new T.Vector3(x,8.03,z),delta=new T.Vector3();
  k.feature=e.key;
  k.tick(t=>{
    const d=lowered(t,k.showtime),phase=t*1.43+e.index;
    const [a,b]=e.at(.78*d+.054*Math.sin(phase),0);
    const height=5.63-3.82*d+.066*Math.sin(phase*1.33);
    const v=k.viewer,side=v?(v.x-x)*Math.sin(e.angle)+(v.z-z)*Math.cos(e.angle):12;
    const turn=k.showtime?0:Math.min(1,Math.max(0,.5-side/7))*Math.PI;
    rig.position.set(a,height,b);
    rig.scale.setScalar(1.46-.42*d);
    rig.rotation.set(0,e.angle+turn+.118*Math.sin(phase*.72),.049*Math.cos(phase),'YXZ');
    delta.subVectors(anchor,rig.position);cord.scale.y=delta.length();
    cord.quaternion.setFromUnitVectors(up,delta.normalize());
    cord.position.lerpVectors(rig.position,anchor,.5)
  })
}

function silk(p,u,y,v,color){
  p.cyl(u,y-.25,v,.014,.5,ink);
  p.ball(u,y-.77,v,.314,.448,.314,color,true);
  for(const d of [-1,1]){
    p.cyl(u,y-.77+d*.405,v,.174,.072,ink);
    p.cyl(u,y-.77+d*.336,v,.218,.032,brass,.218,true)
  }
  p.cyl(u,y-1.283,v,.034,.147,brass);p.cyl(u,y-1.434,v,.066,.212,0xc54043,.034,true);
  p.glow(u,y-.78,v,2.49,color)
}
function span(k,e,v,y,wide){
  const p=face(k,...e.target,e.angle),r=wide?9:7.1;
  strand(k,p.point(-r,y+.82,v),p.point(r,y+.82,v),.82,17,[cream,e.tone,0xffc35d],.074);
  for(const d of [-1,1]){
    for(const u of [r*.41,r*.63,r*.845])silk(p,u*d,y+.82*(u/r)**2,v,u>r*.5?e.tone:0xffcb74);
    p.rod([d*r,y+.82,v],[d*(r+3),y+1.14,v],.026,ink)
  }
}
function canopy(k,e){
  const p=face(k,...e.target,e.angle);
  for(const v of [-13,-6.5,0,6.5,13])span(k,e,v,!v?8.03:Math.abs(v)>7?6.64:7.28,e.index===2);
  for(const d of [-1,1]){
    const u=d*(e.index===2?3.95:3.28);
    for(const v of [-6.5,6.5])strand(k,p.point(u,7.54,v*2),p.point(u,8.32,0),1.28,12,[0xffd976,cream,e.tone],.071);
    for(const j of [-1,0,1]){
      const a=u+j*.64,h=4.42-j*d*.49;
      p.rod([a,8.03+.82*(a/7.1)**2,0],[a,h,0],.014,ink);
      for(const r of [-1,1])p.box(a,h,0,.144,.72,.137,j?cream:e.tone,0,0,r*.72,true);
      p.glow(a,h,0,1.98,e.tone)
    }
  }
  k.pool(...e.target,e.angle,10,11,e.tone);
  puppet(k,e)
}

// Pairs of named guide boards face the two incoming streets at the bends.
// The lowest tassel clears the playable road and oncoming cameras.
const bends=[
  [5024.8,2996.9,-1.185,0,'달토끼  ↑  100 m','팝업북  ↑'],
  [5091.8,2969.69,-1.185,0,'달토끼  ↖','그림방  ↑'],
  [5130.4,2887.6,-.571,1,'단풍여우  ↗','달토끼  ↑'],
  [5218.2,2842.1,-.917,1,'경기대로9길  ↗','단풍여우  ↑'],
  [5270.24,2825.61,-1.282,2,'구름고래  ↗','단풍여우  ↑'],
  [5427.3,2884.27,-1.861,2,'충정로  ↖','구름고래  ↑']
];
export function lanternArt(k,owns){
  for(const e of skyLamps)if(owns(...e.target))canopy(k,e);
  for(const [x,z,angle,i,a,b] of bends){
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle),tone=skyLamps[i].tone;
    strand(k,p.point(-10,6.8,0),p.point(10,6.8,0),1.32,21,[cream,tone,0xffba66]);
    for(const d of [-1,1]){
      for(const u of [3.38,4.8,6.22])silk(p,u*d,5.48+1.32*(u/10)**2,0,u===4.8?cream:tone);
      p.rod([d*1.56,5.52,0],[d*1.56,5.11,0],.029,brass)
    }
    p.box(0,4.77,0,4.13,.93,.148,ink);
    for(const d of [-1,1])p.box(0,4.77+d*.44,0,4.24,.051,.22,tone,0,0,0,true);
    const bg=['#762d54','#89392b','#1b5368'][i];
    p.sign(a,0,4.77,.083,4,.806,bg,'#fff4cf',true);
    p.sign(b,0,4.77,-.083,4,.806,bg,'#fff4cf',true,Math.PI);
    k.pool(x,z,angle,9,8,tone)
  }
}
