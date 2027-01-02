// Game installation along Saemunan-ro. u follows the boulevard and v
// follows the crossing, using the two ends of the surveyed zebra stripes.
// The procession lights do not add a crossing or change the OSM network.
import {face,iron,cream,brass,strand} from './streets.js';
import {span} from './walksection.js';

const angle=Math.atan2(25.8,30.8);
export const palaceSpan=span([
  [6130.9,2337.4],[6176.5,2296.9],[6197,2319.8],[6219.8,2296.4],
  [6234.3,2313.7],[6256.6,2294.3],[6281,2323.1],[6298.2,2332.4]
]);
const teal=0x185156,gold=0xffbc4f,pink=0xff6265,blue=0x57c9ec;
function lantern(p,u,y,v,i){
  // Split silk shade, two brass rims and a pendant knot.
  const top=i%3===0?0xff9964:pink,bottom=i%3===0?0xffdc80:blue;
  p.cyl(u,y-.18,v,.365,.315,top,.299,true);
  p.cyl(u,y-.477,v,.295,.293,bottom,.365,true);
  for(const a of [.014,.627])p.cyl(u,y-a,v,.312,.069,brass);
  p.cyl(u,y-.328,v,.367,.022,cream,.367,true);
  p.cyl(u,y-.811,v,.053,.297,gold,.022,true);
  p.glow(u,y-.29,v,2.8,top)
}
function mast(k,p,u,v){
  p.cyl(u,4.46,v,.105,8.92,teal,.074);
  p.cyl(u,.486,v,.224,.952,iron,.152);
  for(const h of [.9,3.575,8.867])p.cyl(u,h,v,.177,.103,brass);
  p.ball(u,9.108,v,.172,.232,.172,gold,true);
  p.wall(u,v,.448,.448,2.7);
  const [x,,z]=p.point(u,0,v);
  k.pool(x,z,angle,8,9,gold)
}
function banner(k,p,u,v,text){
  const side=v>0?-1:1;
  const [x,,z]=p.point(u,0,v),q=face(k,x,z,angle+Math.PI/2);
  q.box(side*.82,4.981,0,1.89,.084,.094,brass);
  q.box(side*.972,3.334,0,1.388,3.19,.061,teal);
  for(const s of [1,-1]){
    q.sign(text,side*.972,3.36,s*.042,1.28,2.93,'#183e51','#ffedaf',true,s<0?Math.PI:0);
    q.box(side*.972,1.837,s*.045,1.354,.128,.039,0xee5d48)
  }
}
export function palaceLights(k,owns,occupied){
  const p=face(k,6227.4,2305.4,angle);
  const rows=[-46,-24,-8,9,23,41,59];
  for(const [j,u] of rows.entries()){
    // Place each post in the 48 m collision block beneath it. The raised
    // cable is always built as one span, even when it crosses a block edge.
    const lo=j===0?-13.8:-21.6,hi=20.55;
    for(const v of [lo,hi]){
      const [a,,b]=p.point(u,0,v);
      if(!owns(a,b))continue;
      mast(k,p,u,v);
      occupied.push([a,b]);
      if(j===1||j===4)banner(k,p,u,v,j===1?'흥화문\n등불길':'새문안\n밤산책')
    }
    const [x,,z]=p.point(u,0,0);
    if(!owns(x,z))continue;
    strand(k,p.point(u,8.73,lo),p.point(u,8.73,hi),2.61,32,[cream,gold,cream],.085);
    for(let i=1;i<16;i++){
      const t=i/16,v=lo+(hi-lo)*t,y=8.73-4*2.61*t*(1-t);
      lantern(p,u,y,v,i+j);
      if(i%4===0){
        const [a,,b]=p.point(u,0,v);
        k.pool(a,b,angle,8,10,(i+j)%3?0xff974b:0xffd07a)
      }
    }
  }
  // Low inset studs at the two outer edges of the existing crossing.
  for(const side of [-1,1])for(let i=-9;i<=9;i++){
    const u=side*2.61,v=i*2.05,[x,,z]=p.point(u,0,v);
    if(!owns(x,z))continue;
    p.box(u,.012,v,.175,.021,.334,teal);
    p.box(u,.026,v,.116,.008,.223,0x79ffe2,0,0,0,true);
    p.glow(u,.059,v,.89,0x7cfde2)
  }
}
