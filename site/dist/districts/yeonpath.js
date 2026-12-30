import {parkWalk,parkStarts} from './forestpath.js';
import {yeonPath} from './yeonnam-data.js';

export function yeonWalk(back=false){
  return parkWalk(yeonPath,['홍대','경의선숲길','동진시장'],yeonPath[24],7,'yeonnam','연남동',back)
}
export const yeonStarts=parkStarts(yeonWalk);
export const cats=[
  ['yeoncat','귤이','홍대입구역','3번 출구 앞에서 사람들 구경을 하던 귤이가 고개를 갸웃해요. 주황색 줄무늬 사이에 은행잎 하나가 살짝 걸렸어요.',
    [2228.95,3461.08],[2234.47,3457.64],[2234.45,3473.87]],
  ['railcat','양말이','경의선숲길','하얀 앞발이 가지런해요. 철길을 따라 날아가던 나비가 코앞에서 방향을 틀자 수염이 씰룩거려요.',
    [2094.51,3244.42],[2096.69,3241.68],[2107.68,3254.89]],
  ['marketcat','보리','동진시장','시장에 불이 들어오면 보리도 단골 자리에 앉아요. 가게에서 천을 펼칠 때마다 꼬리 끝이 살랑거려요.',
    [2340.34,3080.69],[2340.34,3075.99],[2349.05,3084.58]]
].map(([key,pet,view,story,spot,target,spawn])=>({
  key,name:'연남동 '+pet,pet,view,story,spot,target,spawn,button:pet+' 부르기',radius:6.5,
  angle:Math.atan2(spot[0]-target[0],spot[1]-target[1])
}));
export const catStarts=cats.map(({key,pet,view,spawn:[x,z],spot:[a,b]})=>
  [key,view+' · '+pet,x,z,Math.atan2(x-a,z-b),.05]);
export const catClear=(x,z)=>x>2000&&x<2380&&z>3050&&z<3480&&
  cats.some(({target:[a,b]})=>Math.hypot(x-a,z-b)<8.8);
