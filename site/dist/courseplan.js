import {lampWalk,lampRoute} from './districts/lanternpath.js';
import {fromTheatre,stage} from './districts/majopath.js';
import {foxGate,foxWalk} from './districts/foxpath.js';
import {glassWalk,onGlassWalk} from './districts/glasswalk.js';
import {charmWalk,charmGates} from './districts/companionwalk.js';
import {southLinks,southLink} from './districts/wonhyo.js';
import {ribbonWalk,sindangGate} from './districts/sindang.js';
import {northEnd} from './districts/sogang.js';
import {parkLinks} from './districts/yeouiwalk.js';
import {dockWalk,isDockWalk,atDock} from './districts/forestbank.js';
import {northDocks} from './districts/northbank.js';
import {clothWalk,ddpEnd,loomEnd} from './districts/clothwalk.js';
import {kiteWalk,postWalk,stampWalk,workshopEnd} from './districts/kitepath.js';
import {plazaWalk,clockEnd,exitEnd} from './districts/wangwalk.js';
import {wildWalk,foot,fork} from './districts/wildpath.js';
import {guidedFilm,filmWalk,westGate,eastGate} from './districts/filmwalk.js';
import {lakeTrail} from './districts/ilgam-data.js';
import {mailWalk,ttukseom,bridge,stampGarden} from './districts/airmail.js';
import {creekWalk,plazaGate} from './districts/creekpath.js';
import {nextTrails,hillScenes} from './districts/hillpath.js';
import {wausanWalk} from './districts/wausan.js';
import {hillWalk} from './districts/hillpath.js';
import {eastLinks,eastLink} from './districts/eastlinks.js';
import {exhibitTrail,haengdang,aquariumGates} from './districts/transfer.js';
import {marketWalk} from './districts/bangsan.js';
import {jamsilWalk,jamsilCrossing,southApproach,sectionStarts} from './districts/jamsilway.js';
import {lakeWalk} from './districts/ilgam.js';
import {craftWalk} from './districts/yeonmu.js';
import {bankTrail} from './districts/jungnang-data.js';
import {yeonPath} from './districts/yeonnam-data.js';
import {bankWalk,reedWalk,campusBank} from './districts/jungnang.js';
import {sinchonWalk} from './districts/sinchon.js';
import {tramView} from './districts/tramline.js';
import {historicWalk,studio} from './districts/saemunan.js';
// Link verified walking courses only. Never cut across a building or a river
// to join two streets that happen to be near one another on the map.
import {yeonWalk} from './districts/yeonpath.js';
import {forestWalk,lake} from './districts/forestpath.js';
import {rideWay} from './districts/cyclepath.js';
import {unpack} from './districts/geography.js';

export const keyOf=row=>row[0]+'-'+row[1];
export const ends=(row,i)=>row[0]===i||row[1]===i;
export const other=(row,i)=>row[0]===i?row[1]:row[0];

function assemble(rows,from){
  const legs=[],points=[],stops=[from];
  let length=0;
  for(const row of rows){
    const start=stops.at(-1);
    if(!ends(row,start))return null;
    const path=unpack(row[3]),to=other(row,start);
    if(start===row[1])path.reverse();
    if(points.length){
      // The packer snaps every course end to the same 10 cm grid.
      if(path[0][0]!==points.at(-1)[0]||path[0][1]!==points.at(-1)[1])return null;
      path.shift()
    }
    points.push(...path);length+=row[2];stops.push(to);
    legs.push({from:start,to,id:keyOf(row),end:points.length-1})
  }
  const remaining=Array(points.length).fill(0);
  for(let i=points.length-2;i>=0;i--)remaining[i]=remaining[i+1]+Math.hypot(points[i][0]-points[i+1][0],points[i][1]-points[i+1][1]);
  const id=legs.length===1?legs[0].id:'via/'+stops.join('/');
  return {from,to:stops.at(-1),stops,legs,points,remaining,length,id}
}
export function itinerary(entry,from){
  if(!entry)return null;
  return entry.legs?entry:assemble([entry],from)
}

export function connect(courses,from,to){
  if(from===to)return null;
  const best=new Map([[from,0]]),visited=new Set(),prev=new Map();
  for(;;){
    let current,d=Infinity;
    for(const [i,cost] of best)if(!visited.has(i)&&cost<d){current=i;d=cost}
    if(current===undefined)return null;
    if(current===to)break;
    visited.add(current);
    for(const row of courses){
      if(!ends(row,current))continue;
      const j=other(row,current),cost=d+row[2];
      if(cost<(best.get(j)??Infinity)){
        best.set(j,cost);prev.set(j,row)
      }
    }
  }
  const rows=[];
  for(let i=to;i!==from;){
    const row=prev.get(i);rows.unshift(row);i=other(row,i)
  }
  return assemble(rows,from)
}
export function restoreRoute(courses,saved){
  if(typeof saved?.id!=='string')return null;
  const south=southLinks.find(v=>v.id===saved.id&&v.from===saved.from);
  if(south)return southLink(courses,south,unpack);
  if(eastLinks.some(v=>v.id===saved.id))return eastLink(courses,saved.id,saved.from,unpack);
  if(isDockWalk(saved.id))return dockWalk(courses,saved.id,saved.from);
  if(saved.from===8&&['stampstation','stampoffice'].includes(saved.id))return stampWalk(saved.id);
  if(saved.from===8&&/^postwalk(back)?$/.test(saved.id))return postWalk(saved.id==='postwalkback');
  if(saved.from===8&&/^reedwalk(back)?$/.test(saved.id))return reedWalk(saved.id==='reedwalkback');
  if(saved.from===5&&/^campusbank(back)?$/.test(saved.id))
    return campusBank(exhibitTrail(courses,'campuswalk',5,unpack),saved.id==='campusbankback');
  if(saved.from===8&&/^kitewalk(back)?$/.test(saved.id))return kiteWalk(saved.id==='kitewalkback');
  if(saved.from===5&&/^ribbonwalk(back)?$/.test(saved.id))return ribbonWalk(courses,saved.id==='ribbonwalkback',unpack);
  if(saved.from===5&&/^clothwalk(back)?$/.test(saved.id))return clothWalk(saved.id==='clothwalkback');
  if(saved.from===5&&(saved.id==='majohaeng'||saved.id==='majoexit'))
    return fromTheatre(exhibitTrail(courses,'haengwalk',5,unpack),saved.id);
  if(saved.from===5&&/^(foxwalk|foxeight)(back)?$/.test(saved.id))return foxWalk(saved.id);
  if(saved.from===5&&/^wangwalk(back)?$/.test(saved.id))return plazaWalk(courses,saved.id==='wangwalkback',unpack);
  if(/^(platform|aquarium|campuswalk|haengwalk)(back)?$/.test(saved.id))return exhibitTrail(courses,saved.id,saved.from,unpack);
  if(saved.from===5&&['bangsan','bangsanback'].includes(saved.id))return marketWalk(saved.id==='bangsanback');
  if(/^(hanwalk|eastramble)(back)?$/.test(saved.id)||sectionStarts.some(([id])=>saved.id===id))return jamsilWalk(courses,saved.id,saved.from);
  if(saved.from===1){
    const walk=historicWalk(courses,saved.id);
    if(walk)return walk
  }
  if(saved.from===2&&/^lanterns(back)?$/.test(saved.id)||saved.from===1&&/^wordwalk(back)?$/.test(saved.id))return creekWalk(courses,saved.id,unpack);
  if(saved.from===5&&onGlassWalk(saved.id))return glassWalk(courses,saved.id==='globewalkback',unpack);
  if(saved.from===7&&/^(westtoy|charmwalk|easttoy)(back)?$/.test(saved.id))return charmWalk(courses,saved.id,unpack);
  if(saved.from===7&&/^wausan(back)?$/.test(saved.id))return wausanWalk(courses,saved.id,unpack);
  if(/^(wildwalk|wildnorth|wildsouth|pildong)(back)?$/.test(saved.id))return wildWalk(courses,saved.id,saved.from,unpack);
  if(guidedFilm(saved.id))return filmWalk(courses,saved.id,saved.from,unpack);
  if(saved.from===7&&lampRoute(saved.id))return lampWalk(courses,saved.id,unpack);
  if(saved.from===7&&/^(hillwalk|threadwalk)(back)?$/.test(saved.id))return hillWalk(courses,saved.id,unpack);
  if(saved.from===7&&['sinchon','sinchonback'].includes(saved.id))return sinchonWalk(courses,saved.id);
  if(saved.from===7&&['yeonnam','yeonnamback'].includes(saved.id))return yeonWalk(saved.id==='yeonnamback');
  if(saved.from===8&&/^(airmail|railwalk|railframes)(back)?$/.test(saved.id))return mailWalk(courses,saved.id,unpack);
  if(saved.from===8&&['ilgam','ilgamback'].includes(saved.id))return lakeWalk(saved.id==='ilgamback');
  if(saved.from===8&&['yeonmu','yeonmuback'].includes(saved.id))return craftWalk(saved.id==='yeonmuback');
  if(saved.from===8&&['jungnang','jungnangback'].includes(saved.id))return bankWalk(saved.id==='jungnangback');
  if(saved.from===8&&['forest','forestback'].includes(saved.id))return forestWalk(saved.id==='forestback');
  const ride=/^cycle\/([0-6])\/([0-6])$/.exec(saved.id);
  if(ride){
    const route=rideWay(+ride[1],+ride[2]);
    return route?.from===saved.from?route:null
  }
  if(!saved.id.startsWith('via/')){
    const entry=courses.find(row=>keyOf(row)===saved.id&&ends(row,saved.from));
    return itinerary(entry,saved.from)
  }
  // Preserve the actual sequence previously walked, even if the cost of a
  // different path changes later. Waypoint indices are relative to this trip.
  if(!/^via\/(?:\d+\/){2,9}\d+$/.test(saved.id))return null;
  const stops=saved.id.slice(4).split('/').map(Number);
  if(stops[0]!==saved.from||new Set(stops).size!==stops.length)return null;
  const rows=stops.slice(1).map((j,i)=>courses.find(row=>ends(row,j)&&ends(row,stops[i])));
  return rows.every(Boolean)?assemble(rows,saved.from):null
}

// Offer the verified legs touching this exact endpoint, including short
// local walks. The menu and the in-place transition share this predicate.
export function onward(data,x,z){
  const local=nextTrails(x,z).map(([from,id])=>restoreRoute(data.courses,{from,id})).filter(Boolean);
  const from=data.points.findIndex(([a,b])=>Math.hypot(x-a,z-b)<1.66);
  const near=([a,b])=>Math.hypot(x-a,z-b)<1.66;
  const link=(district,...ids)=>{
    for(const id of ids)local.push(restoreRoute(data.courses,{from:district,id}))
  };
  const dock=atDock(x,z);
  if(near(northEnd)){link(7,'mapowalkback');link(6,'wingwalk')}
  if(from===7)link(7,'mapowalk');
  if(dock?.id===0)link(6,'wingwalkback');
  if(from===6)for(const [id] of parkLinks)link(6,id+'back');
  for(const r of southLinks)if(near(r.gate))link(r.from,r.id);
  if(dock?.district===6)link(6,parkLinks[dock.id][0]);
  if(near(lake))link(8,'forestback','grovebank');
  if(dock===northDocks[0])link(8,'grovebankback');
  if(dock===northDocks[1])link(8,'ttukwalk');
  if(dock===northDocks[2])link(8,'jaybank');
  if(dock===northDocks.at(-1))link(9,'dockstreet','dockbridge');
  if(near(loomEnd))link(5,'clothwalk');
  if(near(ddpEnd))link(5,'clothwalkback','bangsanback','ribbonwalk');
  if(near(sindangGate))link(5,'ribbonwalkback','platform','globewalk');
  if(near(clockEnd))link(5,'wangwalk','globewalkback','foxwalk');
  if(near(exitEnd))link(5,'wangwalkback','foxeight','haengwalk');
  if(near(stage.spot))link(5,'majoexit','majohaeng');
  if(near(foxGate))link(5,'foxwalkback','foxeightback');
  if(near(bankTrail[0])){link(8,'jungnang','reedwalkback');link(5,'campusbankback')}
  // The Seongsu share link opens at the pavement turn, 2.60 m from
  // the station exit. Offer the same walk at both real entry points.
  if(Math.hypot(x-aquariumGates[0][0],z-aquariumGates[0][1])<4.4){
    const aquarium=restoreRoute(data.courses,{from:8,id:'aquarium'});
    if(aquarium){
      if(!near(aquarium.points[0])&&near(aquarium.points[1]))aquarium.startStep=2;
      local.push(aquarium)
    }
  }
  if(near(aquariumGates[0]))link(8,'stationwalkback');
  if(near(aquariumGates[1]))link(8,'aquariumback','jayanglinkback','naruspan');
  if(near(lakeTrail.at(-1)))link(8,'jayanglink');
  if(near(southApproach))link(9,'naruspanback');
  if(near(ttukseom))link(8,'forest','jungnangback','railwalk','postwalkback','railframes');
  if(from===5)link(5,'pildong','bangsan');
  if(near(foot)){link(3,'wildwalk','wildnorth');link(5,'pildongback')}
  if(near(fork))link(3,'wildsouth','wildnorthback');
  if(from===3)link(3,'wildwalkback','wildsouthback');
  if(near(hillScenes[0].spot))link(7,'lanternwalk');
  if(near(westGate))link(7,'cinemawalk','lanternwalkback');
  if(near(eastGate))link(1,'donuimun','tramwalk','cinemawalkback');
  // The shop door is 1.23 m from the walk's projected endpoint. Prefilter
  // by the door, then apply the exact same start-radius check as all walks.
  if(Math.hypot(x-studio.door[0],z-studio.door[1])<3)link(1,'donuimunback');
  if(near(tramView.spot))link(1,'tramwalkback');
  if(near(haengdang))link(5,'platformback','campuswalk','haengwalkback','campusbank');
  if(near(bridge)){link(8,'airmail','kitewalk','reedwalk');link(5,'campuswalkback')}
  if(near(stampGarden.spot))link(8,'stampstation','stampoffice');
  if(near(workshopEnd))link(8,'kitewalkback','postwalk');
  // Each leg keeps its own district for restoration, even at a shared
  // endpoint. In particular Jayang-ro joins a Seongsu and a Jamsil walk.
  if(near(lakeTrail[0]))link(8,'ilgam','yeonmuback','ttukwalkback');
  if(near(lakeTrail.at(-1))){link(9,'hanwalk','otterwalkback');link(8,'ilgamback','jaybankback');link(9,'dockstreetback')}
  if(near(jamsilCrossing))link(9,'songpawalk','postcardwalkback');
  if(near(southApproach))link(9,'otterwalk','songpawalkback','dockbridgeback');
  if(from===8)link(8,'railwalkback','airmailback','yeonmu','eastramble','stationwalk','railframesback');
  if(from===9)link(9,'hanwalkback','eastrambleback','postcardwalk');
  if(from===2)link(2,'lanternsback');
  if(from===1)link(1,'saemunanback','wordwalk');
  if(near(plazaGate)){link(1,'wordwalkback');link(2,'lanterns')}
  if(from===7)link(7,'wausan','yeonnam','westtoy');
  if(near(charmGates[0]))link(7,'westtoyback','charmwalk');
  if(near(charmGates[1]))link(7,'charmwalkback','easttoy');
  if(near(charmGates[2]))link(7,'easttoyback');
  if(near(yeonPath.at(-1)))link(7,'yeonnamback');
  const legs=from<0?[]:data.courses.filter(row=>ends(row,from)).map(row=>itinerary(row,from));
  return local.concat(legs).filter(w=>w&&(near(w.points[(w.startStep??1)-1])||w.points[0]===dock?.door))
}
