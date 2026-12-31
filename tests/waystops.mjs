import {southLinks} from '../site/dist/districts/wonhyo.js';
import {eastLinks} from '../site/dist/districts/eastlinks.js';
import {dockStarts} from '../site/dist/districts/forestbank.js';
import {trails} from '../site/dist/districts/wildpath.js';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {localPath,clearLine,validPin} from '../site/dist/nearby.js';
import {decode,obstructed,slice,unpack} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {wayStops,upcomingStops} from '../site/dist/waystops.js';
import {connect,restoreRoute,onward} from '../site/dist/courseplan.js';
const load=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {points,courses}=load('courses');
function surroundings([x,z]){
  const rows=[];
  for(let a=Math.floor((x-136)/1024);a<=Math.floor((x+136)/1024);a++)
    for(let b=Math.floor((z-136)/1024);b<=Math.floor((z+136)/1024);b++){
      const id=a+'-'+b;
      rows.push(...slice([...decode(load(id)),...marketLayer(id)],x-136,z-136,272))
    }
  return (a,b,cam)=>obstructed(rows,a,b,cam)
}
const unique=new Set(),places=new Set(),failures=[];
function check(route){
  const list=wayStops(route);
  assert.equal(new Set(list.map(s=>s.pin.title)).size,list.length);
  assert.deepEqual(upcomingStops(route),list);
  for(const [i,stop] of list.entries()){
    const {pin,anchor,remaining,step,gap}=stop;
    assert(validPin(pin));
    if(i)assert(remaining<=list[i-1].remaining);
    assert(!upcomingStops(route,step+1,remaining).includes(stop));
    assert(!upcomingStops(route,step,remaining-1).includes(stop));
    const [x,z]=route.points[step];
    assert(Math.abs(Math.hypot(x-anchor[0],z-anchor[1])+route.remaining[step]-remaining)<1e-5);
    const key=pin.title+' '+anchor.map(x=>x.toFixed(2)).join(',');
    if(unique.has(key))continue;
    unique.add(key);places.add(pin.title);
    const blocked=surroundings(anchor);
    assert(!blocked(...anchor),key);
    if(gap<=pin.range+.16)continue;
    const detour=localPath(blocked,anchor,pin);
    if(!detour){failures.push('out '+key);continue}
    const end=detour.points.at(-1);
    const back=localPath(surroundings(end),end,{x:anchor[0],z:anchor[1],title:'걷던 코스',range:0});
    if(!back)failures.push('back '+key);
    for(const route of [detour,back].filter(Boolean))
      for(let i=1;i<route.points.length;i++)assert(clearLine(blocked,route.points[i-1],route.points[i]),key)
  }
}
for(let from=0;from<points.length;from++)for(let to=0;to<points.length;to++){
  if(from===to)continue;
  const trip=connect(courses,from,to);check(trip);
  const restored=restoreRoute(courses,{id:trip.id,from});
  assert.deepEqual(wayStops(restored),wayStops(trip))
}
const walks=[[7,'lanternwalk'],[7,'lanternwalkback'],[8,'railframes'],[8,'railframesback'],[8,'reedwalk'],[8,'reedwalkback'],[5,'campusbank'],[5,'campusbankback'],[5,'majoexit'],[5,'majohaeng'],[5,'haengwalk'],[5,'haengwalkback'],[5,'foxwalk'],[5,'foxwalkback'],[5,'foxeight'],[5,'foxeightback'],[5,'globewalk'],[5,'globewalkback'],[7,'westtoy'],[7,'westtoyback'],[7,'easttoy'],[7,'easttoyback'],[7,'charmwalk'],[7,'charmwalkback'],...southLinks.map(w=>[w.from,w.id]),...eastLinks.map(w=>[w.from,w.id]),[1,'wordwalk'],[1,'wordwalkback'],[5,'campuswalk'],[5,'campuswalkback'],...[6,7,8,9].flatMap(i=>dockStarts(i).map(([id])=>[i,id])),...trails.flatMap(([key,from])=>[[from,key],[from,key+'back']]),[7,'cinemawalk'],[1,'cinemawalkback'],[8,'airmail'],[8,'airmailback'],[8,'railwalk'],[8,'railwalkback'],[2,'lanterns'],[2,'lanternsback'],[7,'wausan'],[7,'wausanback'],[7,'hillwalk'],[7,'hillwalkback'],[7,'threadwalk'],[7,'threadwalkback'],[1,'tramwalk'],[1,'tramwalkback'],[5,'ribbonwalk'],[5,'ribbonwalkback'],[5,'clothwalk'],[5,'clothwalkback'],[5,'wangwalk'],[5,'wangwalkback'],[5,'platform'],[5,'platformback'],[8,'aquarium'],[8,'aquariumback'],[5,'bangsan'],[5,'bangsanback'],[1,'saemunan'],[1,'saemunanback'],[1,'donuimun'],[1,'donuimunback'],[7,'sinchon'],[7,'sinchonback'],[7,'yeonnam'],[7,'yeonnamback'],[8,'yeonmu'],[8,'yeonmuback'],[9,'postcardwalk'],[9,'postcardwalkback'],[9,'songpawalk'],[9,'songpawalkback'],[9,'otterwalk'],[9,'otterwalkback'],[9,'hanwalk'],[9,'hanwalkback'],[8,'eastramble'],[9,'eastrambleback'],[8,'ilgam'],[8,'ilgamback'],[8,'stampstation'],[8,'stampoffice'],[8,'postwalk'],[8,'postwalkback'],[8,'kitewalk'],[8,'kitewalkback'],[8,'jungnang'],[8,'jungnangback'],[8,'forest'],[8,'forestback']];
for(const [from,id] of walks)
  check(restoreRoute(courses,{from,id}));
assert(places.has('을지 활판소')&&places.has('서울역사박물관 앞')&&places.has('자양 온실'));
assert.deepEqual(wayStops({bike:true}),[]);assert.deepEqual(wayStops({local:true}),[]);
// The map must offer each walk at its own start and an onward option
// after arrival. Test the real itinerary, including fractional endpoints.
for(const [from,id] of walks){
  const trip=restoreRoute(courses,{from,id});
  const options=onward({points,courses},...trip.points[0]);
  assert.equal(options.filter(w=>w.from===from&&w.id===id).length,1,id+' missing or duplicated at start');
  assert(onward({points,courses},...trip.points.at(-1)).length,id+' stranded at arrival')
}
const station=restoreRoute(courses,{from:8,id:'aquarium'});
const stationLinks=position=>onward({points,courses},...position).filter(w=>w.id==='aquarium');
assert.equal(stationLinks(station.points[0])[0].startStep??1,1);
assert.equal(stationLinks(station.points[1])[0].startStep,2);
assert.equal(stationLinks(station.points[2]).length,0);
const outward=wayStops(connect(courses,7,9)).map(s=>s.pin.title);
assert.equal(outward.length,121);
assert.deepEqual(outward.slice(outward.indexOf('오월서림'),outward.indexOf('이대 배꽃길')+1),['오월서림','신촌 달토끼 음반사','이대 배꽃길']);
assert.deepEqual(outward.slice(outward.indexOf('두꺼비 전파사'),outward.indexOf('골목 녹음실')+1),['두꺼비 전파사','기찻길 꽃집','성수 편지창고','골목 녹음실']);
assert(outward.includes('뚝섬 여행 과자점'));assert(outward.includes('숲길 한지점'));assert(outward.includes('구름 우표 정원'));assert(outward.includes("마조로 종이극장"));assert(outward.includes("왕십리 별빛정원"));assert(outward.includes("돈의문 전차 매표소"));assert(outward.includes("잠실 바람꽃 정원"));
assert.deepEqual(wayStops(connect(courses,9,7)).map(s=>s.pin.title),outward.reverse());
assert(places.has("남영 빵열차"));assert(places.has("장통교 호작도"));assert(places.has("을지 은하수 사진관"));assert(places.has('북아현의 선물'));assert(places.has('서울숲 나비 정원'));assert(places.has('살곶이 종이학 정원'));assert(places.has("행당 별고리 마당"));assert(places.has("신촌 달토끼 음반사"));assert.equal(places.size,182);
assert.deepEqual(failures,[]);
console.log('PASS 90 ordered city pairs and',walks.length,'local walks,',places.size,'stops,',unique.size,'distinct branches');
