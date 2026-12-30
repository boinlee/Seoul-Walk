// Reuse vertices of the westbound city walk. No parallel copy of its
// street geometry, and no city-leg stamp for walking a shorter section.
import {museumPath,onTramWalk} from './tramline.js';
import {parkWalk} from './forestpath.js';
import {unpack} from './geography.js';

export const studio={
  key:'photostudio',title:'서대문 사진관',entrance:'사진관에 들어가기',kind:23,
  door:[6140.93,2327.26],spawn:[6131.71,2336.68,-.84,.028]
};
export const districtStarts=[
  ['saemunan','서대문역 → 광화문'],
  ['saemunanback','광화문 → 서대문역'],
  ['tramwalk','돈의문 매표소 → 서울 전차 381호'],
  ['tramwalkback','서울 전차 381호 → 돈의문 매표소'],
  ['donuimun','돈의문 골목 → 서대문 사진관'],
  ['donuimunback','서대문 사진관 → 돈의문 골목'],
  [studio.key,studio.title+' 앞',...studio.spawn],
  ['heunghwa','경희궁 흥화문',6167.28,2291.34,.714,-.172],
  ['tram381','서울역사박물관 전차',6265.34,2230.93,-1.3,-.049]
];
export function historicWalk(courses,id){
  if(!onTramWalk(id)&&!['saemunan','saemunanback','donuimun','donuimunback'].includes(id))return null;
  const row=courses.find(([a,b])=>a===7&&b===1);
  if(!row)return null;
  const path=unpack(row[3]),index=(a,b)=>path.findIndex(([x,z])=>x===a&&z===b);
  const start=index(5868.4,2626.9),entry=index(6043.7,2365.5),corner=index(6110.3,2333.5),lane=index(6130.9,2337.4);
  if(!(start>=0&&entry>start&&corner>entry&&lane>corner))return null;
  if(onTramWalk(id)){
    // Never shorten the walk by crossing the boulevard from the regular
    // route's nearest vertex. Stay on the museum side at the fork.
    const fork=index(6176.5,2296.9);
    if(fork<=lane)return null;
    return parkWalk(path.slice(entry,fork+1).concat(museumPath),
      ['돈의문 골목','흥화문','서울 전차 381호'],museumPath[0],1,'tramwalk','새문안 전차길',id==='tramwalkback')
  }
  if(id==='donuimun'||id==='donuimunback'){
    const points=path.slice(entry,lane+1),[x,z]=path[lane],[a,b]=path[lane+1];
    points.push([x+(a-x)*.22,z+(b-z)*.22]);
    return parkWalk(points,['돈의문 골목','새문안극장','서대문 사진관'],path[corner],1,'donuimun','돈의문',id==='donuimunback')
  }
  return parkWalk(path.slice(start),['서대문역','돈의문','광화문'],path[entry],1,'saemunan','새문안길',id==='saemunanback')
}
export const inVillage=(x,z)=>x>6033&&x<6178&&z>2290&&z<2386;
