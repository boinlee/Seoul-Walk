import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {cueAt,nextTurn} from '../site/dist/streetplan.js';
import {unpack} from '../site/dist/districts/geography.js';
// Local coordinates run east and south. The sign flips when retracing a walk.
const path=[[0,0],[0,-20],[10,-20],[20,-20]];
const route={points:path};
assert.deepEqual(nextTurn(route,1,0,0),{i:1,d:20,turn:'오른쪽'});
assert.equal(cueAt(route,1,0,-1).message,'19 m 앞 오른쪽');
assert.equal(cueAt(route,2,1,-20).message,'19 m 앞 도착');
assert.equal(cueAt({points:path.slice().reverse()},1,20,-20).message,'20 m 앞 왼쪽');
assert.deepEqual(cueAt(route,1,-10,-2),{onLine:[0,-2],i:1,message:'코스까지 10 m',offCourse:true});
assert.equal(cueAt({points:[[0,0],[0,-500]]},1,0,0).message,'');
const data=JSON.parse(readFileSync(new URL('../site/dist/assets/seoul/courses.json',import.meta.url)));
let count=0;
for(const [,,,line] of data.courses){
  const pts=unpack(line);
  for(const points of [pts,pts.slice().reverse()]){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],cue=cueAt({points},i,x,z);
      assert.deepEqual(cue.onLine,[x,z]);assert(!cue.offCourse);
      assert(cue.i>=i&&cue.i<points.length);
      assert(!cue.message.includes('NaN'));count++
    }
  }
}
console.log('PASS · both directions on',data.courses.length,'courses ·',count,'segment starts')
