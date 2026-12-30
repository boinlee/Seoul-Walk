import {forestPath} from './forest-data.js';

// This is a spur on the Euljiro–Seongsu walk. Its two ends are not new
// district centres and must never count as an 8 → 8 city course.
export function forestWalk(back=false){
  const points=forestPath.slice(),labels=['뚝섬역','거울연못','서울숲호수'];
  if(back){points.reverse();labels.reverse()}
  const remaining=points.map(()=>0);
  for(let i=points.length-2;i>=0;i--){
    const [x,z]=points[i],[a,b]=points[i+1];
    remaining[i]=remaining[i+1]+Math.hypot(x-a,z-b)
  }
  const id=back?'forestback':'forest';
  const pins=[points[0],mirror,points.at(-1)];
  return {id,from:8,to:8,grove:{pins,labels},title:labels.at(-1),points,remaining,length:remaining[0],
    legs:[{from:8,to:8,id,end:points.length-1}],stops:[8,8]}
}
export const mirror=[12432.8,5062.2],lake=forestPath.at(-1);
export const forestStarts=[false,true].map(back=>{
  const {points:[[x,z],[a,b]],id,grove:{labels}}=forestWalk(back);
  return [id,labels[0]+' → '+labels[2],x,z,Math.atan2(x-a,z-b),.035]
});
export const lotusColors=[
  ['복숭아빛',0xff688c,0xffdfa4],['옥빛',0x36e6c3,0xaffaff],['라일락빛',0xac79ff,0xffbbff]
];
