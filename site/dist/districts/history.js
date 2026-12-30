import {tramGarden} from './tramgarden.js';
import * as T from 'three';
import {makeKit} from './kit.js';
import {face,ink,iron,cream,brass,wood} from './streets.js';
import {tram} from './historyplots.js';
const red=0x9a3b34,teal=0x266559,sky=0x569399,stone=0xb39f91;
const {abs,PI}=Math;

// The four corners of the gate are the surveyed footprint. A single
// tiled roof spans three closed, studded doors. Keep the collision ring.
export function palaceGate(f){
  const k=makeKit(new T.Group()),p=face(k,f.cx,f.cz,Math.atan2(12,17.1));
  p.box(0,.46,0,20.23,.92,13.96,stone);
  for(const s of [-1,1]){
    for(let j=0;j<5;j++)p.box(0,.092+j*.179,s*(7.273-.367*j),13.83,.178,1.02,j%2?0xc5b2a0:stone);
    p.box(s*9.224,3.237,0,.549,4.666,11.632,red);
    for(let j=-4;j<=4;j++)p.box(2.292*j,.536,s*6.903,2.25,.702,.396,0xd3bfb2)
  }
  for(let j=-1;j<=1;j++){
    const u=j*6.118;
    p.box(u,3.209,0,6.09,4.557,.562,red);
    for(const side of [-1,1]){
      p.box(u,3.19,side*.312,.079,4.573,.096,ink);
      for(const y of [1.3,2.37,3.99,5.111]){
        p.box(u,y,side*.343,5.735,.111,.087,0x5a3236);
        for(let i=-5;i<=5;i++)p.ball(u+i*.483,y,side*.395,.074,.076,.064,brass)
      }
      for(const v of [-1,1])p.rod([u+.412*v,3.144,.311*side],[u+.412*v,3.144,.391*side],.183,brass)
    }
  }
  for(const u of [-9.178,-3.059,3.059,9.178])for(const v of [-5.592,0,5.592]){
    p.cyl(u,1.129,v,.572,.617,stone,.514);
    p.cyl(u,3.719,v,.381,4.921,red,.293);
    for(let j=0;j<5;j++){
      p.box(u,5.568+.254*j,v,.97+.392*j,.233,1.01+.37*j,[teal,red,sky,teal,red][j]);
      p.box(u,5.69+.254*j,v,1.002+.39*j,.047,1.034+.37*j,brass)
    }
  }
  p.box(0,6.981,0,20.955,.487,14.154,teal);
  for(const s of [-1,1]){
    for(let i=-24;i<=24;i++){
      const x=i*.43;
      p.box(x,6.8,s*6.97,.22,.329,1.496,i%2?red:teal);
      p.box(x,6.79,s*7.75,.155,.148,.077,brass)
    }
    p.box(0,6.414,s*7.411,4.952,1.485,.347,brass);
    p.sign('흥  화  문',0,6.408,s*7.599,4.715,1.309,'#183338','#fff1b0',true,s>0?0:PI);
    for(const u of [-6.14,6.14]){
      p.cyl(u,5.287,5.597*s,.391,1.106,0xff9055,.428,true);
      p.cyl(u,4.674,5.597*s,.305,.19,ink);
      p.glow(u,5.285,5.812*s,4.69,0xff9542);
      const [x,,z]=p.point(u,0,6*s);k.pool(x,z,0,11,10)
    }
  }
  // Concave tile courses rise at the hips, with pale ceramic end caps.
  for(const side of [-1,1])for(let i=-37;i<=37;i++){
    const x=i*.312,edge=abs(i/37),e=Math.pow(edge,5),slope=side*.432;
    const y=9.289+.91*e;
    p.box(x,y,3.967*side,.339,.378,9.154,i%2?0x394052:0x434959,0,slope);
    p.rod([x,11.422+.91*e,0],[x,7.692+.91*e,8.223*side],.103,0x575a70);
    p.ball(x,7.545+.91*e,8.192*side,.149,.144,.105,0xa29388);
    p.ball(x,7.545+.91*e,8.254*side,.097,.091,.071,0x504957);
    if(abs(i)<37)p.rod([x,11.49+.91*e,0],[x+.329,11.49+.91*Math.pow(abs((i+1)/37),5),0],.215,ink)
  }
  k.finish();
  return {group:k.group,dispose:k.dispose,update:(night,t)=>k.update(t,night)}
}
// Behind the old wooden sash, a row of hanging straps, green bench seats
// and reflections. Share four panes across both sides in the street atlas.
function carriagePane(n){
  return (g,w,h)=>{
    g.save();g.scale(w/100,h/132);
    const glow=g.createLinearGradient(0,0,0,132);
    for(const [t,c] of [[0,'#733538'],[.25,'#c36944'],[.52,'#ffc06a'],[.77,'#ffeac1'],[1,'#b6714f']])glow.addColorStop(t,c);
    g.fillStyle=glow;g.fillRect(0,0,100,132);
    const box=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
    box(0,13,100,3,'#744438');box(0,16,100,2,'#fdc773');
    box(0,51,100,3,'#ca7949');box(56+n*6,52,6,61,'#ce7855');
    for(let i=-1;i<4;i++){
      const x=i*31+9*n,y=115-(i+n+2)%3*5;
      box(x,y-13,29,38,'#31535a');box(x,y-13,29,3,'#bd7148');box(x+3,y-9,23,10,'#517876')
    }
    const x=26+16*n;
    box(x-3,16,6,31,'#713f34');
    for(const [lineWidth,strokeStyle] of [[8,'#7c4233'],[4,'#fff1bd']]){
      g.lineWidth=lineWidth;g.strokeStyle=strokeStyle;g.beginPath();g.arc(x,56,10,0,Math.PI*2);g.stroke()
    }
    if(n%2){box(38,4,48,9,'#ffce7a');box(41,5,42,5,'#fff7dd')}
    g.transform(1,0,-.39,1,22*n,0);
    box(1,0,16,132,'#fff8dc35');box(22,0,5,132,'#fff8dc44');box(72,0,44,132,'#fff8dc23');
    g.restore()
  }
}

export function oldTram(k,owns){
  tramGarden(k,owns);
  const [x,z,a]=tram;if(!owns(x,z))return;
  const p=face(k,x,z,a),ochre=0xe8a649;
  // A shallow apron around the rails. Keep the mapped diagonal path
  // clear of props and the flower beds inside their existing footprint.
  p.box(0,.004,-1.326,17.71,.023,8.124,0x988776);
  for(let j=0;j<5;j++)for(let i=-7;i<=7;i++){
    const color=[0xcda689,0xd6b194,0xd6b898,0xc79879,0xdcbda7][(i+8+j*3)%5];
    p.box(i*1.17,.018,-5.002+j*.611,1.157,.018,.593,color)
  }
  for(const side of [-1,1]){
    p.box(side*8.782,.021,-1.326,.123,.021,8.11,0xf3d697);
    p.box(0,.021,-1.326+side*3.993,17.59,.021,.116,0xf3d697);
    // A pair of enamel route signs on the original traction poles.
    const u=side*7.413;
    p.rod([u,4.778,1.311],[u,4.778,-.15],.046,teal);
    p.rod([u,4.778,-.12],[u,3.754,-.12],.036,iron);
    p.rod([u,3.733,-.054],[u,3.733,-.184],.717,teal);
    p.rod([u,3.733,-.189],[u,3.733,-.207],.64,cream,true);
    p.sign('381',u,3.741,-.227,1.041,.617,'#9b352d','#fff3bc',true,PI);
    p.box(u,2.638,-.117,1.97,.535,.106,teal);
    p.sign(side<0?'서 울 전 차':'새 문 안 로',u,2.64,-.182,1.898,.471,'#15524e','#ffefbf',true,PI);
    p.glow(u,3.9,-.234,2.49,0xffc87c)
  }
  for(let j=-9;j<=9;j++)p.box(j*.872,.049,0,.244,.087,2.24,wood);
  for(const s of [-1,1]){
    p.box(0,.115,s*.752,17,.109,.071,iron);
    for(const u of [-4.31,-2.662,2.662,4.31]){
      p.rod([u,.592,s*.611],[u,.592,s*.883],.455,ink);
      p.rod([u,.592,s*.885],[u,.592,s*.946],.318,iron);
      p.rod([u,.592,s*.946],[u,.592,s*.987],.133,brass)
    }
  }
  p.box(0,.866,0,11.659,.445,2.144,iron);p.box(0,1.472,0,12.035,1.172,2.404,ochre);
  p.box(0,2.579,0,12.043,1.205,2.397,cream);
  for(const s of [-1,1]){
    p.box(0,1.01,1.227*s,12.04,.089,.067,red);
    p.box(0,1.108,1.227*s,12.04,.029,.067,cream);
    for(let i=-5;i<=5;i++)p.ball(i,1.161,1.238*s,.028,.028,.023,brass);
    p.box(0,1.983,1.231*s,12.05,.106,.088,red);
    for(let i=-6;i<=6;i++){
      const u=i*.871;
      p.box(u,2.542,1.216*s,.791,1.019,.095,0x573238);
      p.box(u,2.528,1.277*s,.678,.892,.033,i%4?0xffcf8d:0xffdfb8,0,0,0,true);
      const n=(i+6)%4;
      k.sign('전차 381 창유리 '+n,...p.point(u,2.528,1.298*s),.68,.897,a+(s<0?PI:0),null,null,true,carriagePane(n));
      p.box(u,2.764,1.301*s,.691,.051,.042,wood);
      if(abs(i)===5){
        p.box(u,1.397,1.28*s,.827,1.233,.119,wood);
        p.box(u,1.456,1.352*s,.68,.814,.042,ochre);
        for(const t of [-1,1]){
          p.rod([u+t*.291,1.46,1.414*s],[u+t*.291,2.247,1.414*s],.022,brass);
          for(const y of [1.46,2.247])p.rod([u+t*.291,y,1.33*s],[u+t*.291,y,1.414*s],.032,brass)
        }
        for(let j=0;j<3;j++)p.box(u,1.19+j*.075,1.379*s,.483,.023,.017,wood);
        p.box(u,.781,1.31*s,.982,.107,.402,iron)
      }
    }
    p.sign('서 울 전 차   381',0,1.541,1.219*s,3.723,.574,'#edb957','#602d25',false,s===1?0:PI);
    for(let j=-1;j<=1;j++){
      p.box(6.041*s,2.567,j*.755,.063,1.033,.691,wood);
      p.box(6.091*s,2.567,j*.755,.049,.915,.629,0xffcf8c,0,0,0,true);
      k.sign('전차 381 앞유리 '+j,...p.point(6.122*s,2.567,j*.755),.632,.921,a+s*PI/2,null,null,true,carriagePane(j+1))
    }
    p.rod([s*6.03,1.637,0],[s*6.167,1.637,0],.279,iron);
    p.rod([s*6.172,1.637,0],[s*6.182,1.637,0],.208,0xffe4a1,true);
    p.glow(s*6.21,1.64,0,2.617,0xffb241);
    p.box(s*6.063,1.008,0,.286,.251,2.547,ink);
    p.sign('381',s*6.094,1.535,.737,.521,.292,'#933931','#fff0c9',true,s*PI/2)
  }
  p.box(0,3.201,0,12.394,.256,2.799,ink);
  p.box(0,3.396,0,11.912,.166,2.47,iron);
  for(const s of [-1,1]){
    p.rod([-1.8,3.511,.48*s],[.48,4.304,.48*s],.056,iron);
    p.rod([.48,4.304,.48*s],[-1.56,5.061,.48*s],.044,iron)
  }
  p.rod([-1.56,5.061,-1.12],[-1.56,5.061,1.12],.069,ink);
  // Twin traction poles, catenary and a low line of flowers run along the
  // disused track. The public footway on the west side remains clear.
  for(const s of [-1,1]){
    p.cyl(s*7.413,2.886,1.308,.083,5.772,teal,.064);
    p.cyl(s*7.413,.408,1.308,.161,.816,iron,.136);
    p.rod([s*7.413,5.222,1.308],[s*7.413,5.222,-.722],.047,iron);
    p.rod([s*7.413,5.688,1.308],[s*7.413,5.222,-.722],.027,iron);
    p.cyl(s*7.413,5.897,1.308,.117,.151,brass);
    for(let j=-7;j<=7;j++){
      const u=j*.952;
      p.box(u,.132,s*2.126,.927,.251,.693,wood);
      for(let i=0;i<5;i++){
        const v=s*2.126+.188*Math.cos(i*3.11),off=(i-2)*.18;
        p.ball(u+off,.364,v,.217,.206,.186,i%2?0x507d51:0x788847);
        p.ball(u+off,.537,v,.123,.089,.104,[0xff995f,0xffdea2,0xe85c73][(j+9+i)%3])
      }
      if(j%3===0){
        p.cyl(u,.558,s*2.09,.037,.578,teal);
        p.ball(u,.827,s*2.09,.093,.11,.098,0xffd677,true);
        p.glow(u,.825,s*2.09,1.98,0xffb962)
      }
    }
  }
  p.rod([-7.413,5.13,0],[7.413,5.13,0],.022,iron);
  for(let j=-6;j<=6;j++){
    const u=j*1.018;
    p.box(u,2.842,-1.325,.843,.061,.026,0xf2c478);
    p.glow(u,2.213,-1.335,1.533,0xffb25e)
  }
  k.pool(x,z,a,17,7)
}
