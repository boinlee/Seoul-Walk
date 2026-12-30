import {lakeTrail} from './ilgam-data.js';
import {parkWalk} from './forestpath.js';

export function lakeWalk(back){
  return parkWalk(lakeTrail,['건대입구역','일감호','자양로'],lakeTrail[35],8,'ilgam','일감호 별빛길',back)
}
export const skyViews=[
  {name:'일감호 서쪽 물가',short:'서쪽 물가',key:'moonboat',spot:[15434,5563],target:[15452,5563],pitch:-.093,
    view:'달토끼의 종이배',button:'달토끼 별 잇기',tint:0xffb254},
  {name:'일감호 동쪽 물가',short:'동쪽 물가',key:'kites',spot:[15655.3,5394.2],target:[15636,5395],pitch:-.125,
    view:'바람을 탄 가오리연',button:'가오리연 별 잇기',tint:0x54f9dc},
  {name:'일감호 섬 전망길',short:'섬 전망길',key:'starwhale',spot:[15613.4,5631.6],target:[15600,5601],pitch:-.135,
    view:'은하를 헤엄치는 고래',button:'고래 별 잇기',tint:0xff92d3}
].map(v=>({...v,radius:8,stargazing:true}));
export const lakeStarts=[['ilgam','건대입구역 → 일감호 → 자양로'],['ilgamback','자양로 → 일감호 → 건대입구역'],
  ...skyViews.map(({key,name,spot:[x,z],target:[a,b],pitch})=>[key,name,x,z,Math.atan2(x-a,z-b),pitch])];

// Coordinates on the star chart are shared with the lights over the lake.
export const charts={
  moonboat:[[17,64],[28,43],[25,13],[49,37],[65,10],[70,43],[84,65],[64,86],[36,86]],
  kites:[[49,11],[86,36],[50,64],[14,36],[49,36],[68,69],[47,89]],
  starwhale:[[12,47],[28,24],[53,24],[68,48],[87,21],[87,60],[63,77],[38,80],[17,68]]
};
export const closedChart=key=>key!=='kites';
export const starSeal=v=>v.view+' · 별자리 완성';
export function inFrame(x,z){
  if(x<15417||x>15675||z<5372||z>5646)return false;
  return skyViews.some(({spot:[a,b],target:[u,v]})=>{
    const dx=u-a,dz=v-b,t=((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz);
    return t>-.32&&t<1&&Math.hypot(x-a-t*dx,z-b-t*dz)<4.6
  })
}
