import {onWordStage} from './wordwalk.js';
import {atChime} from './jongno.js';
import {theatreHit} from './euljiwalk.js';
import {stageHit} from './marketwalk.js';
import {paperHit} from './samil.js';
import {shelfHit} from './ginkgo.js';
import {installationAt} from './transfer.js';
import {onKeys} from './bangsan.js';
import {footbridge} from './jungnang.js';
import {tramHit} from './historyplots.js';
import {orrery} from './downtown.js';
import {rackHit,support} from './cyclepath.js';
import {parkObstacle} from './parkplots.js';
import {stationBuilding,pillar} from './line2.js';
import {streamWays} from './stream-data.js';
import {identifyCrossing} from './crossings.js';
const banks=new Map(streamWays.map(([a,b,id,name,material])=>[a+':'+b,{id,name,material}]));
// Every layer uses the same local tangent plane, metres east and south.
// Paths and rings in the ODbL pack are delta-coded in decimetres.
export const size=1024, extent=[20480,10240], cell=128;
export function unpack(flat){
  let x=0,z=0;const out=[];
  for(let i=0;i<flat.length;i+=2)out.push([(x+=flat[i])/10,(z+=flat[i+1])/10]);
  return out
}
export async function source(name){
  const url=new URL('../assets/seoul/'+name+'.json',import.meta.url);
  // A dropped mobile request must not leave the start button disabled forever.
  for(let attempt=0;attempt<2;attempt++){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
    try{
      const response=await fetch(url,{signal:controller.signal,cache:attempt?'reload':'default'});
      if(!response.ok)throw Error('서울 지도 '+name+' '+response.status);
      return await response.json()
    }catch(error){
      if(attempt)throw error;
      await new Promise(resolve=>setTimeout(resolve,350))
    }finally{clearTimeout(timer)}
  }
}
export function nearest(points,x,z){
  let area=0,d=Infinity;
  points.forEach(([a,b],i)=>{const r=(x-a)**2+(z-b)**2;if(r<d){area=i;d=r}});
  return area
}
export function lineDistance(x,z,s){
  const f=Math.min(1,Math.max(0,((x-s.x)*s.dx+(z-s.z)*s.dz)/s.len));
  return Math.hypot(x-s.x-f*s.dx,z-s.z-f*s.dz)
}
export function segments(path,closed=false){
  const out=[];let offset=0;
  for(let i=0;i<path.length-(closed?0:1);i++){
    const [x,z]=path[i],[a,b]=path[(i+1)%path.length],l=Math.hypot(a-x,b-z);
    if(l>.01)out.push({x,z,dx:a-x,dz:b-z,len:l*l,l,offset});
    offset+=l
  }
  return out
}
export function inRing(x,z,poly){
  let yes=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes
  }
  return yes
}
export function contains(f,x,z){
  return f.x1<=x&&x<=f.x2&&f.z1<=z&&z<=f.z2&&inRing(x,z,f.p)&&!f.holes.some(p=>inRing(x,z,p))
}
export function decode(tile){
  const result=[];
  for(const [kind,id,...fields] of tile){
    const b=kind==='b',area=b||kind==='a'||kind==='p';
    const p=unpack(fields.at(area?-2:-1));
    if(p.length<(area?3:2))continue;
    const f={kind,id,p};
    if(area)f.holes=fields.at(-1).map(unpack).filter(h=>h.length>2);
    if(b)Object.assign(f,{h:fields[0]/10,style:fields[1],name:fields[2]});
    if(b&&id>=5849800&&id<=6161300){
      const station=stationBuilding(f);
      if(station){f.metro=station;f.name=station.name;f.h=7.42}
    }
    // Building tags omitted by the compact pack. Check both ID and origin
    // so a repack cannot attach the summit models to an unrelated building.
    if(b&&id===9840900&&p[0].join(',')==='17859.4,8579.8'){f.lakeTower=true;f.name='롯데월드타워'}
    if(b&&id===20295700&&p[0].join(',')==='7740.6,4254.9'){f.summit='pavilion';f.name='남산팔각정'}
    if(b&&id===3070800&&p[0].join(',')==='7724.1,4211.8'){f.summit='beacon';f.name='남산 봉수대'}
    if(b&&id===806800&&p[0].join(',')==='7714.8,4322.6')f.summit='mast';
    if(!area)Object.assign(f,{type:fields[0],name:fields[1],width:fields[2]/10,bridge:fields[3],lines:segments(p)});
    // Leave a continuous raised pavement at the DDP textile frontage.
    // Only change the painted width of this one slip road, not its OSM centre.
    if(kind==='r'&&id===76880&&p.at(-1)[0]===9445.8&&p.at(-1)[1]===2640.2)f.width=4;
    if(kind==='r'&&p[0][0]>6900&&p[0][0]<9620&&p[0][1]>2210&&p[0][1]<2460){
      const deck=banks.get(p[0]+':'+p.at(-1));
      if(deck){
        f.stream=deck;f.name=deck.name;
        // Leave the water mask open between the stones. Only the narrow
        // walking strip across the tops grants passage through the water.
        if(deck.material==='steps'){f.stones=true;f.width=1.16}
      }
    }
    if(f.bridge){
      f.crossing=identifyCrossing(f);
      f.riverWalk=footbridge(f);
      if(f.riverWalk==='salgoji'){f.width=5.8;f.name='살곶이다리'}
      if(f.riverWalk==='seongdong')f.name='성동교'
    }
    let x1=Infinity,z1=Infinity,x2=-Infinity,z2=-Infinity;
    for(const [x,z] of p){x1=Math.min(x1,x);x2=Math.max(x2,x);z1=Math.min(z1,z);z2=Math.max(z2,z)}
    const pad=f.width?f.width/2+.81:0;
    result.push(Object.assign(f,{x1:x1-pad,z1:z1-pad,x2:x2+pad,z2:z2+pad,cx:(x1+x2)/2,cz:(z1+z2)/2}))
  }
  return result
}
export function slice(features,x,z,w){
  return features.filter(f=>f.x1<=x+w&&f.x2>=x&&f.z1<=z+w&&f.z2>=z)
}
// On a dry island the water polygon ends, but the deck and its rails do not.
// Leave the approaches and transverse junctions open in both directions.
function rail(f,x,z,features){
  const a=f.p[0],b=f.p.at(-1);
  if(Math.hypot(x-a[0],z-a[1])<3||Math.hypot(x-b[0],z-b[1])<3)return false;
  let segment,dist=Infinity;
  for(const s of f.lines){
    const d=lineDistance(x,z,s);
    if(d<dist){dist=d;segment=s}
  }
  if(Math.abs(dist-f.width/2)>.202)return false;
  // The stone approach has no handrail. Test the nearest centre segment
  // on both sides of the bend, independent of the river bank's direction.
  if(f.riverWalk==='salgoji')return segment!==f.lines[0];
  return !features.some(g=>g.kind==='r'&&g.id!==f.id&&x>=g.x1-1&&x<=g.x2+1&&z>=g.z1-1&&z<=g.z2+1&&
    g.lines.some(r=>Math.abs(segment.dx*r.dz-segment.dz*r.dx)>.32*segment.l*r.l&&lineDistance(x,z,r)<g.width/2+1.67))
}
export function obstructed(features,x,z,cam=false){
  if(Math.abs(x-orrery[0])<2.82&&Math.hypot(x-orrery[0],z-orrery[1])<2.82)return true;
  if(onWordStage(x,z)||stageHit(x,z)||atChime(x,z)||theatreHit(x,z)||paperHit(x,z)||shelfHit(x,z)||installationAt(x,z)||onKeys(x,z)||tramHit(x,z)||pillar(x,z)||parkObstacle(x,z)||rackHit(x,z)||support(x,z))return true;
  let water=false,bridge=false;
  for(const f of features){
    if(x<f.x1||x>f.x2||z<f.z1||z>f.z2)continue;
    if(f.kind==='b'){
      if(f.name==='광화문'){
        const d=Math.abs(x-6786);if((d>2.85&&d<8.15||d>14.05&&d<21.35)&&Math.abs(z-1562)<5)return true
      }else if(f.name==='남산서울타워'){
        if(Math.hypot(x-7792,z-4296)<6.4)return true
      }else if(contains(f,x,z))return true
    }else if(f.kind==='w'&&f.lines.some(s=>lineDistance(x,z,s)<.68))return true;
    else if(!cam&&f.kind==='a'&&contains(f,x,z))water=true;
    else if(!cam&&(f.bridge||f.stones)){
      if((f.crossing||f.riverWalk)&&rail(f,x,z,features))return true;
      const half=f.width/2-(f.stream&&f.bridge ? .136 : 0);
      if(f.lines.some(s=>lineDistance(x,z,s)<=half))bridge=true
    }
  }
  return water&&!bridge
}
