import assert from 'node:assert/strict';
import {ribbons,ribbonCase,pinnedRibbon,fasten} from '../site/dist/ribbons.js';
const old={collection:['배꽃 리본','소담책방'],wearing:7};
const [pear,plum]=ribbons;
assert.deepEqual(ribbonCase(old),[pear]);
assert.equal(pinnedRibbon(old),undefined);
const snapshot=JSON.stringify(old);
assert(!fasten(old,plum.name,()=>false));
assert.equal(JSON.stringify(old),snapshot);
assert(!fasten(old,'없는 색',()=>true));
assert(fasten(old,pear.name,()=>true));assert.equal(pinnedRibbon(old),pear);
assert(fasten(old,plum.name,()=>true));assert.equal(pinnedRibbon(old),plum);
assert(!fasten(old,null,()=>false));assert.equal(pinnedRibbon(old),plum);
assert(fasten(old,null,()=>true));assert.equal(pinnedRibbon(old),undefined);
assert.deepEqual(old.collection,['배꽃 리본','소담책방','자줏빛 리본']);
assert.equal(old.wearing,7);
assert.equal(pinnedRibbon({collection:[],ribbon:pear.name}),undefined);
console.log('PASS · old souvenirs, both ribbons, duplicate protection, removal, quota rollback, shoe independence')
