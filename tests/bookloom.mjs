import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {connect,restoreRoute} from '../site/dist/courseplan.js';
import {wayStops} from '../site/dist/waystops.js';
import {decode,segments,lineDistance,slice,obstructed} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {bookScene,sewingScene,paperScenes,inscription} from '../site/dist/districts/pagewalk.js';
import {keepClear,installationAt,exitDisplay} from '../site/dist/districts/transfer.js';
import {arcades,panes,shopLabels,goods,windowRow} from '../site/dist/districts/shopwindows.js';
import {windowUV} from '../site/dist/districts/windowatlas.js';

const read=id=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+id+'.json',import.meta.url)));
const {courses}=read('courses');
const all=['5-1','5-2','6-1','6-2','11-2','11-3','12-2','12-3'].flatMap(id=>[...decode(read(id)),...marketLayer(id)]);
const buildings=new Map();
for(const f of all)if(f.kind==='b'&&!f.booth)for(const s of segments(f.p,true))buildings.set([f.id,s.x,s.z].join(':'),s);
assert.equal(arcades.length,44);
assert.equal(panes.size,arcades.length);
assert.equal(shopLabels.length,98);
assert.equal(new Set(shopLabels.map(s=>s.slice(1))).size,shopLabels.length);
for(const [id,x,z] of arcades){
  const key=[id,x,z].join(':'),wall=buildings.get(key);
  const row=windowRow(id,x,z);
  assert(wall&&row&&wall.l/row.bays.length>4.12,key);
  for(const [j,tag] of row.bays.entries()){
    assert(goods[tag[0]]&&tag.length>1);assert.equal(shopLabels[row.first+j],tag);
    const [l,r,b,t]=windowUV(row.first+j,false);
    assert(l>0&&l<r&&r<1&&b>0&&b<t&&t<1);
    assert.deepEqual(windowUV(row.first+j,true),[r,l,b,t])
  }
}
let checks=0;
for(const [e,from,id] of [[bookScene,1,'saemunan'],[sewingScene,5,'platform']]){
  const [x,z]=e.target,features=slice(all,x-36,z-36,72);
  assert.equal(installationAt(x,z),e);assert(!obstructed(features,...e.spot));
  assert(!obstructed(features,...exitDisplay(x,z)));
  const f=restoreRoute(courses,{id,from}),b=restoreRoute(courses,{id:id+'back',from});
  for(const trip of [f,b,connect(courses,7,9),connect(courses,9,7)]){
    const points=wayStops(trip).filter(s=>s.pin.title===e.name);
    assert.equal(points.length,1);assert(points[0].gap<.012)
  }
  const lines=segments(f.points);
  for(let i=-50;i<=50;i++){
    const u=e.span*i/50;
    for(const sign of [-1,1]){
      const q=e.at(u,e.depth*sign);
      assert(lines.every(line=>lineDistance(...q,line)>5));
      if(e===sewingScene){
        assert(features.filter(f=>f.kind==='r'||f.kind==='w').every(f=>
          f.lines.every(line=>lineDistance(...q,line)>f.width/2+.3)));
        assert(!obstructed(features,...e.at(u,e.depth*sign*1.02)))
      }
    }
    for(let d=e.depth+.22;d<(e===sewingScene?11:14);d+=.16){
      const q=e.at(u*.83*(1-d/15),d);
      assert(!obstructed(features,...q,true));assert(keepClear(...q));checks++
    }
  }
  assert.deepEqual(inscription(e,{text:'\n  서울    산책',tone:2}),{tone:2,text:'서울 산책'});
  assert.equal(inscription(e,{text:42,tone:-1}).text,e.caption);
  assert.equal([...inscription(e,{text:'🌙'.repeat(45)}).text].length,16)
}
console.log('PASS',checks,'sight lines, two two-way stops,',arcades.length,'walls,',shopLabels.length,'signs')
