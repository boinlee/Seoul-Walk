import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stage,stageLane,shadeTree,majoWalls,majoStarts,fromTheatre,wind,playStamp,actOf} from '../site/dist/districts/majopath.js';
import {decode,lineDistance,obstructed,segments} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {onward,restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
const load=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const data=load('courses'),rows=[...decode(load('12-3')),...marketLayer('12-3')];
const walk=id=>restoreRoute(data.courses,{from:5,id});
const all=walk('haengwalk'),[west,east]=majoStarts.map(([id])=>walk(id));
assert.deepEqual([...west.points.slice(1).reverse(),...east.points.slice(1)],all.points);
assert(Math.abs(west.length+east.length-all.length)<1e-6);
assert.deepEqual([west,east].map(w=>Math.round(w.length)),[713,449]);
assert.deepEqual([west,east].map(w=>wayStops(w).map(s=>s.pin.title)),[['종이별 작업실','행당 별빛 재봉소'],['행당동 필름 골목']]);
assert.deepEqual(onward(data,...stage.spot),[west,east]);
assert.deepEqual(onward(data,stage.spot[0]+2,stage.spot[1]),[]);
assert.equal(fromTheatre({...all,points:all.points.slice(0,29)},'majoexit'),null);
assert.equal(restoreRoute(data.courses,{id:'majoexit',from:8}),null);
const seen=new Set(),items=new Set();
for(const b of rows.filter(f=>f.kind==='b'&&!f.booth)){
  for(const s of segments(b.p,true)){
    const key=b.id+':'+s.x+':'+s.z;
    const tags=majoWalls.get(key);
    if(!tags)continue;
    assert(!seen.has(key));seen.add(key);assert(s.l/tags.length>4.6,key);
    if(tags.includes('stage')){
      assert(Math.hypot(stage.target[0]-s.x-s.dx/2,stage.target[1]-s.z-s.dz/2)<.001);
      assert(Math.abs(stage.s*s.dx+stage.c*s.dz)<.001)
    }
    for(const tag of tags)if(!tag.startsWith('print')&&!['frieze','stage'].includes(tag)){
      assert(!items.has(tag));items.add(tag)
    }
  }
}
assert.deepEqual(seen,new Set(majoWalls.keys()));
assert.equal(items.size,16);assert(items.has('tickets')); // Plus the plane shop built into the long frieze.
const dist=([x,z])=>Math.min(...segments(all.points).map(s=>lineDistance(x,z,s)));
assert(dist(stage.spot)<1e-6);assert(dist(shadeTree)>9);assert(stageLane(...shadeTree));
assert(!obstructed(rows,...shadeTree));assert(!obstructed(rows,...stage.spot));
for(const b of rows.filter(f=>f.kind==='r'))for(const s of segments(b.p))
  assert(lineDistance(...shadeTree,s)>b.width/2+2.1);
const local=rows.filter(f=>f.x1<12561&&f.x2>12404&&f.z1<3518&&f.z2>3309);
let samples=0;
for(const s of segments(all.points.slice(26,37))){
  const n=Math.ceil(s.l/.1);
  for(let j=0;j<=n;j++){
    const x=s.x+j*s.dx/n,z=s.z+j*s.dz/n;
    assert(!obstructed(local,x,z));
    const dx=x-stage.target[0],dz=z-stage.target[1];
    assert(Math.abs(dx*stage.c-dz*stage.s)>6.8||dx*stage.s+dz*stage.c>1.6);samples++
  }
}
const d={collection:['옛 기록']},pass=()=>true,fail=()=>false;
assert.equal(wind(d,fail),false);assert.deepEqual(d,{collection:['옛 기록']});
assert.equal(wind(d,pass),true);assert.equal(d.majoAct,0);
wind(d,pass);assert.equal(d.majoAct,1);assert(!wind(d,fail));
assert.deepEqual(d,{collection:['옛 기록'],majoAct:1});
for(const i of [2,0,1,2]){assert(wind(d,pass));assert.equal(actOf(d),i)}
assert.deepEqual(d.collection,['옛 기록',playStamp]);
for(const majoAct of [-1,4,'1',null])assert.equal(actOf({majoAct}),0);
console.log('PASS',seen.size,'OSM edges,',samples,'pavement samples, two exact subroutes, three acts, stamp and rollback')
