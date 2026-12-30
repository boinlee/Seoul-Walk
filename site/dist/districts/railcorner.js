import {mainZebra} from './sangwon.js';
import {face,brass} from './streets.js';
import {signal} from './walksignal.js';

const [[x,z],,[a,b]]=mainZebra,angle=Math.atan2(a-x,b-z),length=Math.hypot(a-x,b-z);
const dark=0x193745,pearl=0xffefad,mint=0x80ffd2;
const axis=face(null,x,z,angle);
// The default signals would stand on the two cycleways. Put both masts
// in the verge, between the painted bicycle lane and the carriageway.
export const masts=[1,-1].map(side=>{
  const [u,,v]=axis.point(side*3.16,0,side===1?2.67:length-2.67);
  return {x:u,z:v,angle:angle+(side===1?0:Math.PI),name:side===1?'뚝섬역':'성수역'}
});
export function railCorner(k,owns,occupied){
  for(const {x,z,angle,name} of masts){
    occupied.push([x,z]);
    if(!owns(x,z))continue;
    signal(k,x,z,angle);
    const p=face(k,x,z,angle);
    p.cyl(0,3.742,0,.072,1.085,dark);
    for(const h of [.56,.67,1.87,3.33,4.18])p.cyl(0,h,0,.108,.068,brass);
    p.rod([0,3.99,0],[1.915,3.99,0],.056,brass);
    p.rod([0,3.047,0],[.745,3.977,0],.048,dark);
    p.box(.854,3.704,0,2.311,.683,.134,brass);
    p.box(.854,3.704,0,2.246,.626,.146,dark);
    p.sign('←  '+name,.854,3.704,.08,2.182,.568,'#10594e','#fff1b4',true);
    p.sign('아차산로',.854,3.704,-.08,2.182,.568,'#203854','#fff3cd',true,Math.PI);
    p.ball(0,4.467,0,.251,.267,.251,pearl,true);
    p.cyl(0,4.698,0,.227,.099,dark,.075);
    p.glow(0,4.467,0,2.69,0xffb65b);
    k.pool(x,z,angle,7.28,7.93,0xffbf76)
  }
  if(!owns(...mainZebra[1]))return;
  const p=face(k,x,z,angle);
  for(const side of [-1,1])for(let j=0;j<22;j++){
    const d=(j+.5)*length/22,u=side*2.46;
    p.box(u,.017,d,.175,.028,.535,dark);
    p.box(u,.036,d,.099,.015,.425,j%4===0?pearl:mint,0,0,0,true);
    if(j%2===0)p.glow(u,.071,d,1.037,j%4===0?0xffc573:0x50ebbe)
  }
  for(const d of [1.61,length-1.61]){
    p.box(0,.023,d,4.692,.034,.467,0xde9331);
    for(let j=-9;j<=9;j++)p.box(j*.238,.05,d,.066,.02,.348,0xffdf72)
  }
}
