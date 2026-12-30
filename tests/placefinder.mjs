import assert from 'node:assert/strict';
import {placeIndex,findPlaces,districtPair} from '../site/dist/placefinder.js';

const names=['북촌','광화문','청계천','남산','익선동','을지로','한강','홍대','성수','잠실'];
const points=names.map(name=>[0,0,0,name+'로']);points[9][3]='석촌호수';
const byways={2:[['rabbitcreek','청계광장 달토끼등',0,0]],7:[
  ['lanternwalk','별동물 등불길 · 북아현 → 충정로'],['lanternwalkback','별동물 등불길 · 충정로 → 북아현'],
  ['moonrabbit','북아현 달토끼',0,0],['fox','고갯길 단풍여우',0,0]
]};
const index=placeIndex(names,points,byways,row=>row.length===2);
const find=(input,filter)=>findPlaces(index,input,filter).map(e=>e.key??e.label);
assert.deepEqual(find('ㄷㅌㄲ'),['moonrabbit','rabbitcreek']);
assert.deepEqual(find('달 토끼'),find('ㄷㅌㄲ'));
assert.deepEqual(find('북아현 ㄷㅌㄲ'),['moonrabbit']);
assert.deepEqual(find('ㅂㄷㅁ','코스'),['lanternwalk','lanternwalkback']);
assert.deepEqual(find('별동물 등불길 충정로 북아현'),['lanternwalkback','lanternwalk']);
assert.deepEqual(find('달토끼'.normalize('NFD')),find('달토끼'));
assert.deepEqual(find('성수동'),['성수']);
assert.deepEqual(find('남산타워'),['남산']);
assert.deepEqual(find('석촌호수'),['잠실']);
assert.deepEqual(find('MoonRabbit'),['moonrabbit']);
assert.deepEqual(find('  ' ,'동네'),names);
assert.deepEqual(find('등불길','장소'),[]);
assert.deepEqual(find('청계천','장소'),['rabbitcreek']);
assert.deepEqual(find('다른 곳'),[]);
assert.equal(find('홍대').length,5);
assert.equal(find('').length,15);
for(const [from,a] of names.entries())for(const [to,b] of names.entries()){
  for(const q of [a+' '+b,a+' → '+b,a+'에서 '+b+'까지',a+b]){
    assert.deepEqual(districtPair(names,q),from===to?undefined:[from,to])
  }
}
assert.equal(districtPair(names,'홍대 잠실 서점'),undefined);
console.log('PASS search normalization, initials, closest name, district aliases, direction and kind')
