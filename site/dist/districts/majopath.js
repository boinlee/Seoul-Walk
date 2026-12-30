import {parkWalk} from './forestpath.js';
// The spot is on segment 28 of the exit 8 → Haengdang footway. The theatre
// faces the crossing from the west wall of the building on the east side.
export const stage={
  key:'paperstage',name:'마조로 종이극장',short:'종이극장',view:'달토끼의 서울 여행',
  button:'종이극장 태엽 감기',spot:[12456.94,3439.4],target:[12463.85,3440.8],
  angle:Math.atan2(-12.4,-3.1),pitch:-.116,radius:6.32,maxGap:3
};
stage.c=Math.cos(stage.angle);stage.s=Math.sin(stage.angle);
export const stageStart=[stage.key,stage.name,...stage.spot,stage.angle,stage.pitch];
export const acts=['벚꽃 핀 북촌','노을 속 남산','별이 내리는 한강'];
export const playStamp='마조로 종이극장 · 달토끼의 서울 여행 관람권';
export function actOf(d){return Number.isInteger(d.majoAct)&&acts[d.majoAct]?d.majoAct:0}
export function wind(d,save){
  const old=d.majoAct,collection=d.collection;
  const act=Number.isInteger(old)&&acts[old]?(old+1)%acts.length:0;
  d.majoAct=act;
  if(act===acts.length-1&&!collection.includes(playStamp))d.collection=[...collection,playStamp];
  if(save())return true;
  d.collection=collection;
  if(old===undefined)delete d.majoAct;else d.majoAct=old;
  return false
}
export function stageLane(x,z){
  if(x>12456&&x<12469&&z>3445&&z<3456&&Math.hypot(x-shadeTree[0],z-shadeTree[1])<4.15)return true;
  if(x>12459&&x<12469&&z>3416&&z<3427)return true;
  if(x<12449||x>12467||z<3430||z>3449)return false;
  const u=x-stage.target[0],v=z-stage.target[1];
  return Math.abs(u*stage.c-v*stage.s)<6.53&&u*stage.s+v*stage.c<13
}

export const shadeTree=[12462.6,3450.1];
// Starting from a shared theatre link must not award an entire 1.16 km
// walk. Split its actual OSM segment at the photo mark instead.
export const majoStarts=[['majoexit',stage.name+' → 왕십리역 8번 출구'],['majohaeng',stage.name+' → 행당동']];
export function fromTheatre(walk,id){
  const exit=id==='majoexit';
  if(!walk||(!exit&&id!=='majohaeng'))return null;
  const i=walk.points.findIndex(([x,z])=>x===12456.3&&z===3442.6);
  if(i<0||walk.points[i+1]?.[0]!==12459.1||walk.points[i+1]?.[1]!==3428.6)return null;
  const points=exit?walk.points.slice(0,i+1).reverse():walk.points.slice(i+1);
  const middle=exit?walk.grove.pins[1]:[12583.62,3546.4];
  const labels=[stage.name,exit?'종이별 작업실':'행당동 필름 골목',walk.grove.labels[exit?0:2]];
  const trip=parkWalk([stage.spot,...points],labels,middle,5,id,'마조로 극장길',false);
  trip.maxStopGap=walk.maxStopGap;
  return trip
}

// Tile 12-3, © OpenStreetMap contributors. These are game workshops,
// anchored to individual edges so the opposite sides keep their fronts.
const walls=[
  [13106000,12414.4,3503.8,'tickets'],
  [15536900,12416.5,3492.9,'mill','ink'],
  [15537600,12424.8,3481.3,'sweet','lantern'],
  [13106100,12430.1,3463.3,'pencil','star'],
  [13106200,12433.8,3449.2,'drum','cloud'],
  [15561400,12465.4,3434.6,'stage'],
  [15561300,12468.9,3416.9,'puppets','stamp'],
  [15551600,12477.2,3355.4,'ribbon'],
  [15551700,12490.5,3356.8,'fold'],
  [15551400,12507.5,3347.7,'crayon'],
  [15554700,12537.1,3312.7,'mobile'],
  [15555100,12554.7,3323.5,'sunset'],
  // The tiny alley between two workshops, the blank wall above the
  // lunch stalls and the narrow returns at the theatre and the crossing.
  [15551700,12500.4,3355.1,'print1'],
  [15551400,12502.7,3340.8,'print2'],
  [15551400,12496.5,3332.8,'print0'],
  [537800,12480.1,3381.6,'frieze'],
  [15561400,12480.5,3438.5,'print1'],
  [15561300,12465.2,3427,'print0'],
  [13106300,12427.3,3425,'print2'],
  [15537600,12420,3479.9,'print1'],
  [15551600,12487.5,3357.1,'print2'],
  [15551700,12489.2,3344.1,'print0']
];
export const majoWalls=new Map(walls.map(([id,x,z,...tags])=>[id+':'+x+':'+z,tags]));
