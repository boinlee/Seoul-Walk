import assert from 'node:assert/strict';
import {railWork,workRecord} from '../site/dist/districts/railwork.js';
import {cartPins,cartGoods,cartRecord} from '../site/dist/districts/sindang.js';
import {seaBays,seaRecord} from '../site/dist/districts/seabays.js';
import {allShops,shopRecord,shopBooks} from '../site/dist/districts/yongsanwalk.js';

const groups=[
  [railWork,workRecord],[seaBays,seaRecord],
  [cartPins.map(q=>({...q,goods:cartGoods(q.x,q.z,1)})),cartRecord],
  ...shopBooks.map((_,book)=>[allShops.filter(q=>q.book===book),shopRecord.bind(null,book)])
];
let cases=0;
for(const [shops,record] of groups){
  const titles=shops.map(q=>q.title);
  assert(shops.length>=2);
  for(const ahead of [titles,titles.slice().reverse()]){
    for(let mask=0;mask<2**shops.length;mask++){
      const found=shops.filter((_,i)=>mask&(1<<i));
      const items=found.flatMap(q=>q.goods.dialog.slice(3).map(([item])=>item));
      const missing=shops.filter(q=>!found.includes(q)).map(q=>q.title);
      for(let i=0;i<=ahead.length;i++){
        const choices=['다른 가게',...ahead.slice(i)];
        const {count,next,total}=record(items,choices);
        assert.equal(count,found.length);assert.equal(total,shops.length);
        assert.equal(next,choices.find(t=>missing.includes(t))??missing[0]);
        cases++
      }
    }
  }
}
console.log('PASS',groups.length,'collections,',cases,'direction, distance and prior purchase combinations');
