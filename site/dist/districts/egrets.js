import * as T from 'three';
import {rng,paintedModel,TAU} from './waterfront.js';
import {face,brass,iron,cream,wood} from './streets.js';
import {riverViews} from './jungnang.js';
const {sin,cos,PI}=Math;
const plum=0x362d49,ivory=0xfff3da,gold=0xffb12c,white=0xfffcf2;
const spot=riverViews[0],angle=Math.atan2(spot.spot[0]-spot.target[0],spot.spot[1]-spot.target[1]);

// The curved neck and head pivot at the breast as the bird dips its bill.
// The two wings have separate hinges at the shoulders.
function egret(k,p,u,v,size,turn,phase){
  const bird=new T.Group(),legs=0x4a3941;
  const body=paintedModel(({tube,oval})=>{
    for(const side of [-1,1]){
      const d=side*.107;
      tube([-.063,.827,d],[-.134+d,.491,d],.032,legs);
      tube([-.134+d,.491,d],[d,.015,d],.023,legs);
      oval(-.134+d,.491,d,.043,.043,.043,legs);
      for(let j=-1;j<2;j++)tube([d,.016,d],[d+.147,.008,d+j*.064],.015,0xbd8436)
    }
    oval(-.05,.929,0,.507,.266,.235,ivory);
    oval(.213,1.011,0,.266,.257,.218,white);
    for(let j=-2;j<=2;j++)tube([-.259,1.015,.046*j],[-.742,1.04-.018*Math.abs(j),.084*j],.1,j%2?0xe8dfdc:ivory,false,.014)
  });
  const neck=paintedModel(({tube,oval})=>{
    const bend=new T.CatmullRomCurve3([[0,0,0],[.108,.13,0],[.069,.324,0],[-.071,.563,0],[-.009,.785,0],[.149,.848,0]].map(q=>new T.Vector3(...q)));
    const pts=bend.getPoints(22);
    for(let i=1;i<pts.length;i++){
      const r=.12-.048*Math.sin(i/22*PI);
      tube(pts[i-1].toArray(),pts[i].toArray(),r,white,false,r*.96);
      oval(...pts[i].toArray(),r,r,r,white)
    }
    oval(.179,.843,0,.207,.134,.127,white);
    tube([.251,.823,0],[.792,.785,0],.073,gold,false,.004);
    tube([.326,.805,0],[.784,.784,0],.009,0x833f24,false,.002);
    for(const s of [-1,1]){
      oval(.243,.857,s*.111,.043,.041,.015,0xf2be39);
      oval(.249,.86,s*.122,.027,.027,.012,plum);
      oval(.26,.868,s*.135,.008,.008,.006,white,true);
      tube([.088,.938,s*.035],[-.221,.879,s*.057],.027,ivory,false,.001)
    }
  });
  neck.position.set(.253,1.035,0);bird.add(body,neck);
  const wings=[-1,1].map(side=>{
    const wing=paintedModel(({oval,tube})=>{
      oval(-.097,-.06,.063*side,.404,.18,.111,white);
      for(let j=0;j<9;j++){
        const t=j/8;
        tube([-.144+t*.362,-.022,.102*side],[-.754+.762*t,-.12-.179*sin(t*PI),side*(.137+.103*t)],.075,j%2?0xf2e7e2:0xfffcf5,false,.024)
      }
    });
    wing.position.set(.077,1.095,side*.124);bird.add(wing);return wing
  });
  bird.scale.setScalar(size);bird.rotation.y=turn+angle;
  bird.position.set(...p.point(u,.027,v));k.group.add(bird);
  const ripple=paintedModel(({tube})=>{
    for(let j=0;j<22;j++){
      const pt=n=>[.66*cos(n*TAU/22),0,.51*sin(n*TAU/22)];
      tube(pt(j),pt(j+.72),.011,0xffdf98,true)
    }
  });
  ripple.children[0].material.transparent=true;
  ripple.position.set(...p.point(u,-.062,v));k.group.add(ripple);
  k.tick(t=>{
    const a=t*1.37+phase,b=sin(.836*t+phase);
    const dip=Math.pow(Math.max(0,b),9);
    neck.rotation.z=-.046+.051*sin(a)-1.32*dip;
    neck.rotation.y=.239*cos(.69*a);
    const stretch=.105+.058*sin(a)+1.089*Math.pow(Math.max(0,-b),12);
    wings[0].rotation.x=stretch;wings[1].rotation.x=-stretch;
    const r=(t*.464+phase)%1;
    ripple.scale.setScalar(.63+r*1.24);
    ripple.children[0].material.opacity=(1-r)*.81
  })
}

// Small plumes are single triangular blades, grouped into one draw per bed.
function reeds(k,p,u,v,w,seed,base=-.11){
  const rand=rng(seed),vertices=[],colors=[];
  const push=(x,y,z,c)=>{
    vertices.push(...p.point(x,y,z));const rgb=new T.Color(c);colors.push(rgb.r,rgb.g,rgb.b)
  };
  const blade=(x,z,h,dx,dz,b,lo,hi)=>{
    push(x-b,base,z+b*.65,lo);push(x+b,base,z-b*.65,lo);push(x+dx,base+h,z+dz,hi)
  };
  for(let j=0;j<Math.ceil(w*12);j++){
    const x=u+rand(-w/2,w/2),z=v+rand(-.94,.94),h=rand(.54,1.35);
    for(let i=0;i<8;i++)blade(x,z,rand(.23,.83)*h,rand(-.64,.64),rand(-.38,.38),.067,0x42634b,i%3?0xcfad63:0x98aa5d);
    const dx=rand(.07,.29);
    blade(x,z,h+.07,dx,0,.024,0x365348,0xa98547);
    const y=h+base-.113;
    for(const s of [-1,1]){
      push(x+dx,y-.188,z,0xd69a54);push(x+dx+s*.074,y+.043,z+.03*s,0xffda93);
      push(x+dx+.183,y+.376,z,0xfff4d8)
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  k.group.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
}
function shallows(k,x,z,a,w,seed,low=false){
  const p=face(k,x,z,a),rand=rng(seed);
  for(let j=0;j<Math.ceil(w*2);j++){
    const u=rand(-w/2,w/2),v=rand(-1.33,1.33),r=rand(.26,.89);
    k.bud(...p.point(u,low?-.18:-.081,v),r,r*.592,r*.78,[0x627169,0x7d7470,0x49465a,0x986f5e][j%4])
  }
  reeds(k,p,0,0,w,seed+321);
  for(let i=0;i<16;i++){
    const u=rand(-w/2-.58,w/2+.58),v=rand(1.12,2.172);
    p.cyl(u,-.073,v,.12+.077*sin(i),.019,i%3?0x58815e:0x99a751);
    if(i%4===0){
      for(let j=0;j<6;j++)k.bud(...p.point(u+.062*sin(j*TAU/6),.022,v+.062*cos(j*TAU/6)),.057,.09,.061,i%8?0xffaaa2:0xffeed8);
      p.ball(u,.071,v,.044,.033,.044,gold,true)
    }
  }
}
function wetland(k){
  const p=face(k,...spot.target,angle);
  egret(k,p,-.467,.28,1.12,.19,.19);
  egret(k,p,.934,-.47,.854,PI-.19,2.372);
  for(const [i,u,v,w] of [[0,-2.81,-1.503,3.7],[1,3.7,-.944,3.3],[2,.768,-4.55,5.42],[3,-5.38,2.51,3.6]]){
    const [x,,z]=p.point(u,0,v);shallows(k,x,z,angle,w,631+i,true)
  }
  const rand=rng(116);
  for(let j=0;j<63;j++){
    const u=rand(-4.5,4.5),v=rand(-2,2.7);
    p.box(u,-.067,v,rand(.067,.48),.005,.014,j%3?0xffcc8c:0xfffada,0,0,0,true)
  }
  for(let i=-3;i<4;i++){
    p.ball(i*.46,-.191,-.11,.449,.263,.412,i%2?0x8d8679:0x635955)
  }
  for(const u of [-2.16,2.873,-1.763,2.577]){
    p.ball(u,.67,-.72,.044,.044,.044,0xffefa5,true);p.glow(u,.682,-.712,1.16,0xffd85c)
  }
}
export function riverBanks(k,owns){
  if(owns(...spot.target))wetland(k);
  const a=Math.atan2(-110.6,99.9),axis=face(k,12909.4,4047.2,a);
  for(let i=0;i<11;i++){
    const side=i%2===0?1:-1;
    if(i===3)continue;
    const [x,,z]=axis.point(12+i*11.81,0,side*(7.46+2.03*sin(i)));
    if(owns(x,z))shallows(k,x,z,a,5+i%4,901+i)
  }
  for(let j=0;j<8;j++){
    const x=12731.2+j*3.37,z=4085+j*10.13;
    if(owns(x,z))shallows(k,x,z,.41,6.38,346+j)
  }
  // Slim stone markers and a timber information panel on the dry landings.
  for(const [x,z,yaw] of [[12873.32,4003.04,.763],[13003.76,4158.15,-2.41]]){
    if(!owns(x,z))continue;
    const p=face(k,x,z,yaw);
    p.box(0,.136,0,2.511,.298,.921,0x675766);
    p.box(0,.36,0,2.196,.15,.675,0xb2997c);
    p.box(0,1,0,1.978,1.183,.436,wood);
    for(const s of [-1,1]){
      p.box(s*1.065,1.039,0,.17,1.883,.512,iron);
      p.sign('살 곶 이 다 리',0,1.172,s*.238,1.932,.661,'#24524b','#ffdda2',false,s<0?PI:0);
      p.sign('중 랑 천',0,.657,s*.24,1.907,.294,'#753e3a','#ffebca',false,s<0?PI:0);
      p.box(0,1.832,.299*s,2.729,.123,.728,iron,0,.286*s)
    }
    p.box(0,1.984,0,2.875,.095,.115,brass);
    p.ball(0,1.602,.265,.044,.042,.043,cream,true);p.glow(0,1.551,.282,1.701,gold)
  }
}
