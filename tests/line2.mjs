import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stops,piers,clearPillar,coach,nextService,projectRail} from '../site/dist/districts/line2.js';
import {decode,slice,obstructed,contains} from '../site/dist/districts/geography.js';
import {indexTransit} from '../site/dist/districts/transit.js';

const read=k=>JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/'+k+'.json',import.meta.url)));
const items=new Map();
for(let u=12;u<=16;u++)for(let v=4;v<=6;v++){
  for(const f of decode(read(u+'-'+v)))items.set(f.kind+f.id,f)
}
const fs=[...items.values()],trans=indexTransit(read('transit'));
assert.equal(stops.length,4);
assert.equal(fs.filter(f=>f.metro).length,4);
assert.equal(trans(12500,4200,4400).filter(s=>s.line2).length,16);
for(const s of stops){
  const [x,z,,no]=s.exit;
  assert(!obstructed(slice(fs,x-26,z-26,52),x,z),s.name);
  const entry=trans(x-15,z-15,30).find(q=>q.line2===s&&q.name===no);
  assert(entry&&Math.hypot(entry.x-x,entry.z-z)<5.7,s.name);
  assert.equal(fs.filter(f=>f.metro===s).length,1)
}
assert.equal(piers.length,174);
for(const {x,z} of piers){
  assert(obstructed([],x,z));
  assert(!obstructed(slice(fs,x-4,z-4,8),...clearPillar(x,z)))
}
const walls=fs.filter(f=>f.kind==='b'&&!f.metro);
let samples=0;
for(const lane of [0,1]){
  const start=stops[0].d[lane],end=stops.at(-1).d[lane];
  assert(end-start>3600&&end-start<3700);
  let nearby;
  for(let i=0;i<=end-start;i++){
    const {x,z,yaw}=coach(start+i,lane);
    assert(Number.isFinite(yaw));
    assert(Math.abs(projectRail(x,z,lane).metres-start-i)<.001);
    if(i%100===0)nearby=slice(walls,x-102,z-102,204);
    assert(!nearby.some(f=>contains(f,x,z)),lane+' at '+i);
    samples++
  }
}
for(let t=0;t<120;t+=.25)assert(nextService(t)>=0&&nextService(t)<=25);
console.log('PASS',stops.length,'stations, 16 entrances,',piers.length,'piers,',samples,'rail samples');
