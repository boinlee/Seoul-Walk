// The crossing widths come from the game map. Colours and the evening light
// exhibition are fictional. A single block owns each bridge, including its ends.
import * as T from 'three';
import {face,wood,brass,iron,ink,cream} from './streets.js';
import {creekScenes} from './creekpath.js';
import {lanternShow} from './creekart.js';
import {spans,stonePositions,railSpan} from './stream-geometry.js';
import {railMaterial} from './riverart.js';

const colors=[0xff7961,0xffbd56,0xff92ae,0x63deca,0xffda92];
function light(k,x,z,y,tone,r){
  // Render only over exposed water, below both the road mask and the deck.
  // The narrow broken streaks shift with the eye and the ripples.
  if(!k.glitter){
    const m=k.glitter=new T.ShaderMaterial({
      uniforms:{time:{value:0},dusk:{value:0}},
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        varying vec2 q;varying vec3 tint;
        void main(){
          vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
          vec2 eye=normalize(cameraPosition.xz-w.xz+vec2(.00001));
          vec2 d=position.xz*2.;
          q=vec2(dot(d,vec2(-eye.y,eye.x)),dot(d,eye));
          tint=instanceColor;
          gl_Position=projectionMatrix*viewMatrix*w;
        }`,
      fragmentShader:`
        varying vec2 q;varying vec3 tint;
        uniform float time,dusk;
        void main(){
          float w=sin(46.*q.y+time*1.95)+sin(87.*q.y-1.64*time+7.*q.x);
          float d=abs(q.x+.036*w);
          float glow=(1.-smoothstep(.01,.28,d))*(1.-smoothstep(.04,.96,abs(q.y-.05)));
          float ripples=smoothstep(-.27,1.5,w);
          gl_FragColor=vec4(tint,(.17+.8*dusk)*glow*(.21+1.11*ripples));
          #include <colorspace_fragment>
        }`
    });
    k.tick((t,night)=>{m.uniforms.time.value=t;m.uniforms.dusk.value=night})
  }
  k.box(x,-.079,z,r,.001,r,tone,0,0,0,k.glitter);
  k.glow(x,y,z,r*.41,tone)
}
function silk(k,x,y,z,c,r){
  k.cyl(x,y,z,r,1.63*r,c,r,true);
  for(const s of [-1,1]){
    k.cyl(x,y+s*r*.982,z,.69*r,r*.37,c,s>0?r*.48:r,true);
    k.cyl(x,y+s*r*1.182,z,.56*r,r*.112,ink)
  }
  k.cyl(x,y-r*1.59,z,.075*r,.763*r,brass);
  k.cyl(x,y-r*2.03,z,.174*r,.49*r,0xc8463a,.088*r);
  k.glow(x,y,z+r*.73,r*5.2,c)
}
function strings(k,x,z0,z1,seed){
  const width=z1-z0,n=Math.max(5,Math.round(width/1.38));
  const top=4.26+(seed%3)*.22;
  for(const z of [z0,z1]){
    k.cyl(x,top*.5,z,.069,top,0x594140);
    k.cyl(x,.184,z,.159,.48,iron);
    k.cyl(x,top,z,.128,.265,brass);
    k.ball(x,top+.182,z,.103,.128,.103,0xffd170,true)
  }
  let last=[x,top,z0];
  for(let i=1;i<=2*n;i++){
    const u=i/(2*n),y=top-3.9*u*(1-u),z=z0+width*u;
    k.rod(last,[x,y,z],.018,ink);last=[x,y,z];
    if(i%2){
      const tone=colors[(seed+(i-1)/2)%colors.length];
      k.cyl(x,y-.134,z,.012,.297,ink);
      silk(k,x,y-.48,z,tone,.235);
      light(k,x,z,.02,tone,3.57)
    }
  }
}

function riverFish(k,x,z,seed){
  const s=seed%2?-1:1,c=seed%3?0xff9255:0x7be3d7;
  k.ball(x,.61,z,1.16,.605,.536,c,true);
  k.ball(x+.37*s,.393,z,.716,.34,.497,0xffebac,true);
  for(const side of [-1,1]){
    k.ball(x+.633*s,.756,z+.409*side,.172,.178,.086,cream,true);
    k.ball(x+.694*s,.773,z+.476*side,.089,.093,.058,ink);
    k.ball(x+.725*s,.804,z+.534*side,.029,.03,.018,cream,true);
    k.rod([x+.166*s,.551,z+.45*side],[x-.443*s,.38,z+.737*side],.124,0xf76447,true);
    k.rod([x-.883*s,.601,z],[x-1.584*s,.63,z+.475*side],.155,c,true);
    for(let j=0;j<3;j++){
      const a=x+(.16-j*.346)*s;
      k.rod([a,.987,z+side*(.427-.032*j)],[a-.124*s,.716,z+side*(.536-.034*j)],.044,0xd35246)
    }
  }
  k.ball(x-.148*s,1.142,z,.422,.201,.116,0xff624a,true);
  light(k,x,z,.67,c,5.8)
}
function flower(k,x,z,i){
  const c=colors[i%5];
  k.cyl(x,-.027,z,.42,.127,0x42756f,.606);
  // Pointed silk petals lean away from the stamens on two overlapping rings.
  const petal=k.petal??=new T.SphereGeometry(1,8,6);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,r=j%2?.245:.38;
    k.shape(petal,x+Math.sin(a)*r,j%2?.242:.147,z+Math.cos(a)*r,
      .172,j%2?.289:.334,.089,j%2?c:0xffb58f,a,j%2?.716:1.136,0,true)
  }
  k.ball(x,.416,z,.209,.24,.209,0xffed95,true);light(k,x,z,.32,c,3.56)
}

export function exhibition(k,features,X,Z,width,owns){
  if(X+width<6938||X>9600||Z>2445||Z+width<2210)return;
  for(const e of creekScenes)if(owns(...e.target)){
    lanternShow(k,e);
    for(let i=-2;i<=2;i++){
      const x=e.target[0]+i*1.32*e.c,z=e.target[1]-i*1.32*e.s;
      light(k,x,z,.1,colors[(e.index+i+2)%5],6.108)
    }
  }
  const roads=features.filter(f=>f.kind==='r'&&(f.bridge||f.stones));
  for(const f of features)if(f.kind==='a')for(const {x,z,a,b,i} of spans(f,roads,X,width)){
    if(!owns(x,z)||creekScenes.some(e=>Math.abs(e.target[0]-x)<5))continue;
    if(i%5===0||x===7555)strings(k,x,a+.245,b-.245,i);
    else if(i%6===1)riverFish(k,x,z,i);
    else{
      flower(k,x,z+.72,i);
      if(b-a>6.3)flower(k,x+1.87,z-1.04,i+2)
    }
  }
}
export function pavingStones(k,f,owns){
  const cols=[0x9c8b83,0xbbab96,0x8e8283,0x9d948e,0xb09883];
  for(const [i,{x,z,l,angle}] of stonePositions(f).entries()){
    if(!owns(x,z))continue;
    const slab=k.slab??=new T.CylinderGeometry(.975,1.065,1,8).rotateY(Math.PI/8);
    const twist=angle+.065*Math.sin(i*13),size=.726+.065*Math.cos(i*3);
    k.shape(slab,x,-.087,z,l*.442,.204,size,cols[i%5],twist);
    k.shape(slab,x,.019,z,l*.392,.016,size*.918,cols[(i+1)%5],twist);
    if(i%3===0)face(k,x,z,twist).box(0,.031,.454,l*.315,.009,.052,0x7e865e)
  }
}
export function creekBridge(k,f,owns,features){
  const {name,material}=f.stream;
  const s=f.lines[0],w=f.width,wooden=material==='wood';
  if(!owns(s.x+s.dx/2,s.z+s.dz/2))return;
  const p=face(k,s.x,s.z,Math.atan2(-s.dz,s.dx));
  const m=railMaterial(k),stone=wooden?wood:0xaa9686,cap=wooden?0x754030:0xe4cbb1;
  const count=Math.ceil(s.l/(wooden?.34:1.17)),l=s.l/count;
  for(let i=0;i<count;i++){
    const u=(i+.5)*l;
    p.box(u,-.047,0,l-.019,.092,w-.049,wooden?[0xc08152,0xb77749,0xc88a58][i%3]:[0xc4aea1,0xdac2ac,0xd1bdac][i%3]);
    if(!wooden)p.box(u,.001,(i%3-1)*w*.16,l-.021,.004,.015,0x9b8576)
  }
  const [lo,hi]=railSpan(s,features);
  if(hi-lo<1)return;
  const n=Math.ceil((hi-lo)/1.91),step=(hi-lo)/n;
  for(const side of [-1,1]){
    const v=side*w/2;
    for(let j=0;j<=n;j++){
      const u=lo+j*step;
      p.box(u,.584,v,.197,1.15,.221,stone,0,0,0,m);
      p.box(u,1.131,v,.268,.107,.281,cap,0,0,0,m);
      if(j%3===0||j===n){
        p.box(u,1.334,v,.167,.306,.163,0xffcc76,0,0,0,true);
        p.box(u,1.506,v,.279,.079,.276,iron,0,0,0,m);
        p.glow(u,1.32,v,1.486,0xffaf53)
      }
      if(j===n)break;
      const a=u+step/2;
      for(const h of [.21,.84,1.019])p.box(a,h,v,step+.03,h>.95?.118:.091,.132,h>.95?cap:stone,0,0,0,m);
      for(let r=-1;r<=1;r++)p.box(a+r*.393,.529,v,.091,.624,.096,stone,0,0,0,m);
      p.box(a,.534,v,.224,.224,.154,brass,0,0,.785,m)
    }
    const u=side>0?lo:hi;
    p.box(u,1.265,side*(w/2+.29),.23,2.6,.47,ink);
    for(const t of [-1,1])p.sign(name.split('').join('\n'),u+t*.123,1.356,side*(w/2+.29),.468,1.971,'#275455','#ffeaac',false,t*Math.PI/2);
    silk(k,...p.point(u,2.922,side*(w/2+.29)),0xffac57,.286)
  }
}
