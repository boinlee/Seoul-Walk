import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect,restoreRoute,itinerary} from '../site/dist/courseplan.js';
import {unpack} from '../site/dist/districts/geography.js';
const {points,courses}=JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/courses.json',import.meta.url)));
const n=points.length;
const dist=points.map((_,i)=>points.map((_,j)=>i===j?0:Infinity));
for(const [a,b,cost] of courses)dist[a][b]=dist[b][a]=cost;
for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)
  dist[i][j]=Math.min(dist[i][j],dist[i][k]+dist[k][j]);
let count=0,through=0;
for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const r=connect(courses,i,j);
  if(i===j){assert.equal(r,null);continue}
  count++;if(r.legs.length>1)through++;
  assert.equal(r.length,dist[i][j]);assert.equal(r.from,i);assert.equal(r.to,j);
  assert.equal(r.stops.length,new Set(r.stops).size);
  assert.deepEqual(r,restoreRoute(courses,{from:i,id:r.id}));
  let start=0;
  for(const leg of r.legs){
    const row=courses.find(([a,b])=>a+'-'+b===leg.id),path=unpack(row[3]);
    if(row[0]!==leg.from)path.reverse();
    assert.deepEqual(r.points.slice(start,leg.end+1),path);
    start=leg.end
  }
  assert.equal(start,r.points.length-1);assert.equal(r.remaining.at(-1),0);
  for(let k=1;k<r.points.length;k++)assert(r.remaining[k-1]>r.remaining[k])
}
for(const row of courses)for(const from of row.slice(0,2)){
  const id=row[0]+'-'+row[1];
  assert.deepEqual(restoreRoute(courses,{id,from}),itinerary(row,from))
}
assert.equal(connect([],0,5),null);
for(const id of [null,7,'0-7','via/0/7/9','via/0/4/0','via/1/2/5','via/0/x/5','1-2'])
  assert.equal(restoreRoute(courses,{from:0,id}),null);
assert.equal(connect(courses,7,9).length,23671);
console.log('PASS ·',count,'ordered pairs,',through,'multi-leg routes, exact joins, shortest distances, legacy and malformed saves');
