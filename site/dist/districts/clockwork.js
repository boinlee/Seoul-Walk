import * as T from 'three';
import {paintedModel,TAU,rng} from './waterfront.js';
import {exhibits} from './transfer.js';
import {face,iron,brass,cream,ink,wood,strand} from './streets.js';

const {sin,cos,PI}=Math;
const red=0xcd3830,jade=0x247575,gold=0xffbc55,teal=0x123e4c,light=0xffea96;
const petals=[0xff988e,0xf85d80,0xffdf69,0xffbded,0xffefff,0xb5a3ff];
function engine(){
  // Local +X points through the smokebox. Connect the axles on both sides.
  return paintedModel(p=>{
    p.box(0,.84,0,4.5,.27,1.76,teal);
    p.box(0,1,0,4.69,.12,1.9,red);
    p.box(-1.346,1.99,0,1.55,1.93,1.74,jade);
    for(const side of [-1,1]){
      const z=side*.89;
      for(const x of [-1.685,-1.006]){
        p.box(x,2.278,z,.629,.96,.058,gold);
        p.box(x,2.278,z*1.043,.52,.84,.03,light,true);
        p.box(x,2.43,z*1.069,.53,.066,.029,teal)
      }
      for(const y of [1.149,1.67,2.873])p.box(-1.342,y,z,1.564,.056,.059,gold);
      p.box(-1.356,1.413,z*1.02,1.108,.366,.068,red);
      for(const x of [-1.564,-.422,.721,1.64]){
        const r=x>1?.352:.523,h=r+.093;
        p.tube([x,h,.612*side],[x,h,.941*side],r,ink,false,r,24);
        p.tube([x,h,.941*side],[x,h,.986*side],r*.81,red,false,r*.81,24);
        for(let j=0;j<8;j++){
          const a=j*PI/4;
          p.tube([x,h,side],[x+sin(a)*r*.814,h+cos(a)*r*.814,side],.029,gold)
        }
        p.tube([x,h,side],[x,h,side*1.08],.129,gold)
      }
      p.tube([-1.56,.607,side*1.077],[.72,.607,side*1.077],.058,cream);
      p.tube([-.57,1.799,side*.738],[1.897,1.799,side*.738],.052,gold)
    }
    p.box(-1.35,3.037,0,2.07,.208,2.054,red);
    p.box(-1.35,3.171,0,1.95,.083,1.927,gold);
    p.tube([-.624,1.626,0],[1.912,1.626,0],.67,teal,false,.67,24);
    for(const x of [-.32,.32,1.14,1.876])p.tube([x,1.626,0],[x+.087,1.626,0],.687,gold,false,.687,24);
    p.tube([1.947,1.626,0],[2.025,1.626,0],.539,red,false,.539,24);
    p.tube([2,1.626,0],[2.149,1.626,0],.286,light,true,.286,24);
    p.tube([1.345,2.17,0],[1.345,2.831,0],.192,red,false,.309);
    p.tube([1.345,2.83,0],[1.345,3.096,0],.383,ink,false,.35);
    p.tube([1.345,3.09,0],[1.345,3.17,0],.368,gold);
    p.oval(.273,2.228,0,.334,.411,.334,gold);
    for(let i=-3;i<=3;i++)p.tube([2.077,.884,i*.231],[2.536,.193,i*.287],.06,red)
  })
}
function puff(k,p,x,y,z,scale){
  const vapour=paintedModel(q=>q.oval(0,0,0,.49,.382,.436,0xfff4dc,true));
  const group=new T.Group();k.group.add(group);
  const material=vapour.children[0].material;
  material.transparent=true;material.opacity=.65;material.depthWrite=false;
  const parts=Array.from({length:6},()=>vapour.clone());group.add(...parts);
  k.tick(t=>parts.forEach((o,i)=>{
    const v=(i/6+t*.285)%1;
    o.position.set(...p.point(x+scale*(.27*sin(v*8)-v*v*3.42),y+scale*v*3.68,z+.12*sin(v*11)));
    o.scale.setScalar(scale*(.145+1.06*sin(PI*v)**.722))
  }))
}
function flowers(p,u,y,v,n,w,seed){
  const rand=rng(seed);
  for(let i=0;i<n;i++){
    const a=rand(-w,w)+u,b=v+rand(-.51,.51),h=y+rand(.226,1.13);
    const c=petals[i%6],r=rand(.12,.272);
    p.rod([a,y-.12,b],[a,h,b],.024,0x49805e);
    p.ball(a+.087,h-.165,b,.172,.067,.082,0x8bb64e);
    for(let j=0;j<5;j++){
      const t=TAU*j/5+seed;
      p.ball(a+r*cos(t),h+r*sin(t),b,.115*r*7,.117*r*7,r*.49,c,j%2===0)
    }
    p.ball(a,h,b+r*.29,r*.67,r*.67,r*.607,0xffbc4b,true)
  }
}
function flowerCar(k,x,z,a){
  const p=face(k,x,z,a);
  p.box(0,.195,0,18.89,.39,4.15,0x583849);
  p.box(0,.373,0,18.92,.09,4.17,gold);
  for(let i=-14;i<=14;i++)p.box(i*.65,.46,0,.42,.093,3.89,wood);
  for(const s of [-1,1])p.box(0,.574,s*1.25,18.91,.161,.118,iron);
  const loco=engine();k.group.add(loco);loco.scale.setScalar(1.58);
  loco.position.set(...p.point(4.6,.55,0));loco.rotation.y=a;
  puff(k,p,6.725,5.562,0,1.2);
  p.sign('서울  03',2.47,2.787,1.513,1.6,.453,'#9b292a','#fffbca',true);
  for(const [i,u] of [-5.833,-1.103].entries()){
    const paint=i?0x244f69:0x953447;
    p.box(u,1.824,0,4.52,1.281,2.82,paint);
    for(const y of [1.265,2.436])p.box(u,y,0,4.57,.133,2.94,gold);
    for(const s of [-1,1]){
      const w=u+s*1.432;
      p.rod([w,1.191,-1.31],[w,1.191,1.31],.581,ink);
      p.rod([w,1.191,1.31],[w,1.191,1.39],.453,red);
      p.rod([w,1.191,1.39],[w,1.191,1.45],.212,gold)
    }
    flowers(p,u,2.51,0,28,2.04,542+i);
    p.sign(i?'꽃  열  차':'상 왕 십 리',u,1.863,1.431,3.72,.723,i?'#253351':'#803042','#fff1b7',true)
  }
  for(const x of [-8.916,8.916]){
    p.cyl(x,3.739,-1.74,.077,7.4,teal);
    p.ball(x,7.6,-1.74,.22,.27,.22,light,true);
    p.glow(x,7.6,-1.74,2.7,gold)
  }
  strand(k,p.point(-8.916,7.574,-1.74),p.point(8.916,7.574,-1.74),1.715,24,[cream,0xff859a,gold],.121);
  k.pool(x,z,a,26,14,0xff9f6e)
}
function dial(k,p,angle){
  const height=9.842;
  for(const [r,z,c] of [[2.358,1.811,teal],[2.232,1.92,gold],[2.11,2.012,ink],[2.031,2.058,cream]])
    p.rod([0,height,z-.184],[0,height,z],r,c,c===cream);
  for(let i=0;i<60;i++){
    const a=i*TAU/60,major=i%5===0;
    p.box(1.833*sin(a),height+1.833*cos(a),2.088,major?.095:.037,major?.282:.111,.065,major?teal:brass,0,0,-a)
  }
  for(const [x,y,n] of [[0,1.377,12],[0,-1.406,6],[1.44,0,3],[-1.44,0,9]])
    p.sign(String(n),x,height+y,2.119,.569,.47,'transparent','#113e4c');
  for(const i of [0,1]){
    const length=i?1.649:1.123;
    const hand=paintedModel(q=>{
      q.box(0,length*.42,0,i?.087:.16,length*1.126,.058,i?red:teal);
      q.oval(0,0,.046,.15,.15,.081,gold)
    });
    const pivot=new T.Group();pivot.position.set(...p.point(0,height,2.176+i*.118));pivot.rotation.y=angle;
    pivot.add(hand);k.group.add(pivot);
    k.tick(()=>{hand.rotation.z=-TAU*k.climate.minutes/(i?60:720)})
  }
}
function tower(k,x,z,a){
  const p=face(k,x,z,a),base=0x204651;
  for(const [r,h,y,c] of [[3.866,.47,.235,teal],[3.576,.186,.556,gold],[3.326,.572,.912,base],[2.83,.15,1.256,brass]])
    p.cyl(0,y,0,r,h,c);
  p.box(0,4.322,0,3.95,6.202,3.96,0x8d453c);
  p.box(0,9.697,0,3.684,4.564,3.684,teal);
  for(const side of [-1,1])for(const dir of [-1,1]){
    const u=1.871*side,v=1.889*dir;
    p.cyl(u,4.419,v,.196,6.381,teal);
    p.cyl(u,4.5,v,.135,5.821,gold);
    for(const h of [1.317,4.48,7.288,11.889])p.cyl(u,h,v,.277,.272,gold);
    for(let i=0;i<2;i++){
      const y=2.756+i*3.01;
      p.box(side*2.022,y,dir*.795,.119,1.969,1.217,base);
      p.box(side*2.101,y,dir*.795,.075,1.67,1.016,light,0,0,0,true);
      p.box(side*2.165,y,dir*.795,.046,1.71,.084,teal);
      p.box(side*2.165,y+.303,dir*.795,.043,.078,1.047,teal)
    }
  }
  for(const y of [1.49,4.331,7.511,11.926]){
    p.box(0,y,0,4.774,.28,4.618,teal);
    p.box(0,y+.176,0,4.818,.087,4.689,gold,0,0,0,true)
  }
  p.box(0,2.747,2.058,2.543,2.367,.185,teal);
  for(let i=-3;i<=3;i++)p.box(.314*i,2.699,2.186,.25,2.028,.113,light,0,0,0,true);
  p.sign('왕십리 시계탑',0,2.285,2.281,2.42,.732,'#163541','#fff6ca',true);
  p.box(0,5.893,2.031,2.857,2.506,.103,ink);
  const pendulum=paintedModel(q=>{
    q.tube([0,0,0],[0,-1.739,0],.059,gold,true);
    q.tube([0,-1.68,0],[0,-1.68,.078],.453,gold,true,.453,32);
    q.ring(0,-1.68,.098,.328,.047,brass)
  });
  const pivot=new T.Group();k.group.add(pivot);pivot.position.set(...p.point(0,7.014,2.209));
  pivot.rotation.y=a;pivot.add(pendulum);k.tick(t=>pendulum.rotation.z=.425*sin(t*3.14159));
  for(let j=0;j<4;j++)dial(k,face(k,x,z,a+PI*j/2),a+PI*j/2);
  p.cyl(0,13.05,0,3.438,1.969,teal,.835);
  p.cyl(0,14.226,0,.831,.483,base);
  p.cyl(0,14.645,0,.81,.541,gold,.083);
  p.ball(0,15.076,0,.274,.277,.274,light,true);p.glow(0,15.076,0,5.1,gold);
  const rail=new T.Group();
  k.group.add(rail);rail.rotation.y=a;rail.position.set(x,0,z);
  const track=paintedModel(q=>{
    for(const r of [4.78,5.504])q.ring(0,3.36,0,r,.067,gold,true,PI/2,90);
    for(let i=0;i<48;i++){
      const u=sin(i*TAU/48),v=cos(i*TAU/48);
      q.tube([u*4.52,3.308,v*4.52],[u*5.705,3.308,v*5.705],.093,teal);
      if(i%4===0)q.tube([u*2.551,1.191,v*2.551],[u*5.433,3.239,v*5.433],.083,brass);
      if(i%2===0)q.oval(u*5.666,3.359,v*5.666,.093,.093,.093,light,true)
    }
  });
  rail.add(track);
  for(let i=0;i<4;i++){
    const coach=i===0?engine():paintedModel(q=>{
      q.box(0,1.197,0,3.713,1.586,1.688,i%2?red:jade);
      q.box(0,2.096,0,3.893,.268,1.903,teal);
      q.box(0,.554,0,3.86,.136,1.792,gold,true);
      for(const s of [-1,1]){
        for(let j=-1;j<=1;j++)q.box(j*1.116,1.428,s*.866,.92,.745,.083,light,true);
        for(const d of [-1,1])q.tube([d*1.212,.336,0],[d*1.212,.336,.912*s],.34,ink)
      }
    });
    coach.scale.setScalar(.55);rail.add(coach);
    k.tick(t=>{
      const dt=t-(k.showtime??-100);
      const theta=(dt>=0&&dt<10?-.377+dt*.684:t*.331)-i*.521;
      coach.position.set(5.14*sin(theta),3.435,5.14*cos(theta));coach.rotation.y=theta
    })
  }
  for(let i=0;i<36;i++){
    const phi=i*TAU/36;
    p.box(5.301*sin(phi),.031,5.301*cos(phi),.786,.019,1.671,i%3?0xb97454:0xd59a67,phi);
    if(i%3===0)p.box(5.674*sin(phi),.047,5.674*cos(phi),.121,.016,.61,gold,phi,0,0,true);
    const u=4.353*sin(phi),v=4.353*cos(phi);
    if(i<2||i>34)continue;
    p.ball(u,.244,v,.621,.328,.531,i%2?0x557748:0x375843);
    for(let j=-1;j<=1;j++)p.ball(u+.257*j,.515+.067*j,v,.157,.157,.154,petals[(i+j)%6],true)
  }
  k.pool(x,z,0,19,19,0xffb46d)
}

export function clockwork(k,owns){
  for(const e of exhibits.slice(0,2)){
    const [x,z]=e.target;
    if(owns(x,z)){
      k.feature=e.key;
      (e.index?tower:flowerCar)(k,x,z,e.angle)
    }
  }
}
