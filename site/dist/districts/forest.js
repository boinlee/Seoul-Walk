import {pine} from './wildart.js';
import {viewingLane} from './wildpath.js';
// One low, planted verge per side of a mapped trail. The two paths drawn
// alongside the South Circuit sometimes run only three metres apart. Reject
// both beds in that gap so there is always room to cross.
import * as T from 'three';
import {lineDistance,obstructed} from './geography.js';
import {face,wood,brass,iron,strand} from './streets.js';
import {rng} from './waterfront.js';
import {summitClear} from './summit.js';

const {sin,cos,PI,atan2,floor,hypot}=Math;
const hills=new Set([124000534,83000045,83000426,74000016,84000036,84000267]);
const footways=new Set([8151,200866,200840,200842,200843,8150,8153,8126,209433,
  199891,199892,208902,116003,8158,30429,199927,203790,178797,120267,178788]);
export const isHill=f=>f.kind==='p'&&hills.has(f.id);
export const trail=f=>footways.has(f.id)||/^(필동 가는길|남산(북|남)측|남산하늘숲길|서울한양도성.*남산)/.test(f.name);
export function forestFloor(g,x,z,cell,cache){
  const tile=cache.get('trail').image;
  const grass=g.createPattern(tile,'repeat');
  grass.setTransform(new DOMMatrix().scale(10/tile.width));
  g.fillStyle=grass;g.globalAlpha=.24;g.fillRect(x,z,cell,cell);
  // Broad strokes break up the tiled lawn under the smaller flower heads.
  const random=rng(x*173+z*719);
  g.globalAlpha=.19;
  for(let i=0;i<360;i++){
    g.fillStyle=['#98ad70','#838e5c','#616e48','#dcbe78'][i%4];
    g.beginPath();g.ellipse(x+random(0,cell),z+random(0,cell),random(.69,4.1),random(.42,1.9),random(0,PI),0,2*PI);g.fill()
  }
  g.globalAlpha=1
}
// Each overhead is one fixture. Choose both feet together so a crossing
// or a neighbouring carriageway never ends up with a lamp in its centre.
function moonGate(k,x,z,a,r,seed){
  const p=face(k,x,z,a+PI/2),h=4.83;
  for(const s of [-1,1]){
    p.cyl(s*r,h/2,0,.067,h,0x644435);
    p.cyl(s*r,.31,0,.127,.62,iron);
    p.cyl(s*r,4.73,0,.113,.178,brass);
    p.ball(s*r,h+.12,0,.126,.162,.126,0xffc982,true);
    p.glow(s*r,h+.12,0,1.52,0xffa445);
    p.wall(s*r,0,.173,.173)
  }
  const gold=[0xffdd83,0xffbd69,0xfff2b2],rose=[0xffab80,0xff7f62,0xffdf98];
  const tones=seed%2?gold:rose;
  strand(k,p.point(-r,h,0),p.point(r,h,0),.44,11,tones,.057);
  for(const j of [-2,-1,0,1,2]){
    const u=r*j*.347,y=h-1.028+.077*j*j+(j%2?.189:0),c=tones[(j+3)%3];
    p.rod([u,h-.44*(1-(u/r)**2),0],[u,y,0],.013,brass);
    if(j===0){
      // The illuminated paper moon sits inside a second thin brass hoop.
      p.ball(u,y,0,.321,.321,.089,0xffebb2,true);
      for(let i=0;i<20;i++){
        const pt=b=>[u+.4*cos(b*PI/10),y+.4*sin(b*PI/10),0];
        p.rod(pt(i),pt(i+1),.02,brass)
      }
      p.glow(u,y,0,2.911,0xffbb53)
    }else{
      for(let i=0;i<5;i++){
        const b=i*PI*.4;
        p.box(u+.079*sin(b),y+.079*cos(b),0,.085,.223,.055,c,0,0,-b,true)
      }
      p.glow(u,y,0,1.42,c)
    }
  }
  k.pool(x,z,0,8.82,8.82,0xffaa61)
}
function lightPost(k,p,variant){
  p.cyl(0,.519,0,.075,1.038,wood);
  p.cyl(0,.135,0,.132,.27,iron);
  p.cyl(0,.931,0,.156,.068,iron);
  const c=[0xffcc84,0xffefbc,0xff9471][variant];
  p.cyl(0,1.106,0,.118,.298,c,.137,true);
  p.cyl(0,1.271,0,.201,.089,iron,.04);
  p.glow(0,1.124,0,1.82,c);
  const [x,,z]=p.point(0,0,.23);
  k.pool(x,z,0,6.4,6.4,0xffa945);
  p.wall(0,0,.21,.21,1.33)
}
function trailSign(p,label,seed){
  p.box(0,1.35,0,.175,2.7,.164,wood);
  p.box(0,2.712,0,.244,.058,.224,brass);
  p.box(0,2.23,0,1.978,.61,.16,0x4b312c);
  p.box(0,1.643,0,1.643,.392,.16,0x4e443d);
  for(const s of [-1,1]){
    const a=s<0?PI:0;
    p.sign(label,0,2.23,.086*s,1.921,.545,'#284c44','#fff2c6',false,a);
    p.sign(['남산공원','한양도성','남산 숲길'][seed],0,1.643,s*.086,1.572,.352,'#714834','#ffddb0',false,a)
  }
  // The two-sided sign extends well beyond the narrow physical post.
  p.shade(0,2.58,.45);
  p.wall(0,0,.228,.218)
}
function rope(p,w,m){
  for(let i=-3;i<=3;i++)p.wall(i*w*2/7,0,2*w/7,.055,.78);
  const tint=m%3===0?0xf7864a:0xffcb69;
  for(const j of [-1,1]){
    const a=j*w;
    p.box(a,.422,0,.153,.848,.151,wood);
    p.box(a,.872,0,.166,.041,.166,brass);
    p.wall(a,0,.17,.17,.95);
    for(const y of [.39,.74]){
      p.rod([a,y,0],[a*.5,y-.112,0],.024,0xcdad80);
      p.rod([a*.5,y-.112,0],[0,y-.149,0],.024,0xcdad80)
    }
    for(let i=1;i<=2;i++){
      const x=j*w*i/3;
      p.box(x,.592+.041*i,0,.056,.125,.074,tint,0,0,0,true)
    }
  }
}
// No transparent petals, shared canvases or per-flower draw calls. Each patch
// contributes coloured triangles to one opaque flower mesh in its own block.
export function plantBed(){
  const vertices=[],colors=[],seeds=[];
  const palette=[0xed9376,0xffcc69,0xffeaa4,0xd28099,0xe4b0eb,0xffeed1,
    0x677435,0x586938,0x94a33d,0xb8aa43,0xcc8254].map(v=>new T.Color(v));
  function tri(a,b,c,i){
    vertices.push(...a,...b,...c);
    const {r,g,b:blue}=palette[i];
    colors.push(r,g,blue,r,g,blue,r,g,blue)
  }
  // Fan blades curl just above the path. Distribute most of them at the
  // verge and a few across the middle, leaving the path markings legible.
  const fans=[],pigment=[];
  const gold=[0xf6ba31,0xf98b2f,0xffde57,0xe97332,0xffefa3].map(v=>new T.Color(v));
  function fallen(p,random){
    for(let i=0;i<32;i++){
      const u=random(-2.15,2.15),v=random(.81,1.72)+(i%4===0?random(0,2.05):0);
      const a=random(-PI,PI),r=random(.058,.158),col=gold[i%5];
      const pt=(angle,b,h)=>p.point(u+r*sin(a+angle)*b,.001+r*h,v+r*cos(a+angle)*b);
      const fan=(a,b,c,tint)=>{
        fans.push(...a,...b,...c);
        for(let j=0;j<3;j++)pigment.push(col.r*tint,col.g*tint,col.b*tint)
      };
      const base=pt(0,0,.014);
      fan(pt(0,-.46,0),pt(-.51,.27,.06),pt(.51,.27,.06),.67);
      for(let j=-3;j<3;j++){
        const edge=i=>pt(i*.343,i===0?.648:.98,.146+.043*cos(i*3));
        fan(base,edge(j),edge(j+1),j%2?.87:1)
      }
    }
  }
  function patch(p,seed,zone){
    const random=rng(seed),kind=seed%3;
    const height=.24+kind*.09;
    fallen(p,random);
    for(let j=0;j<34;j++){
      const u=random(-1.69,1.69),v=random(-.71,.83);
      const h=height*random(.78,1.68)*(1-.39*Math.abs(u)/1.7);
      const base=p.point(u,0,v);
      for(let i=0;i<4;i++){
        const a=i*2.4+j,dx=sin(a),dz=cos(a),w=random(.032,.115);
        tri(p.point(u-w*dz,-.024,v+w*dx),p.point(u+w*dz,-.024,v-w*dx),
          p.point(u+.277*dx,h*random(.54,1.215),v+.277*dz),6+(j+i)%4)
      }
      if(j%4===0)continue;
      const c=p.point(u,h+.062,v);
      tri(base,p.point(u+.019,0,v+.015),c,7);
      const r=random(.055,.117);
      for(let i=0;i<5;i++){
        const a=i*PI*.4+u;
        const leaf=(b,s,t)=>p.point(u+r*sin(b)*s,h+.062+r*t,v+r*cos(b)*s);
        const tip=leaf(a,1,.55),l=leaf(a-.522,.68,.21),b=leaf(a+.522,.68,.21);
        const tone=j%7?zone:5;
        tri(c,l,tip,tone);tri(c,tip,b,tone);tri(l,b,leaf(a,.15,.43),1)
      }
      if(j%7===3)seeds.push(...p.point(u,h+random(.39,2.25),v))
    }
  }
  function finish(k){
    if(!vertices.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    const mesh=new T.Mesh(g,m);k.group.add(mesh);
    const litter=new T.BufferGeometry();
    litter.setAttribute('position',new T.Float32BufferAttribute(fans,3));
    litter.setAttribute('color',new T.Float32BufferAttribute(pigment,3));
    const scattered=new T.Mesh(litter,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    k.group.add(scattered);
    const lights=new T.BufferGeometry();
    lights.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
    const sparkle=new T.ShaderMaterial({
      uniforms:{uNow:{value:0},uNight:{value:0}},
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        uniform float uNow, uNight;
        varying float vGlow;
        void main(){
          float phase=position.x*3.54+position.z*1.35;
          float t=uNow*.52+phase;
          vec3 offset=vec3(.38*cos(t),.23*sin(t*1.88),.29*sin(t));
          vec4 pt=modelViewMatrix*vec4(position+offset,1.);
          gl_Position=projectionMatrix*pt;
          gl_PointSize=clamp(114./max(1.,-pt.z),1.,29.);
          vGlow=uNight*(.22+.78*pow(.5+.5*sin(3.7*t),2.))*(1.-smoothstep(16.,43.,-pt.z));
        }`,
      fragmentShader:`
        varying float vGlow;
        void main(){
          float d=length(gl_PointCoord-.5);
          float light=.63*exp(-d*d*29.)+.94*(1.-smoothstep(.05,.143,d));
          gl_FragColor=vec4(1.,.88,.39,vGlow*light);
        }`
    });
    const glow=new T.Points(lights,sparkle);k.group.add(glow);
    k.tick((t,n)=>{
      m.color.setRGB(1-n*.63,.938-n*.636,.855-n*.363);
      scattered.visible=k.season===2;
      if(scattered.visible)scattered.material.color.setRGB(1-n*.76,.92-n*.69,.86-n*.58);
      mesh.visible=k.season!==3;
      glow.visible=n>.02&&mesh.visible&&!k.precipitation;
      sparkle.uniforms.uNow.value=t;sparkle.uniforms.uNight.value=n
    })
  }
  return {patch,finish}
}
// Place a second, irregular layer beyond the rope fence. Use the same
// batch as foreground foliage, even on long runs between two clearings.
function grove(k,p,seed,band){
  const random=rng(seed);
  const trees=seed%7;
  if(trees===1||trees===5)pine(k,p,0,-.4,random(.86,1.51));
  if(trees===2||trees===4){
    for(let i=-1;i<=1;i++){
      const x=i*1.426,h=random(.78,1.56)+(i===0?.96:0);
      k.ball(...p.point(x,.19,-.56),1.51,h,1.31,i===0?0x645561:0x82736d);
      k.crown(...p.point(x,h,-.56),2.82,.886,2,0xc6dea8)
    }
  }
  for(let i=-2;i<=2;i++){
    const x=i*1.22,z=random(-.32,1.28),h=random(.92,2.462);
    k.crown(...p.point(x,h*.35,z),random(2.12,3.69),h,2,0xb1dfc7);
    k.crown(...p.point(x+.376,h*.214,z+.828),2.283,h*.713,(i+seed)%4===2?band%2:2);
    if(trees!==6)continue;
    const y=h+.84;
    p.rod([x,.03,z],[x,y,z],.044,wood);
    k.bud(...p.point(x,y,z),.148,.243,.155,band%2?0xffc892:0xff9882,true);
    p.glow(x,y,z,2.155,0xffb450)
  }
}
export function woodland(k,features,roads,owns,occupied){
  if(!features.some(isHill))return;
  const bed=plantBed(),arches=[];
  const open=(x,z,r)=>!viewingLane(x,z)&&!summitClear(x,z)&&!obstructed(features,x,z)&&
    !roads.some(q=>lineDistance(x,z,q.line)<q.f.width/2+r);
  for(const {f,line:s} of roads){
    if(f.bridge||!trail(f))continue;
    const dx=s.dx/s.l,dz=s.dz/s.l,a=atan2(-dz,dx),step=4.38;
    const start=((f.id%11+.303-s.offset)%step+step)%step;
    for(let u=start;u<s.l;u+=step){
      const x=s.x+u*dx,z=s.z+u*dz;
      if(x<7200||x>9050||z<3500||z>5220)continue;
      const n=floor((s.offset+u)/step)+f.id;
      if(n%14===3&&owns(x,z)&&x>7880&&f.type!==4&&!arches.some(([u,v])=>hypot(u-x,v-z)<24)){
        const r=f.width/2+1.02;
        const ends=[-1,1].map(side=>[x+side*dz*r,z-side*dx*r]);
        if(ends.every(([u,v])=>open(u,v,.536)&&!occupied.some(([i,j])=>hypot(i-u,j-v)<1.65))){
          moonGate(k,x,z,a,r,floor(n/14));arches.push([x,z]);occupied.push(...ends)
        }
      }
      const band=z<4040?4:x>8590?0:z>4750?1:x>8140?3:2;
      for(const sign of [-1,1]){
        const seed=13*n+(sign===1?5:0);
        if(seed%4!==0){
          const edge=sign*(f.width*.5+5.48+.86*(seed%5)),i=x-dz*edge,j=z+dx*edge;
          if(owns(i,j)&&open(i,j,3.46)&&!occupied.some(([u,v])=>hypot(u-i,v-j)<3.289)){
            grove(k,face(k,i,j,a+(sign>0?PI:0)),seed,band);
            occupied.push([i,j])
          }
        }
        const offset=sign*(f.width*.5+1.56),r=x-dz*offset,t=z+dx*offset;
        if(!owns(r,t)||!open(r,t,1.16)||occupied.some(([i,j])=>hypot(i-r,j-t)<1.48))continue;
        const p=face(k,r,t,a+(sign>0?PI:0));
        if(seed%8!==3)bed.patch(p,seed,band);
        const op=seed%12;
        if(op===0||op===6)lightPost(k,p,band%3);
        else if(op===1&&f.name&&s.l>5){
          const label=f.name.includes('한양도성')?'한양도성 순성길':f.name.split('(')[0].slice(0,8);
          trailSign(p,label,f.name.includes('한양도성')?1:0)
        }else if(op===2||op===7||op===8){
          const clear=[-1,1].every(side=>open(r+dx*side*1.81,t+dz*side*1.81,.49));
          if(clear)rope(p,1.82,n)
        }else if(op===4||op===10){
          const [i,,j]=p.point(0,0,-1.086);
          if(open(i,j,1.2))k.tree(i,j,1.17+.12*(seed%4),op===4?0:1)
        }
        occupied.push([r,t])
      }
    }
  }
  bed.finish(k)
}
