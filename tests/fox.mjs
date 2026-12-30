// The route must keep each physical crossing intact in either direction.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect,restoreRoute,onward} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {decode,obstructed,lineDistance,segments} from '../site/dist/districts/geography.js';
import {indexTransit} from '../site/dist/districts/transit.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {installationAt} from '../site/dist/districts/transfer.js';
import {clearLine,localPath} from '../site/dist/nearby.js';
import {fox,foxGate,foxWalk,foxCue,foxStamp,sendStar,spur,foxColor} from '../site/dist/districts/foxpath.js';
import {crossings,clockEnd,exitEnd} from '../site/dist/districts/wangwalk.js';

const load=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=load('courses'),rows=decode(load('11-3'));
const geometry=[...rows,...marketLayer('11-3')].filter(f=>f.x2>11920&&f.x1<12040&&f.z2>3140&&f.z1<3240);
const blocked=(x,z)=>obstructed(geometry,x,z);
const way=id=>rows.find(f=>f.kind==='r'&&f.id===id).p;
assert.deepEqual(way(8322),spur.slice(0,2));
assert.deepEqual(way(8308).slice(5,8).reverse(),spur.slice(1));
assert.equal(installationAt(...fox.target),fox);assert(!installationAt(...foxGate));
const stripes=indexTransit(load('transit'))(11910,3130,160).filter(f=>f.parts);
const check=points=>{
  for(let i=1;i<points.length;i++)assert(clearLine(blocked,points[i-1],points[i]),JSON.stringify(points[i]))
};
const legs=[['foxwalk',clockEnd,78],['foxeight',exitEnd,74]];
for(const [id,pos,length] of legs){
  assert.deepEqual(foxWalk(id+'back').points,foxWalk(id).points.reverse());
  assert.deepEqual(foxWalk(id).points[0],pos);
  const pin={title:fox.name,x:foxGate[0],z:foxGate[1],range:1.05};
  const full=foxWalk(id).points;
  for(let j=0;j<full.length-1;j++){
    const at=full[j];
    assert.deepEqual(localPath(blocked,at,pin).points,full.slice(j));
    const ret={title:'걷던 코스',x:at[0],z:at[1],range:0,returning:true};
    assert.deepEqual(localPath(blocked,foxGate,ret).points,full.slice(j).reverse())
  }
  for(const back of [false,true]){
    const key=id+(back?'back':'');
    const walk=restoreRoute(data.courses,{from:5,id:key});
    assert.equal(Math.round(walk.length),length);check(walk.points);
    assert(onward(data,...walk.points[0]).some(p=>p.id===key));
    assert.equal(walk.foxBands.length,3);
    for(const [i,[start,end]] of walk.foxBands.entries()){
      const path=walk.points.slice(start-1,end+1);
      // The transit layer simplifies collinear points to the two kerbs.
      const line=segments(path);
      assert(stripes.some(q=>path.every(p=>q.parts.some(s=>lineDistance(...p,s)<.24))&&
        q.path.every(p=>line.some(s=>lineDistance(...p,s)<.24))),JSON.stringify(path));
      assert(foxCue(walk,start,walk.remaining[start-1]).startsWith('횡단보도 '+(i+1)+'/3'))
    }
    const cues=walk.points.slice(1).map((_,j)=>foxCue(walk,j+1,walk.remaining[j]));
    assert.equal(cues.filter(t=>t.startsWith('보행섬')).length,2);
    assert(wayStops(walk).every(q=>q.gap<=4));
  }
}
const bend=crossings[2][0];
for(const trip of [connect(data.courses,7,9),connect(data.courses,9,7),...['wangwalk','wangwalkback'].map(id=>restoreRoute(data.courses,{from:5,id}))]){
  const {pin,anchor}=wayStops(trip).find(q=>q.pin.title===fox.name);
  assert.deepEqual(anchor,bend);
  const returning={x:bend[0],z:bend[1],title:'걷던 코스',range:0,returning:true};
  for(const [target,line] of [[pin,[bend,...spur]],[returning,[bend,...spur].reverse()]]){
    const path=localPath(blocked,line[0],target);assert.deepEqual(path.points,line);check(path.points);
    for(let j=1;j<line.length;j++){
      const at=line[j].map((v,i)=>(v+line[j-1][i])/2);
      const rest=localPath(blocked,at,target);
      assert.deepEqual(rest.points,[at,...line.slice(j)])
    }
  }
}
const d={collection:['기존 기록']};
for(const i of [0,1,2,1]){
  const old=structuredClone(d);
  assert(!sendStar(d,i,()=>false));assert.deepEqual(d,old);
  assert(sendStar(d,i,()=>true));assert.equal(foxColor(d),i);
}
assert.deepEqual(d.collection,['기존 기록',foxStamp]);assert.equal(d.foxStars,7);
console.log('PASS 4 garden walks, 5 mapped crossings, 4 main routes with rejoin and partial resumes, 3 colors and rollback');
