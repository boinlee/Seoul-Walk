import {segments,lineDistance,obstructed} from './geography.js';
import {face,brass,iron,strand} from './streets.js';
import {lakeTrail} from './ilgam-data.js';
import {skyViews} from './ilgam.js';

const path=segments(lakeTrail),colors=[0xffcc63,0xff869e,0x73e7df,0xffedba];
const signs=['달토끼의 종이배','가오리연 마당','별을 품은 고래'];
export function starWalk(k,features,owns,occupied){
  // The same metre offsets are used either side of a streaming cell edge.
  for(let d=688;d<1680;d+=12){
    const s=path.find(s=>s.offset+s.l>=d),t=(d-s.offset)/s.l;
    const x=s.x+t*s.dx,z=s.z+t*s.dz;
    if(!owns(x,z)||skyViews.some(q=>Math.hypot(x-q.spot[0],z-q.spot[1])<12))continue;
    const angle=Math.atan2(-s.dz,s.dx),p=face(k,x,z,angle),i=(d-688)/12;
    const valid=v=>{
      const [a,,b]=p.point(0,0,v);
      return !obstructed(features,a,b)&&!path.some(r=>lineDistance(a,b,r)<1.91)
    };
    const n=d<1097?0:d<1525?1:2,c=colors[(i+n)%4];
    const arch=i%3===1&&valid(-3.23)&&valid(3.23);
    for(const v of [-3.23,3.23]){
      if(!arch&&(v>0||!valid(v)))continue;
      const [a,,b]=p.point(0,0,v),h=arch?4.78:2.86;
      occupied.push([a,b]);k.wall(a,b,.28,.28,h);
      p.cyl(0,h/2,v,.056,h,iron);p.cyl(0,.256,v,.183,.512,brass);
      p.ball(0,h,v,.192,.237,.192,c,true);p.glow(0,h,v,1.39,c);
      if(!arch){
        if(i%3===0){
          for(const side of [-1,1]){
            p.sign(signs[n],.075*side,1.99,v,1.72,.462,'#3b3655','#ffe8ae',true,side*Math.PI/2);
            p.sign('일감호 별빛길',.075*side,1.503,v,1.48,.334,'#235155','#fff2d1',false,side*Math.PI/2)
          }
        }else{
          for(let j=0;j<7;j++){
            const u=(j-3)*.243,y=.683+.223*Math.cos(j*1.984);
            p.rod([u,.036,v],[u,y,v],.018,0x235641);
            p.ball(u,y,v,.106,.162,.106,colors[(j+n)%4],true)
          }
        }
      }
    }
    if(!arch)continue;
    strand(k,p.point(0,4.57,-3.23),p.point(0,4.57,3.23),.606,14,colors,.09);
    for(let j=-2;j<=2;j++){
      const v=j*1.086,y=3.413+.372*(j%2)**2;
      p.rod([0,4.11+j*j*.064,v],[0,y,v],.012,iron);
      for(let a=0;a<5;a++){
        const start=a*2*Math.PI/5,end=start+4*Math.PI/5;
        p.rod([0,y+.284*Math.cos(start),v+.284*Math.sin(start)],[0,y+.284*Math.cos(end),v+.284*Math.sin(end)],.026,colors[(j+2+n)%4],true)
      }
      p.glow(0,y,v,1.41,c)
    }
    k.pool(x,z,angle,6.52,7.65,c)
  }
}
