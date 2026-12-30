import {forestPath} from './forest-data.js';

// Local walks keep the district ID at both ends and earn their own stamps.
export function parkWalk(path,labels,middle,district,key,area,back){
  const points=path.slice();
  if(back){points.reverse();labels.reverse()}
  const remaining=points.map(()=>0);
  for(let i=points.length-2;i>=0;i--){
    const [x,z]=points[i],[a,b]=points[i+1];
    remaining[i]=remaining[i+1]+Math.hypot(x-a,z-b)
  }
  const id=back?key+'back':key;
  const pins=[points[0],middle,points.at(-1)];
  return {id,from:district,to:district,grove:{pins,labels,area},title:labels.at(-1),points,remaining,length:remaining[0],
    legs:[{from:district,to:district,id,end:points.length-1}],stops:[district,district]}
}
export const mirror=[12432.8,5062.2],lake=forestPath.at(-1);
export function forestWalk(back=false){
  return parkWalk(forestPath,['뚝섬역','거울연못','서울숲호수'],mirror,8,'forest','서울숲',back)
}
export const parkStarts=walk=>[false,true].map(back=>{
  const {points:[[x,z],[a,b]],id,grove:{labels}}=walk(back);
  return [id,labels[0]+' → '+labels[2],x,z,Math.atan2(x-a,z-b),.035]
});
export const forestStarts=parkStarts(forestWalk);
export const lotusColors=[
  ['복숭아빛',0xff688c,0xffdfa4],['옥빛',0x36e6c3,0xaffaff],['라일락빛',0xac79ff,0xffbbff]
];
