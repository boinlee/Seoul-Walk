// Decoration stays on the landward side of the packed west lake. The
// 2.1 m Songpanaru footway continues through the two small light gardens.
import {face,iron,brass,cream,wood,strand} from './streets.js';
import {segments,lineDistance,obstructed} from './geography.js';

const {cos,sin,hypot,atan2}=Math;
export const lakesidePath=(x,z)=>x>17732&&x<17902&&z>8836&&z<8909;
export function lakeClear(x,z){
  if(!lakesidePath(x,z))return false;
  const dx=x-17854.36,dz=z-8858.92;
  return hypot(dx,dz)<10.8||hypot(x-17837.2,z-8847.1)<6.4||
    Math.abs(dx*.832+dz*.555)<9.2&&dz*.832-dx*.555>0
}
function garden(k,p,side,index){
  const bud=(u,y,v,...args)=>k.bud(...p.point(u,y,v),...args);
  const gold=0xffd178,pink=0xff96aa;
  p.box(0,.156,0,2.568,.29,.693,wood);
  p.box(0,.278,.348,2.639,.055,.053,brass);
  for(let i=-6;i<=6;i++){
    const x=.197*i,v=.129*sin(i*3.9),y=.583+.182*cos(i*4.54+index);
    const tone=i%3===0?cream:i%2===0?gold:pink;
    bud(x,.378,v,.231,.207,.218,i%2?0x69905e:0x457259);
    p.rod([x,.333,v],[x+.082,y,v],.016,0x456759);
    for(let j=0;j<5;j++){
      const a=j*1.256;
      bud(x+.082+cos(a)*.054,y+sin(a)*.049,v,.052,.046,.061,tone,true)
    }
    bud(x+.082,y,v+.054*side,.046,.046,.043,0xffc048,true);
    if(i%4===0)p.glow(x+.05,y+.036,v,.89,tone)
  }
}
function post(p){
  p.cyl(0,1.994,0,.056,3.987,iron);
  p.cyl(0,.429,0,.102,.86,brass);
  p.cyl(0,3.127,0,.18,.17,wood);
  p.cyl(0,3.502,0,.163,.632,0xffcf86,.163,true);
  p.cyl(0,3.871,0,.316,.178,iron,.122);
  p.glow(0,3.463,0,1.951,0xffb477);
  p.wall(0,0,.14,.14,3.23)
}
export function lakeGardens(k,features,owns,X,Z,width){
  if(X>17920||Z>8920||X+width<17712||Z+width<8820)return;
  const route=features.find(f=>f.kind==='r'&&f.id===54372&&f.name==='송파나루길');
  if(!route)return;
  const roads=features.filter(f=>f.kind==='r'&&f!==route);
  for(const s of route.lines){
    if(s.l<6)continue;
    const count=Math.floor(s.l/5.84),angle=atan2(-s.dz,s.dx);
    for(let j=0;j<count;j++){
      const at=(j+.5)/count,x=s.x+at*s.dx,z=s.z+at*s.dz;
      if(!lakesidePath(x,z))continue;
      const p=face(k,x,z,angle),i=Math.floor((s.offset+at*s.l)*.17);
      for(const sign of [-1,1]){
        const [a,,b]=p.point(0,0,sign*2.62);
        if(!owns(a,b)||obstructed(features,a,b)||roads.some(f=>f.lines.some(l=>lineDistance(a,b,l)<f.width/2+1.61)))continue;
        const q=face(k,a,b,angle);
        const toLake=hypot(a-17826,b-8900)<hypot(x-17826,z-8900);
        if(toLake&&hypot(a-17854,b-8859)<6.65)continue;
        garden(k,q,sign,i);
        if(!toLake&&hypot(a-17837,b-8847)>5.66&&hypot(a-17854,b-8859)>8.3){
          post(q);
          if(j<count-1)strand(k,q.point(0,3.98,0),q.point(s.l/count,3.98,0),.666,8,[0xffce7d,0xffb0b8,0xffe7be],.092)
        }
      }
    }
  }
  if(owns(17861.8,8862.8)){
    const q=face(k,17861.8,8862.8,-1.32);
    for(const x of [-1.06,1.06])q.cyl(x,.996,0,.064,1.988,iron);
    q.box(0,1.518,0,2.467,1.288,.143,wood);
    q.sign('석촌호수',0,1.769,.09,2.312,.572,'#184953','#ffdeb2',true);
    q.sign('달빛 분수   ·   서호',0,1.248,.09,2.312,.411,'#26414c','#ffd3ae');
    q.box(0,2.168,0,2.638,.089,.478,iron);
    q.box(0,2.107,.166,2.44,.059,.054,cream,0,0,0,true)
  }
}
