// A fictional paper sculpture on the lawn between the old bridge and the
// bicycle path. All hinges, lights and paint are owned by this scenery lot.
import * as T from 'three';
import {paintedModel} from './waterfront.js';
import {brass,cream,face,iron} from './streets.js';
import {diary} from '../journey.js';
import {paperBird,wishes,wishOf} from './jungnang.js';

const {sin,cos,PI}=Math,teal=0x176168,sea=0x54cbbe,sun=0xffc05a,blush=0xff8e7e;
const [x,z]=paperBird.target,[a,b]=paperBird.spot,angle=Math.atan2(a-x,b-z);
export function reedSight(u,v){
  if(u<12884||u>12907||v<4013||v>4035)return false;
  const t=Math.max(0,Math.min(1,((u-x)*(a-x)+(v-z)*(b-z))/((a-x)**2+(b-z)**2)));
  return Math.hypot(u-x-t*(a-x),v-z-t*(b-z))<5.8
}

// Fold the sheets about a raised spine. Both sides need a coloured face
// because a visitor can walk all the way around the mobile.
function sheet(add,A,B,C,c){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([...A,...B,...C],3));
  g.computeVertexNormals();add(g,c,0,0,0,true)
}
function foldedBird(tint,shadow){
  const root=new T.Group(),tail=[-1.59,.77,0],back=[-.21,.52,0],rim=[0,-.35,0];
  const neck=[1.14,1.16,0],beak=[1.51,.86,0];
  const body=paintedModel(({add})=>{
    for(const s of [-1,1]){
      const l=[-.56,.04,.18*s],r=[.52,.02,.18*s],n=[1.03,.91,.041*s];
      sheet(add,l,r,back,tint);sheet(add,l,r,rim,shadow);
      sheet(add,tail,l,back,0xfff1cb);sheet(add,tail,l,rim,shadow);
      sheet(add,back,r,neck,tint);sheet(add,r,n,neck,shadow);sheet(add,n,neck,beak,sun)
    }
  });
  root.add(body);
  const wings=[-1,1].map(s=>{
    const wing=paintedModel(({add})=>{
      const l=[-.52,0,0],r=[.46,0,0],peak=[.045,.51,.54*s];
      const tip=[-.32,1.58,1.79*s],hem=[-.686,.45,.78*s];
      sheet(add,l,r,peak,shadow);sheet(add,r,peak,tip,tint);
      sheet(add,peak,tip,hem,0xffcc87);sheet(add,l,peak,hem,shadow)
    });
    wing.position.set(0,.031,.12*s);
    root.add(wing);return wing
  });
  root.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide});
  return {root,wings}
}
// Keep the face indices, so changing a wish repaints only the two paper
// colours. Gold creases and the beak keep their own vertex colours.
function paperDye(root){
  const choices=wishes.map(([,paper,fold])=>[new T.Color(paper),new T.Color(fold)]);
  const groups=[];
  root.traverse(o=>{
    if(!o.isMesh)return;
    const attr=o.geometry.getAttribute('color'),base=new T.Color(),faces=[];
    for(let i=0;i<attr.count;i++){
      base.fromBufferAttribute(attr,i);
      const j=choices[0].findIndex(c=>Math.abs(base.r-c.r)+Math.abs(base.g-c.g)+Math.abs(base.b-c.b)<.00001);
      if(j>=0)faces.push([i,j])
    }
    groups.push({attr,faces})
  });
  let current;
  return ()=>{
    const wish=wishOf(diary.paperWish);
    if(current===wish)return;
    current=wish;
    const colors=choices[wishes.indexOf(wish)];
    for(const {attr,faces} of groups){
      for(const [i,j] of faces)colors[j].toArray(attr.array,i*3);
      attr.needsUpdate=true
    }
  }
}
function garden(k){
  const p=face(k,x,z,angle);
  p.cyl(0,.12,0,3.37,.24,iron);
  p.cyl(0,.27,0,3.24,.155,brass);
  p.cyl(0,.35,0,3.18,.058,teal);
  p.cyl(0,.412,0,2.57,.094,sea);
  p.cyl(0,.46,0,2.46,.035,0x245573);
  k.wall(x,z,5.8,5.8,5.7);
  const hoop=paintedModel(({ring,tube,oval})=>{
    ring(0,3.12,-.29,2.66,.095,0xb06431);
    ring(0,3.12,-.245,2.65,.047,0xffdf89,true);
    ring(0,3.12,-.25,2.52,.018,0xfff7d5,true);
    for(let i=0;i<3;i++)ring(0,.49,.14,.88+i*.51,.019,0xb8f6db,true,PI/2);
    for(let i=0;i<28;i++){
      const t=PI*2*i/28,u=cos(t)*2.593,h=3.12+sin(t)*2.593;
      oval(u,h,-.187,.058,.058,.058,cream,true);
      if(i>1&&i<13&&i%2){
        const drop=.25+.55*(i%3);
        tube([u,h,-.235],[u,h-drop,-.235],.012,brass);
        oval(u,h-drop,-.235,.075,.137,.075,sun,true)
      }
    }
    for(let i=0;i<54;i++){
      const t=i*2.4,r=2.97+.127*sin(i*3.47),u=cos(t)*r,v=sin(t)*r;
      const h=.55+.134*(i%4)+.09*sin(i*4);
      tube([u,.33,v],[u*1.04,h,v*1.04],.018,teal);
      tube([u,.39,v],[u*.93,h*.8,v*.93],.073,0x3d9073,false,.004);
      oval(u*1.04,h,v*1.04,.092,.17,.092,[blush,sun,cream,sea][i%4],true)
    }
  });
  hoop.position.set(x,0,z);hoop.rotation.y=angle;k.group.add(hoop);
  p.box(0,.833,3.177,2.937,.571,.138,brass);
  p.sign('살 곶 이   종 이 학   정 원',0,.833,3.258,2.846,.51,'#165655','#fff4c1',true);
  for(const side of [-1,1]){
    p.cyl(side*1.18,.498,3.163,.063,.836,iron);
    p.glow(side*2.609,3.13,-.26,1.872,sun);
    p.glow(side*1.84,.6,1.82,2.36,sea)
  }
  p.glow(0,5.72,-.24,2.18,sun);k.pool(x,z,angle,12,11,0xffb373);
  const birds=[
    [0,2.65,.33,1.18,-1.031,...wishes[0].slice(1)],
    [-2.72,3.92,.45,.47,-.84,0xffefaa,0xff7950],
    [2.66,1.85,.95,.53,-.93,0xa6fff5,0x409fd0],
    [-1.86,1.31,1.4,.36,-.6,0xfddfbe,0xff717b],
    [2.94,4.49,-.64,.38,-.93,0xffe7ef,0xe06fa2]
  ].map(([u,y,v,r,turn,tint,shadow],i)=>{
    const {root:bird,wings}=foldedBird(tint,shadow);
    bird.scale.setScalar(r);k.group.add(bird);
    const dye=i===0?paperDye(bird):null;
    return t=>{
      dye?.();
      const phase=t*1.42+i*2.37,h=y+.14*sin(phase);
      bird.position.set(...p.point(u+.12*sin(phase*.5),h,v+.143*cos(phase)));
      bird.rotation.y=angle+turn+.15*sin(phase*.5);
      bird.rotation.z=.064*sin(phase);
      wings.forEach((wing,j)=>wing.rotation.x=(j?1:-1)*(-.033+.26*sin(phase)))
    }
  });
  k.tick(t=>{for(const update of birds)update(t)})
}

// The lower signs face opposite approaches. U is parallel to the bank
// walk and V starts at the bridge kerb, outside the walking surface.
function blade(k,u,v,turn,title,sub){
  const p=face(k,u,v,turn);
  p.cyl(0,1.44,0,.069,2.88,iron);p.cyl(0,.38,0,.126,.76,teal);
  p.ball(0,2.88,0,.133,.133,.133,cream,true);p.glow(0,2.89,0,1.69,sun);
  p.box(0,2.15,0,2.169,.97,.132,brass);
  p.sign(title,0,2.37,.074,2.086,.451,'#184650','#fff3cb',true);
  p.sign(sub,0,1.928,.074,2.086,.406,'#226663','#ffe09b',true);
  p.sign('살곶이 물새길',0,2.15,-.075,2.067,.871,'#174d58','#fff5cd',true,PI)
}
export function reedGarden(k,owns){
  if(owns(x,z))garden(k);
  if(owns(12873.8,4004.35))blade(k,12873.8,4004.35,.716,'성동교 북단  ↖','← 살곶이길');
  if(owns(12885.8,4028.7))blade(k,12885.8,4028.7,-2.31,'백로 여울  ↑','↑  살곶이다리')
}

// Reed lamps and reflected dots follow the existing rail geometry. Leave
// a gap beside the egret viewpoint, including its oblique photo angle.
export function reedLamp(p,v,phase){
  const s=Math.sign(v);
  for(let i=-1;i<=1;i++){
    const u=.23*i,h=(i?1.8:2.26)+.096*sin(phase+i*7);
    p.rod([0,.94,v],[u,h-.35,v+.16*s],.022,brass);
    p.rod([u,h-.35,v+.16*s],[u*1.69,h,v+.19*s],.049,i===0?cream:sun,true);
    p.rod([u*.52,1.28,v+.11*s],[u*2.15,h-.4,v+.231*s],.027,sea,true)
  }
  p.glow(0,1.97,v+.163*s,1.741,sun)
}
