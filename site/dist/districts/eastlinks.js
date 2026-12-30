// Short walks on the same Seongsu–Jamsil OSM polyline. The aquarium ends
// 424 m south of the Ilgam Lake junction, despite their shared road name.
import {parkWalk} from './forestpath.js';
import {lakeTrail} from './ilgam-data.js';
import {southApproach} from './jamsilway.js';
import {aquariumGates} from './transfer.js';
const links=[
  ['stationwalk',8,8,null,aquariumGates[0],['성수 공방길','아차산로','성수역'],'성수역 모형기차길',[13779.39,5055.78]],
  ['jayanglink',8,8,lakeTrail.at(-1),aquariumGates[1],['자양로 북쪽','나루 야시장','자양로 남쪽'],'자양로 마실길',[16256.5,6120.1]],
  ['naruspan',8,9,aquariumGates[1],southApproach,['자양로 남쪽','잠실대교','잠실대교 남단'],'잠실대교 나루길',[16741.8,7008.1]]
];
export const eastLinks=links.flatMap(([key,from,to,a,b,labels,area,mid])=>[false,true].map(back=>{
  const id=key+(back?'back':''),names=back?labels.slice().reverse():labels;
  return {id,from:back?to:from,back,key,names,labels,area,a,b,mid,start:[id,names.join(' → ')]}
}));
export const eastStarts=from=>eastLinks.filter(r=>r.from===from).map(r=>r.start);
export function eastLink(courses,id,from,unpack){
  const w=eastLinks.find(v=>v.id===id&&v.from===from);
  if(!w)return null;
  const row=courses.find(([a,b])=>a===8&&b===9);
  if(!row)return null;
  const path=unpack(row[3]),at=p=>path.findIndex(q=>p[0]===q[0]&&p[1]===q[1]);
  const first=w.a?at(w.a):0,last=at(w.b);
  if(first<0||last<=first)return null;
  return parkWalk(path.slice(first,last+1),[...w.labels],w.mid,from,w.key,w.area,w.back)
}
