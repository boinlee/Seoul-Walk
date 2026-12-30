import {craftTrail} from './yeonmu-data.js';
import {parkWalk} from './forestpath.js';

export const craftStarts=[['yeonmu','성수 → 연무장길 → 건대입구역'],['yeonmuback','건대입구역 → 연무장길 → 성수']];
export function craftWalk(back){
  return parkWalk(craftTrail,['성수','연무장길','건대입구역'],craftTrail[3],8,'yeonmu','수제화 거리',back)
}

// A fictional workshop at the centre of one mapped facade on Achasan-ro.
const [a,b,c,d]=[14017.9,5149.4,13983.4,5137];
const angle=Math.atan2(b-d,c-a),sin=Math.sin(angle),cos=Math.cos(angle);
const at=(u,v)=>[(a+c)/2+u*cos+v*sin,(b+d)/2-u*sin+v*cos];
const door=at(0,1.53),spawn=at(6.38,7.75);
export const cobbler={key:'cobbler',kind:26,title:'성수 한 켤레',entrance:'수제화 공방에 들어가기',door,
  spawn:[...spawn,Math.atan2(spawn[0]-door[0],spawn[1]-door[1])+.159,-.023]};
const [x,z]=craftTrail[1],[x2,z2]=craftTrail[2];
export const alleyAngle=Math.atan2(z-z2,x2-x);
export const along=(m,v=0)=>[x+m*Math.cos(alleyAngle)+v*Math.sin(alleyAngle),z-m*Math.sin(alleyAngle)+v*Math.cos(alleyAngle)];
export const umbrellas={name:'연무장길 우산 정원',spot:along(85),target:along(104),pitch:-.176,grove:true,
  view:'하늘에 핀 우산',button:'우산 정원 사진 찍기',radius:8.2};
craftStarts.push(['parasol',umbrellas.name,...umbrellas.spot,alleyAngle-Math.PI/2,umbrellas.pitch],
  [cobbler.key,cobbler.title,...cobbler.spawn]);
export const atWorkshop=(x,z)=>Math.abs(x-door[0])<12&&Math.abs(z-door[1])<11;
