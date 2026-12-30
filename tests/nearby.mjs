import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {localPath,clearLine,validPin} from '../site/dist/nearby.js';
import {decode,obstructed,slice,unpack} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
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
const pin=(x,z,range=0)=>({x,z,range,title:'갈 곳'});
function check(here,goal,blocked=surroundings(here)){
  const result=localPath(blocked,here,goal);
  assert(result,JSON.stringify([here,goal]));
  assert.equal(result.legs.length,1);assert.equal(result.legs[0].end,result.points.length-1);
  assert.equal(result.id,undefined);assert.equal(result.remaining.at(-1),0);
  assert.deepEqual(result.points[0],here);
  for(let j=1;j<result.points.length;j++){
    assert(clearLine(blocked,result.points[j-1],result.points[j]));
    assert(result.remaining[j-1]>result.remaining[j])
  }
  const [a,b]=result.points.at(-1);
  assert(Math.hypot(a-goal.x,b-goal.z)<=goal.range+1e-6);
  return result
}
const dry=()=>false;
for(const bad of [null,{},pin(1,NaN),pin(1,2,-1),pin(0,2,99),{...pin(1,3),aim:123}])
  assert(!validPin(bad));
assert(!localPath(dry,[2,3],pin(2,3)));
assert(!localPath(dry,[2,3],pin(300,300)));
assert(!localPath((x,z)=>x>=5&&x<=6,[0,0],pin(12,0)));
assert(check([0,0],pin(16,0),(x,z)=>x>=4&&x<=11&&Math.abs(z)<5).length>16);
assert.equal(check([0,0],pin(20,0,3),(x,z)=>Math.hypot(x-20,z)<1).length,17);
const creek=points[2].slice(0,2),blocked=surroundings(creek);
assert(!localPath(blocked,creek,pin(7532.1,2390)));
assert(check(creek,pin(7547.58,2378.8),blocked).length>46);
check(creek,pin(7528.2,2391.85),blocked);
check(creek,pin(7568.95,2399.75),blocked);
assert(check([12960.53,4705.22],pin(12960.6,4743.6,3.3)).length>85);
for(const [i,entry] of points.entries()){
  const [a,,,path]=courses.find(([a,b])=>a===i||b===i);
  const pts=unpack(path);
  if(a!==i)pts.reverse();
  const here=entry.slice(0,2);
  const [u,v]=pts.find(([x,z])=>Math.hypot(x-here[0],z-here[1])>=22);
  const d=Math.hypot(u-here[0],v-here[1]),t=Math.min(1,63/d);
  check(here,pin(here[0]+(u-here[0])*t,here[1]+(v-here[1])*t))
}
console.log('PASS 10 starts, land, stepping stones, water, bridge, Ttukseom station and invalid pins');
