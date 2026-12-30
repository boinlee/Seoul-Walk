// Artwork on the outside of the existing rail. Nothing solid projects into
// the 2.10 m footway, including the inner curve of the illuminated arches.
import {face,iron,brass,cream,strand} from './streets.js';
import {deckAngle,onSpan,riverScenes} from './jamsilway.js';
const {PI,cos,sin}=Math;
const paints=[
  [0xffa250,0xffdb77,'수달 여울','#8e4335'],
  [0x58fada,0x76ceff,'물빛 전망길','#1f575d'],
  [0xff79a6,0xffaf70,'노을 산책길','#8f3c5e'],
  [0xad9fff,0xff80d7,'은하수 길','#564379'],
  [0x62e0fe,0xffdf77,'종이배 나루','#225b7a']
];
const openings=[54,222.5,548];
export const clearPhoto=(x,z)=>riverScenes.some(v=>Math.hypot(x-v.spot[0],z-v.spot[1])<14.5);
const clear=d=>openings.every(m=>Math.abs(m-d)>15);
export const lampSpans=Array.from({length:42},(_,i)=>6+i*16).filter(clear);
const toneAt=d=>paints[Math.min(4,Math.floor(d/135))];
function gate(p,d){
  const [a,b,label,bg]=toneAt(d),half=1.32;
  for(const side of [-1,1]){
    const v=half*side;
    p.cyl(0,1.942,v,.068,3.881,0x225264,.049);
    for(const y of [1.17,2.76,3.81])p.cyl(0,y,v,.093,.156,brass);
    p.rod([0,2.76,v],[0,3.93,v+side*.61],.04,brass);
    p.ball(0,4.02,v+side*.65,.098,.178,.098,a,true);
    p.glow(0,4.05,v+side*.65,1.138,b);
    for(const u of [-.61,.61])p.rod([u,1.12,v],[0,2.64,v],.035,iron)
  }
  for(const dir of [-1,1]){
    const arc=t=>[dir*.425*sin(t),3.79+(dir===1?1.58:1.07)*sin(t),half*cos(t)];
    for(let i=0;i<18;i++){
      const pt=arc(i*PI/18),next=arc((i+1)*PI/18);
      p.rod(pt,next,.048,dir===1?a:b,true);
      if(i%3===0)p.ball(...pt,.083,.083,.083,cream,true);
      if(i%6===3)p.glow(...pt,1.08,a)
    }
    // Round, two-sided enamel markers above the clear opening.
    p.sign(label,dir*.176,4.202,0,1.866,.432,bg,'#fff2c6',true,dir*PI/2)
  }
  p.box(0,4.202,0,.323,.499,1.921,brass);
  for(const v of [-.825,-.416,0,.416,.825]){
    const y=3.64+.206*cos(v*5);
    p.rod([0,4.07,v],[0,y,v],.009,brass);
    p.cyl(0,y,v,.083,.147,b,.003,true);p.cyl(0,y-.143,v,.002,.143,a,.084,true);
    p.glow(0,y-.08,v,.536,cream)
  }
}
export function spanLights(k,owns){
  for(const d of lampSpans){
    const [x,z]=onSpan(d);
    if(!owns(x,z))continue;
    const p=face(k,x,z,deckAngle),[a,b]=toneAt(d),n=(d-6)/16;
    if(n%3===0)gate(p,d);
    else{
      const v=n%2?1.29:-1.29;
      p.cyl(0,1.383,v,.041,2.746,iron);
      p.cyl(0,2.055,v,.124,.609,b,.124,true);
      p.cyl(0,2.406,v,.16,.108,brass,.087);
      p.cyl(0,1.723,v,.142,.084,brass);
      p.ball(0,2.733,v,.074,.074,.074,a,true);
      p.glow(0,2.094,v,1.201,b)
    }
    // Leave the three camera views unobstructed, including the cruise.
    if(!clear(d+16)||d+16>680)continue;
    for(const side of [-1,1]){
      const v=1.128*side;
      for(let i=0;i<2;i++){
        const from=i*8,to=from+8;
        strand(k,p.point(from,1.064,v),p.point(to,1.064,v),.357,10,[a,b,cream],.042)
      }
      if(side>0){
        // Suspended lanterns trace a wave above the water without
        // touching the road, or the camera orbit on the path.
        const tip=i=>[i,2.96+.775*sin((d+i)*PI/32),2.21];
        p.rod([0,1.052,1.106],tip(0),.044,0x375567);
        p.rod([16,1.052,1.106],tip(16),.044,0x375567);
        for(let i=0;i<16;i+=2){
          const pt=tip(i);
          p.rod(pt,tip(i+2),.014,brass);
          if(i%4)continue;
          const [u,y,v]=pt,c=i%8?a:b;
          p.rod(pt,[u,y-.266,v],.011,iron);
          p.ball(u,y-.391,v,.131,.195,.131,c,true);
          p.glow(u,y-.371,v,1.10,c)
        }
      }
    }
  }
}
