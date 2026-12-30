import {span,project,onNewEdge} from './walksection.js';

// The two extremities of the zebra are on OSM ways 1525647314 and
// 1525647294. The connector across the divided road is game geometry.
export const former=[[13135.8,4776.5],[13138.9,4788.2],[13141.2,4803.5],[13143.5,4814.5],[13263.3,4862.2]];
export const junction=[former[0],[13161.8,4787],[13155.9,4802],[13150,4817.1],former[4]];
export const sangwonSpan=span(junction);
export const mainZebra=junction.slice(1,4);
// Only the centres of these side-road crossings were tagged. The ends
// follow the cycleways and stay inside the playable paving.
export const sideZebras=[
  [[13130.7,4774.4],[13140.9,4778.6]],
  [[13189.5,4832.8],[13197.1,4835.8]],
  [[13214.6,4842.8],[13222.2,4845.8]]
];
export function restoreSangwon(route,saved){
  if(!saved||saved.sangwonVersion||saved.nearby)return saved;
  const s=sangwonSpan(route,saved.step);
  if(!s)return saved;
  const i=(saved.step-s.a)*s.dir;
  if(Math.max(i,i-s.dir)===4){
    // The old and new southern approach share 120 m of pavement.
    // Never slide an old save further down that shared stretch.
    const projection=project(saved,junction[3],junction[4]);
    if(projection.t>0||projection.d>7.96)return saved;
    if(project(saved,former[3],former[4]).d>1.45)return saved;
    return {...saved,x:junction[3][0],z:junction[3][1],sangwonVersion:1}
  }
  return onNewEdge(saved,s,former,junction,'sangwonVersion')
}
export function sangwonCue(route,step,left){
  const s=sangwonSpan(route,step);if(!s)return '';
  const i=(step-s.a)*s.dir-Number(s.dir>0);
  if(i===1||i===2){
    const metres=left-route.remaining[s.a+(s.dir>0?3:-1)];
    return '아차산로 횡단보도 · '+Math.max(1,Math.round(metres))+' m'+(metres<8?' 왼쪽':'')
  }
  const d=Math.round(left-route.remaining[step]);
  if((i===0&&s.dir>0||i===3&&s.dir<0)&&d<32)return '횡단보도까지 '+Math.max(1,d)+' m · 오른쪽';
  return ''
}
