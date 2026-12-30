// Centred on a measured facade on Myeongmul-gil. This shop and its owner
// are fictional. Keep the counter on the public side of the building.
import {parkWalk} from './forestpath.js';
import {unpack} from './geography.js';

const wall=[3349.5,3575.9,3341.7,3583];
const [a,b,c,d]=wall,angle=Math.atan2(b-d,c-a);
const x=(a+c)/2,z=(b+d)/2,s=Math.sin(angle),q=Math.cos(angle);
const door=[x+1.34*s,z+1.34*q];
const spot=[3336.8,3579.9];
export const bookshop={
  key:'maybooks',title:'오월서림',kind:24,entrance:'책방에 들어가기',door,wall,
  spawn:[...spot,Math.atan2(spot[0]-door[0],spot[1]-door[1])+.194,.032]
};
export const sinchonStarts=[
  ['sinchon','신촌 → 이대 옷장길'],['sinchonback','이대 → 신촌 명물길'],
  [bookshop.key,'신촌 오월서림 앞',...bookshop.spawn]
];
export const bookClear=(x,z)=>Math.abs(x-door[0])<10&&Math.abs(z-door[1])<10;
export const inSinchon=(x,z)=>x>3090&&x<3780&&z>3380&&z<3805;
export function sinchonWalk(courses,id){
  if(id!=='sinchon'&&id!=='sinchonback')return null;
  const row=courses.find(([a,b])=>a===7&&b===1);
  if(!row)return null;
  const line=unpack(row[3]);
  const index=(x,z)=>line.findIndex(([a,b])=>x===a&&z===b);
  const from=index(3109.2,3782.4),middle=index(3374.4,3545.3),to=index(4041.1,3465.8);
  if(from<0||middle<=from||to<=middle)return null;
  return parkWalk(line.slice(from,to+1),['신촌','명물길','이대 옷장길'],line[middle],7,'sinchon','대학가',id==='sinchonback')
}
