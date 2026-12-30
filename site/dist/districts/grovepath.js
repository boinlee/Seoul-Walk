// Distances along the packed footways. Keep this data independent of the
// renderer and geometry modules so tile collision can reserve the same strip.
import {riverPath} from './forestbank-data.js';
import {lake} from './forestpath.js';
const points=[lake,...riverPath];
let length=0;
const lines=riverPath.map(([u,v],i)=>{
  const [x,z]=points[i],l=Math.hypot(u-x,v-z),offset=length;
  length+=l;
  return {x,z,dx:(u-x)/l,dz:(v-z)/l,l,offset}
});
export function alongGrove(d,side=0){
  const {x,z,dx,dz,offset}=lines.find(t=>d<t.offset+t.l);
  return [x+dx*(d-offset)-dz*side,z+dz*(d-offset)+dx*side,Math.atan2(-dx,-dz)]
}
export function groveSpace(x,z){
  return x>12248&&x<12588&&z>5106&&z<5787&&lines.some(s=>{
    if(s.offset<145||s.offset>1170||Math.abs(s.x-x)>s.l+7||Math.abs(s.z-z)>s.l+7)return false;
    const u=x-s.x,v=z-s.z,d=Math.min(s.l,Math.max(0,u*s.dx+v*s.dz));
    return (u-s.dx*d)**2+(v-s.dz*d)**2<39
  })
}
export function trailLabel(x,z){
  if(groveSpace(x,z))return z>5685?'강변 보행교':z<5219?'서울숲 남산길':'서울숲 한강길'
}
const [x,z,yaw]=alongGrove(675);
export const butterfly={name:'서울숲 나비 정원',short:'나비 정원',spot:[x,z],target:alongGrove(675,7.4).slice(0,2),
  grove:true,view:'꽃 위에 내려앉은 유리 나비',button:'유리 나비 사진 찍기',radius:7.4,pitch:.011};
export const glassAngle=yaw-Math.PI/2;
export const glassStart=['glasswing',butterfly.name,x,z,glassAngle,butterfly.pitch];
