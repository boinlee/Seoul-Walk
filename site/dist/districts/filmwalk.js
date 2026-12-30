import {parkWalk} from './forestpath.js';

// Fictional venues facing the original 7 → 1 pavement. Only the stage,
// booth and rotating platform have footprints. The viewing area stays open.
function lot(key,name,spot,target,span,depth){
  const angle=Math.atan2(spot[0]-target[0],spot[1]-target[1]),c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,v)=>[target[0]+c*u+s*v,target[1]-s*u+c*v];
  return {key,name,spot,target,angle,c,s,at,span,depth,festival:true,radius:8.2}
}
export const booth=lot('filmshop','충정로 필름상회',[5667.04,2839.35],[5666.23,2855.33],4.62,2.32);
booth.door=booth.at(0,3.12);
export const carousel={
  ...lot('carousel','서대문역 회전목마',[5911.07,2624.73],[5903.48,2610.64],5.39,5.39),
  pitch:-.186,view:'별을 도는 하얀 목마',button:'회전목마 타기'
};
export const cinema={
  ...lot('starlight','경교장길 별빛극장',[5854.87,2454.58],[5870.54,2465.32],9.57,2.79),
  pitch:-.157,view:'내가 찍은 서울의 첫 상영',button:'별빛극장 입장'
};
export const festival=[booth,carousel,cinema];
export const filmLots=[...festival,
  lot('playbills','전차 포스터 산책로',[5948.62,2348.47],[5937.62,2336.85],9.68,1.51),
  lot('popcorn','송월길 팝콘 수레',[6009.77,2329.66],[6017.81,2311.35],3.92,2.17)
];
export const filmStops=festival.map(e=>e.name);
export const westGate=[5480.8,2872.6],eastGate=[6043.7,2365.5];
export const filmStarts=[
  [['cinemawalk','골목 영화제 · 충정로 → 돈의문'],[booth.key,booth.name,...booth.at(-1.41,6.6),booth.angle-.154,-.176]],
  [['cinemawalkback','골목 영화제 · 돈의문 → 충정로'],...[carousel,cinema].map(e=>[e.key,e.name,...e.spot,e.angle,e.pitch])]
];
export const guidedFilm=id=>id==='cinemawalk'||id==='cinemawalkback';
export function filmWalk(rows,id,from,unpack){
  const back=id==='cinemawalkback';
  if(!guidedFilm(id)||from!==(back?1:7))return null;
  const row=rows.find(([a,b])=>a===7&&b===1);
  if(!row)return null;
  const path=unpack(row[3]),index=([a,b])=>path.findIndex(([x,z])=>a===x&&b===z);
  const first=index(westGate),last=index(eastGate);
  if(first<0||last<=first)return null;
  return parkWalk(path.slice(first,last+1),['충정로','서대문역','돈의문'],carousel.spot,from,'cinemawalk','골목 영화제',back)
}
// Keep the mounted avatar and the ride in phase, including after pausing.
export function showTime(t,show){
  return show?show.offset+(show.paused?0:t-show.since):t
}
export function orbit(t,i=0){
  const a=t*.49+i*Math.PI/3;
  return {a,u:3.66*Math.sin(a),v:3.66*Math.cos(a),h:1.57+.207*Math.sin(t*2.43+i*Math.PI*2/3)}
}
