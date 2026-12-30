import * as T from 'three';
import {paperColors} from './kitepath.js';
const {PI,cos,sin}=Math;
const ink='#432c39',cream='#ffeec5';
const color=n=>'#'+n.toString(16).padStart(6,'0');

// Ink on the bent paper surface. The wind hole is open geometry, so the
// sky, shop windows and bamboo crossing the hole remain visible through it.
function print(index){
  const [,a,b,c]=paperColors[index];
  const cv=document.createElement('canvas');cv.width=384;cv.height=512;
  const g=cv.getContext('2d');
  const fill=(tone,...p)=>{
    g.fillStyle=tone;g.beginPath();g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fill()
  };
  const disk=(x,y,r,tone)=>{
    g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=tone;g.fill()
  };
  g.fillStyle=cream;g.fillRect(0,0,384,512);
  fill(color(a),0,0,384,0,384,130,192,64,0,130);
  fill(color(c),0,0,384,0,384,38,0,38);
  fill(color(b),0,44,384,44,384,59,0,59);
  for(const side of [0,1]){
    g.save();
    if(side){g.translate(384,0);g.scale(-1,1)}
    fill(color(c),0,188,78,262,0,402);
    fill(color(a),0,384,114,303,192,420,192,512,0,512);
    fill(color(b),0,403,113,330,192,438,192,465,109,368,0,435);
    fill(color(c),0,448,115,390,192,482,192,512,0,512);
    for(let j=0;j<5;j++){
      const x=27+30*j,y=103-9*j;
      disk(x,y,10,cream);disk(x,y,5,color(b));
      disk(x,495,9,color(b));disk(x,495,4,ink)
    }
    for(let j=0;j<3;j++)disk(35+33*j,167-10*j,9+j*3,color(b));
    g.restore()
  }
  // The shoulders of each sheet carry its own plum, lantern or moon motif.
  for(const x of [49,335]){
    const y=188;
    disk(x,y,31,cream);disk(x,y,28,color(c));disk(x,y,24,cream);
    if(index===0){
      for(let j=0;j<5;j++){
        const t=j*2*PI/5-PI/2;
        disk(x+Math.cos(t)*11,y+Math.sin(t)*11,9,color(a))
      }
      disk(x,y,6,color(b))
    }else if(index===1){
      g.fillStyle=ink;g.fillRect(x-3,y-23,6,43);
      g.fillStyle=color(c);g.fillRect(x-12,y-15,24,15);
      g.fillStyle=color(a);g.fillRect(x-12,y,24,14);
      g.fillStyle=ink;for(const v of [-16,13])g.fillRect(x-15,y+v,30,3)
    }else{
      disk(x-2,y,19,color(a));disk(x+5,y-5,15,cream);disk(x+10,y-8,5,color(b))
    }
  }
  for(const [r,tone] of [[103,color(a)],[94,cream],[88,color(c)],[79,color(b)]])disk(192,244,r,tone);
  for(let i=0;i<24;i++){const t=PI*i/12;disk(192+98*cos(t),244+98*sin(t),3.5,cream)}
  for(let j=0;j<390;j++){
    g.fillStyle=j%2?'#fff5d13b':'#753d3512';
    g.fillRect(j*79%384,j*173%512,1.5+j%13,1.4)
  }
  g.strokeStyle=ink;g.lineWidth=12;g.strokeRect(0,0,384,512);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  return map
}

function sheet(){
  const g=new T.BufferGeometry(),v=[],uv=[],idx=[];
  // Rays to all four edges include the corners exactly. Subdivide along
  // the rays, keeping the crown curved rather than stretching a flat card.
  let i=0;
  for(const [x,y,a,b] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]]){
    for(let j=0;j<18;j++,i++){
      const u=x+(a-x)*j/18,h=(y+(b-y)*j/18)*4/3;
      const f=.364/Math.hypot(u,h-.0625);
      for(let q=0;q<=4;q++){
        const t=f+(1-f)*q/4,r=u*t,s=.0625+(h-.0625)*t;
        v.push(r,s+.11*(1-r*r)*Math.max(0,s),-.205*(1-r*r));
        uv.push(.5+r/2,.5+s*.375);
        if(q<4){
          const k=i*5+q,n=((i+1)%72)*5+q;
          idx.push(k,k+1,n+1,k,n+1,n)
        }
      }
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);return g
}
export function shield(k,x,y,z,angle,tilt,roll,r,index){
  k.kiteSheets??=new Map();
  if(!k.kiteSheets.has(index))k.kiteSheets.set(index,new T.MeshBasicMaterial({map:print(index),side:T.DoubleSide}));
  k.shape(k.kiteFrame??=sheet(),x,y,z,r,r,r,0xffffff,angle,tilt,roll,k.kiteSheets.get(index));
  const q=new T.Quaternion().setFromEuler(new T.Euler(tilt,angle,roll,'YXZ'));
  const at=(u,v,d)=>new T.Vector3(u*r,v*r,d*r).applyQuaternion(q).add(new T.Vector3(x,y,z)).toArray();
  // Bamboo spars and bindings are visible on the near face.
  for(const slope of [-1.32,0,1.32]){
    let last;
    for(let i=-4;i<=4;i++){
      const u=i/4,v=u*slope,p=at(u,v+.11*(1-u*u)*Math.max(0,v),.029-.205*(1-u*u));
      if(last)k.rod(last,p,.012*r,0x82452c);
      last=p
    }
  }
  k.rod(at(0,-1.332,-.18),at(0,1.482,-.18),.013*r,0x714028);
  k.ball(...at(0,0,-.158),.055*r,.052*r,.05*r,0xffba5b,true)
}
