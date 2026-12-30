// Keep the published city routes (and all of their saved point indices)
// intact. The west and east paths reuse the park ends of those walks.
import {southDocks} from './cyclepath.js';
import {cycleway} from './yeouido-data.js';
import {unpack} from './geography.js';
import {parkWalk} from './forestpath.js';

export const parkLinks=[
  ['sogangpark',6,'서강 나루 대여소','물빛무대 갈림길','여의도한강공원','서강 소풍길'],
  ['mulbitpark',6,'물빛광장 대여소','마포대교','여의도한강공원','물빛마중길'],
  ['narugate',6,'여의나루 대여소','공원 입구','여의도한강공원','나루 산책길']
];
function parkEnd(courses,district,x,z){
  const row=courses.find(([a,b])=>a===district&&b===6);
  if(!row)return null;
  const points=unpack(row[3]),start=points.findIndex(([a,b])=>a===x&&b===z);
  return start<0?null:points.slice(start)
}
export function parkLink(courses,row,back){
  const i=parkLinks.indexOf(row);
  if(i<0)return null;
  const [id,from,a,b,c,area]=row;
  const end=i===0?parkEnd(courses,7,...cycleway[0]):i===1?
    parkEnd(courses,7,2741.9,6676.7):parkEnd(courses,3,3033.7,6887.2);
  if(!end)return null;
  // The footpath forks off the south lane underneath Mapo Bridge before
  // rejoining the Hongdae walk. OSM vertices rounded to the same 0.1 m grid.
  const branch=i===1?[...cycleway.slice(southDocks[1].index,26),[2710.2,6654.1],[2721.1,6667.6],
    [2728.2,6676.1],[2736.1,6669.8]]:[];
  const path=[southDocks[i].door,...branch,...end];
  const mid=i===0?end.find(([x,z])=>x===2500&&z===6497.4):i===1?branch.at(-4):end[2];
  return mid?parkWalk(path,[a,b,c],mid,from,id,area,back):null
}

// The park paths have no street names in the extract. Use the same local
// labels on the walking HUD and in the nearby map around the junctions.
export function yeouiPlace(x,z){
  if(x<2010||x>3060||z<6280||z>6920)return;
  if(Math.hypot(x-2972.8,z-6817.4)<28)return '여의도한강공원';
  if(Math.hypot(x-2712.6,z-6656.95)<40)return '마포대교 아래';
  if(Math.hypot(x-2500,z-6497.4)<31)return '물빛무대 갈림길';
  if(x>2972&&Math.abs(z-6817.4-1.21*(x-2972.8))<15)return '여의나루 산책길'
}
