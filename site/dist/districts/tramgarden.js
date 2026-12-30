import {face,iron,ink,cream,wood,brass,strand} from './streets.js';
import {museumPath} from './tramline.js';
import {streetPrint} from './tramprint.js';

const [[x,z],[tx,tz]]=museumPath.slice(-3);
const angle=Math.atan2(z-tz,tx-x),span=Math.hypot(tx-x,tz-z);
const jade=0x225557,berry=0x9f3432;

function bench(k,p,u,s){
  const v=s*2.443;
  for(const l of [-1,1]){
    p.box(u+l*.912,.233,v,.072,.472,.606,iron);
    p.box(u+l*.912,.673,v+s*.317,.069,.735,.073,jade);
    p.box(u+l*.912,.626,v,.068,.079,.698,iron)
  }
  for(let j=-1;j<=1;j++){
    p.box(u,.465,v+j*.194,2.337,.063,.181,wood);
    p.box(u,.796+j*.154,v+s*.259,2.337,.138,.061,wood);
    for(const l of [-1,1])p.ball(u+l*.914,.796+j*.154,v+s*.224,.022,.022,.018,brass)
  }
  const [a,,b]=p.point(u,0,v);k.shadow(a,.028,b,3.7,1.682,angle);
  p.wall(u,v,2.326,.655,1.04)
}
function frame(k,p,u,s,inkIndex){
  const [a,,b]=p.point(u,0,s*2.81),r=angle+(s>0?Math.PI:0)-s*.376;
  const f=face(k,a,b,r);
  for(const sign of [-1,1]){
    f.cyl(sign*1.146,1.174,0,.065,2.34,jade);
    f.cyl(sign*1.146,.265,0,.123,.53,iron);
    f.ball(sign*1.146,2.394,0,.106,.108,.102,brass)
  }
  f.box(0,1.527,0,2.287,1.645,.125,jade);
  f.box(0,2.337,0,2.45,.073,.296,brass);
  f.box(0,2.291,.092,2.278,.033,.081,0xffc86b,0,0,0,true);
  for(const t of [-1,1]){
    const yaw=t<0?Math.PI:0;
    k.sign('전차길 풍경 '+inkIndex,...f.point(0,1.606,.067*t),2.078,1.063,r+yaw,null,null,true,
      (g,w,h)=>streetPrint(g,w,h,inkIndex));
    f.sign(inkIndex?'전차를 기다리는 밤':'돈의문에서 박물관까지',0,.913,.073*t,2.065,.266,'#1c494b','#ffde95',true,yaw)
  }
  f.wall(0,0,2.409,.227,2.44)
}
function planter(k,p,u,s){
  const v=s*2.177;
  p.box(u,.177,v,3.826,.348,.636,0x855243);
  p.box(u,.35,v,3.907,.103,.69,0xc68d62);
  p.box(u,.417,v,3.789,.047,.576,0x614941);
  for(let j=0;j<22;j++){
    const b=u+(j-10.5)*.167,d=v+.153*Math.cos(3*j);
    const h=.57+.086*Math.cos(j*57+u);
    k.bud(...p.point(b,h-.08,d),.218,.216,.226,j%2?0x617c48:0x3c7054);
    for(let i=-1;i<=1;i++){
      k.bud(...p.point(b+.077*i,h+.109+.042*Math.cos(i*3),d-.067*i),.054,.057,.053,
        [0xffbc58,0xff7881,0xffcf8c,0xea6341][(j+i+1)%4])
    }
  }
  p.wall(u,v,3.854,.661,.82)
}

// A slim strip along the last 27.5 m of the existing 1.8 m footpath.
// The lamp bases and benches stay on the grass outside the kerb.
export function tramGarden(k,owns){
  if(!owns((x+tx)/2,(z+tz)/2))return;
  const p=face(k,x,z,angle);
  const steps=36,w=span/steps;
  p.box(span/2,.001,0,span,.016,1.944,0x806765);
  for(let j=0;j<steps;j++){
    const u=(j+.5)*w;
    p.box(u,.011,0,w-.014,.008,1.513,[0xd4ad90,0xc19984,0xcfa88d,0xd4b79b][j%4]);
    for(const s of [-1,1]){
      p.box(u,.012,s*.863,w-.016,.012,.185,j%4===0?brass:0x9d5448);
      if(j%4===0)p.box(u,.019,s*.86,.068,.006,.068,cream,Math.PI/4,0,0,true)
    }
  }
  for(const s of [-1,1]){
    for(const u of [6.117,14.068,22.019]){
      const v=1.731*s;
      p.cyl(u,1.766,v,.067,3.528,jade);
      p.cyl(u,.258,v,.156,.516,iron,.105);
      p.cyl(u,3.118,v,.288,.157,jade);
      p.cyl(u,3.389,v,.218,.417,0xffde90,.24,true);
      p.cyl(u,3.684,v,.35,.204,berry,.06);
      p.ball(u,3.837,v,.066,.085,.065,brass);
      p.glow(u,3.39,v,2.639);p.wall(u,v,.33,.33,3.87);
      if(u<22)strand(k,p.point(u,3.725,v),p.point(u+7.951,3.725,v),.682,14,[0xffcb82,0xffedbd,0xffa354],.054)
    }
    for(const u of [9.982,18.033]){
      if((u<14)===(s>0))bench(k,p,u,s);else planter(k,p,u,s);
      const [a,,b]=p.point(u,0,s*4.901);
      k.tree(a,b,.815,s<0?1:0)
    }
    for(const u of [5.532,22.871]){
      const [a,,b]=p.point(u,0,s*5.923);
      k.tree(a,b,.988,s<0?0:2)
    }
  }
  frame(k,p,4.107,-1,0);frame(k,p,23.37,1,2);
  const [a,,b]=p.point(14.068,0,0);k.pool(a,b,angle,12,4.5)
}
