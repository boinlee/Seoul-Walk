import {quietWater,waterOffset,koiLens} from './wonhyo.js';
import {flight} from './sogang.js';
import {clearPhoto} from './riverlights.js';
import * as T from 'three';
import {face,iron,cream} from './streets.js';

// Align the 150 m arch north of Bamseom with the paired carriageways. The
// pedestrian walk is just outside its western rib, not inside the traffic span.
export function sogangArch(k){
  const p=face(k,2490.85,5344.12,Math.atan2(-431.4,-223.3));
  const red=0xbc4137,shade=0x7f2b36,cable=0x673942;
  const ribs=new T.MeshLambertMaterial({emissive:0xe74729});
  const strip=new T.MeshBasicMaterial({fog:false,transparent:true});
  k.tick((t,night)=>{ribs.emissiveIntensity=.067+night*.88;strip.opacity=.48+.52*night});
  const h=u=>.89+20.4*(1-(u/75)**2);
  function beam(u,v,side,y,width,depth,color,lit=false){
    const slope=Math.atan2(h(v)-h(u),v-u);
    p.box((u+v)/2,(h(u)+h(v))/2+y,side,Math.hypot(v-u,h(v)-h(u))+.065,width,depth,color,0,0,slope,lit)
  }
  for(const side of [-11.61,11.61]){
    for(let i=-24;i<24;i++){
      const u=i*3.125,v=u+3.125;
      beam(u,v,side,0,1.33,.798,red,ribs);
      beam(u,v,side,-.626,.21,1.092,shade);
      beam(u,v,side,.613,.19,1.104,0xe06645);
      beam(u,v,side,.758,.072,.125,0xffbc71,true);
      beam(u,v,side+Math.sign(side)*.57,-.362,.248,.135,0xffb46e,strip);
      beam(u,v,side,-.76,.166,.857,0xff8f43,strip)
    }
    for(const end of [-75,75]){
      p.box(end,.436,side,4.23,.86,2.12,0x837783);
      p.box(end,.921,side,2.61,.255,1.475,shade)
    }
    for(let i=-8;i<=8;i++){
      const u=i*8.24;
      for(const direction of [-1,1])p.rod([u,h(u)-.363,side],[u+direction*5.86,.339,side],.059,cable);
      p.box(u,h(u)-.67,side,.55,.64,.843,red);
      if(i%2===0){
        p.ball(u,h(u)+.876,side,.159,.141,.159,0xffb453,true);
        p.glow(u,h(u)+.951,side,3.28,0xff9452)
      }
    }
  }
  for(let i=-3;i<=3;i++){
    const u=i*15;
    p.box(u,h(u),0,.579,.624,23.39,red,0,0,0,ribs);
    p.box(u,h(u)-.374,0,.218,.141,22.88,0xffc372,0,0,0,strip);
    for(const side of [-1,1])p.rod([u,h(u)-1.84,side*11.61],[u,h(u),side*8.51],.203,shade);
    if(i===3)break;
    for(const side of [-1,1])p.rod([u,h(u),side*11.61],[u+15,h(u+15),-side*11.61],.119,red)
  }
}

// Fade just the portion in front of the avatar during a side-on camera orbit.
// The other rails and the physical edge stay in place.
export function railMaterial(k){
  if(k.riverRail)return k.riverRail;
  const mat=new T.MeshLambertMaterial({transparent:true,depthWrite:false});
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      float nearRail=1.-smoothstep(4.25,5.31,vViewPosition.z);
      diffuseColor.a*=1.-.92*nearRail*(1.-smoothstep(.42,.95,abs(vViewPosition.x)));
      #include <opaque_fragment>
    `)
  };
  return k.riverRail=mat
}
export function ordinaryRail(k,p,length){
  const mat=railMaterial(k);
  p.box(0,.14,0,length+.12,.27,.24,0x8d7977,0,0,0,mat);
  p.box(0,.57,0,.102,1.15,.106,iron,0,0,0,mat);
  for(const y of [.43,.73,1.098])p.box(0,y,0,length+.15,.072,.093,y===1.098?0xf6bd77:iron,0,0,0,mat)
}
export function deck(k,x,z,a,length){
  const p=face(k,x,z,a);
  // Narrow gaps between parallel map centrelines show the bridge slab, not
  // water. Its top sits between the paving and the river shader.
  p.box(0,-.058,-12.19,length+.397,.042,25.18,0x716473)
}
export function handrail(k,p,crossing,length,phase){
  const [x,,z]=p.point(0,0,0);
  const portrait=crossing.name==='원효대교'&&quietWater(x,z);
  let mat=railMaterial(k);
  if(portrait&&waterOffset(x,z)<0){
    if(!k.innerRail){
      k.innerRail=mat.clone();k.innerRail.onBeforeCompile=mat.onBeforeCompile;
      k.tick(()=>{k.innerRail.visible=!koiLens.active})
    }
    mat=k.innerRail
  }
  const color=crossing.color;
  const metal=color===0x72dfdb?0x28505a:iron;
  p.box(0,.109,0,length+.066,.219,.244,0x957f75,0,0,0,mat);
  p.box(0,.578,0,.105,1.16,.12,metal,0,0,0,mat);
  p.box(0,1.143,0,.159,.092,.158,color,0,0,0,mat);
  for(const y of [.357,.58,.808,1.071])p.box(0,y,0,length+.076,y>1?.089:.037,.079,y>1?0xb79a75:metal,0,0,0,mat);
  for(const u of [-.28,.28])p.box(u*length,.599,0,.032,.947,.043,metal,0,0,0,mat);
  if(portrait)return;
  // The camera looks back through the carriageway rail at the origami
  // lookout. Keep both rails there free of opaque lights on either approach.
  if(crossing.name==='서강대교'&&Math.hypot(x-flight.spot[0],z-flight.spot[1])<flight.radius+6)return;
  if(crossing.name==='서강대교'&&phase%2===0){
    const tint=phase%6?0xffb275:0x75e3da;
    p.box(0,1.003,0,length*.792,.042,.066,tint,0,0,0,true);
    p.glow(0,1.027,0,1.228,tint)
  }
  if(phase%3===0&&!(crossing.name==='잠실대교'&&clearPhoto(x,z))){
    p.box(0,.732,0,.163,.328,.16,color,0,0,0,true);
    p.glow(0,.764,0,1.451,color)
  }
}
export function bridgeLamp(k,x,z,angle,profile,no,side){
  if(profile.name==='원효대교'&&quietWater(x,z))return;
  if(profile.name==='잠실대교'&&(clearPhoto(x,z)||Math.hypot(x-16857.93,z-7198)<14.23))return;
  const p=face(k,x,z,angle);
  k.lamp(x,z);
  if(no%3!==1)return;
  // Banner hangs on the outside of the walkway, above eye level.
  const u=-side*.535;
  for(const y of [2.769,1.343])p.box(-side*.427,y,0,.984,.044,.064,iron);
  const color=profile.color===0x72dfdb?'#1f666f':profile.color===0xff924f?'#963e39':'#49486e';
  p.box(u,2.053,0,.612,1.413,.066,color);
  for(const d of [-1,1]){
    p.sign(profile.name.split('').join('\n'),u,2.053,d*.041,.586,1.39,color,'#fff2bf',false,d<0?Math.PI:0)
  }
  p.ball(u,1.238,0,.105,.101,.105,cream,true)
}
