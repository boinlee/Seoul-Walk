import {ginkgo} from './ginkgo.js';
import {mountedPoem} from './ginkgoreader.js';
import {face,ink,wood,brass,cream,half,strand,canopy} from './streets.js';
const teal=0x17585a,green=0x25484b,gold=0xffc756,coral=0xf8785f,leaf=0x85e4cf;
const paper=[coral,gold,leaf,cream],bindings=[0x883934,0xdd8d43,0x4f7487,0x467e74,0xe7b775,0x83445b];
// Two illuminated fan leaves held up by a continuous brass stem.
function fan(p,u,y,v,size){
  p.rod([u-.21*size,y-.38*size,v],[u,y,v],.022*size,brass);
  for(let i=-6;i<=6;i++){
    if(!i)continue;
    const a=i*.159,r=size*(.99-.14*Math.cos(a*7));
    p.rod([u,y,v],[u+r*Math.sin(a),y+r*Math.cos(a),v],.087*size,i%2?gold:0xffe88a,true)
  }
  p.glow(u,y+.59*size,v+.107,2.48*size,gold)
}
function bookcase(k){
  const {target:[x,z],angle}=ginkgo,p=face(k,x,z,angle);
  k.shadow(x,.018,z,10.1,3.4,angle);
  p.box(0,1.716,-.044,7.437,3.432,.89,green);
  p.box(0,1.96,-.51,6.95,2.18,.08,wood);
  p.sign('은행잎 서가',0,2,-.574,4.26,1.16,'#235158','#ffd891',true,Math.PI);
  p.box(0,.216,.108,7.615,.432,1.34,wood);
  p.box(0,.411,.135,7.71,.132,1.44,brass);
  p.box(0,1.916,.412,3.688,1.912,.093,brass);
  p.sign('송 파   ·   은 행 잎   서 가',0,3.208,.485,3.79,.514,'#174750','#ffdf86',true);
  mountedPoem(k,p);
  for(const side of [-1,1]){
    const u=side*2.74;
    for(const d of [1.92,3.61])p.box(d*side,1.84,.477,.13,2.91,.34,wood);
    for(let i=0;i<4;i++){
      const y=.566+i*.656;
      p.box(u,y,.64,1.62,.086,.542,brass);
      for(let j=0;j<9;j++){
        const a=u+(j-4)*.168,h=.336+.145*(.5+.5*Math.sin(j*8+i*2));
        p.box(a,y+.043+h/2,.647,.151,h,.314,bindings[(j*5+i+side+1)%6]);
        p.box(a,y+.044+h*.72,.809,.132,.024,.014,cream)
      }
    }
    p.box(3.71*side,2.09,.174,.141,4.18,.133,teal);
    p.sign('詩',3.82*side,1.863,.013,.71,.873,'#902f35','#ffe8b0',true,side*half);
    for(const dir of [-1,1])p.rod([3.641*side,3.742,.25],[3.641*side,3.104,dir*.713],.036,brass);
    p.box(side*3.723,2.384,1.114,.168,2.265,.812,ink);
    p.sign('은\n행\n잎',side*3.818,2.384,1.114,.735,2.14,'#194647','#ffe886',true,side*half);
    p.ball(side*3.162,2.916,1.071,.206,.349,.206,cream,true);
    p.glow(side*3.162,2.916,1.08,1.86,gold);
    p.rod([side*3.162,3.165,1.07],[side*3.162,3.604,1.07],.021,ink);
    fan(p,side*2.648,3.89,.3,.788)
  }
  p.box(0,3.725,0,7.95,.212,1.87,teal);
  p.box(0,3.83,0,7.99,.075,1.98,brass);
  canopy(p,0,3.939,.252,7.718,teal,1.015,19);
  p.box(0,.761,.868,3.759,.14,.652,wood);
  for(let j=0;j<5;j++)p.box(-1.31,.885+j*.081,.929,.61,.074,.354,bindings[j],j*.075);
  for(const s of [-1,1])p.box(.896+s*.234,.915,.88,.465,.052,.536,cream,0,-.36,s*.176);
  for(const e of [-1,1])p.cyl(e*1.678,4.049,.147,.041,.45,brass);
  p.box(0,4.269,.147,3.91,.554,.207,green);
  p.sign('길에서 만난 시 한 편',0,4.275,.263,3.677,.448,'#153947','#ffdb83',true);
  k.pool(...ginkgo.at(0,2.1),angle,8.937,6.425,0xffb669)
}
export function shelfWalk(k,owns){
  const {target,angle,at}=ginkgo;
  if(owns(...target))bookcase(k);
  const spans=[-12,-5.52,5.52,12];
  for(const [i,d] of spans.entries()){
    const [x,z]=at(d,5.17);
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle);
    const h=i===0||i===3?4.28:5.09,w=i===3?2.83:3.045;
    for(const side of [-1,1]){
      const v=side*w;
      p.cyl(0,h/2,v,.071,h,teal);
      p.cyl(0,.301,v,.191,.602,green,.14);
      p.wall(0,v,.27,.27,h);
      p.cyl(0,h,v,.119,.132,brass);
      p.ball(0,h+.194,v,.17,.198,.17,cream,true);
      p.glow(0,h+.213,v,1.66,gold);
      if(i===0&&side===1||i===3&&side===-1){
        p.box(0,2.656,v,.186,1.133,1.718,green);
        for(const n of [-1,1]){
          p.sign(n>0?'잠실대교  ↑':'잠실역  ↑',n*.105,2.842,v,1.659,.681,'#1e4e50','#ffefc2',true,n*half);
          p.sign('은 행 잎  서 가',n*.105,2.31,v,1.659,.365,'#693641','#ffdc8f',true,n*half)
        }
      }else{
        for(const y of [2.24,3.11])p.cyl(0,y,v,.102,.118,brass);
        p.cyl(0,2.668,v,.085,.768,cream,.085,true);
        p.glow(0,2.7,v,1.58,gold)
      }
      if(i===1||i===2){
        const dir=side;
        const [u,,b]=p.point(0,0,v);
        k.shadow(u,.016,b,3.412,2.27,angle);
        p.box(0,.38,v+dir*.08,1.738,.695,.872,wood);
        p.box(0,.68,v+dir*.08,1.828,.104,.991,brass);
        p.wall(0,v+dir*.08,1.731,.851,.83);
        for(let j=0;j<18;j++){
          const a=(j%6-2.5)*.263,b=v+dir*.08+(Math.floor(j/6)-1)*.243;
          k.bud(...p.point(a,.788,b),.245,.196,.209,0x40785a);
          k.bud(...p.point(a,.931+.071*Math.sin(j*5),b),.123,.122,.121,paper[j%4],j%3===1)
        }
      }
    }
    strand(k,p.point(0,h,-w),p.point(0,h,w),.787,13,paper,.089);
    for(let j=-1;j<=1;j++){
      const y=h-1.62+.13*Math.abs(j);
      p.rod([0,h-.787+.19*Math.abs(j),j*1.51],[0,y,j*1.51],.013,brass);
      fan(face(k,...at(d,5.17+j*1.51),angle+half),0,y-.196,0,.41)
    }
    k.pool(x,z,angle,6.8,9.16,gold)
  }
}
