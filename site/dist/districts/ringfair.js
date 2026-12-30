// The marker is on the bend of footway 35067 in OSM tile 12-3. The
// installation is in the open triangle north of 4741, clear of 188158.
const target=[12746,3779],spot=[12739.5,3789.5];
const angle=Math.atan2(spot[0]-target[0],spot[1]-target[1]),s=Math.sin(angle),c=Math.cos(angle);
export const ringFair={
  key:'ringfair',name:'행당 별고리 마당',short:'별고리 마당',button:'고리 던지기',view:'대학가의 별고리 축제',
  spot,target,angle,s,c,depth:2.25,radius:8.4,maxGap:3,pitch:-.128,
  at:(u,v)=>[target[0]+c*u+s*v,target[1]-s*u+c*v]
};
export const ringStart=[ringFair.key,ringFair.name,...spot,angle,ringFair.pitch];
export const ringStamp='행당 별고리 마당 · 세 친구의 금메달';
export const friends=[['오리',-2.23,0xffc433],['고양이',0,0xff7f9e],['펭귄',2.23,0x43cce2]];
export const ringRadius=.51,tube=.055,post=.084,airtime=1.04;
export function ringHit(x,z){
  const a=x-target[0],b=z-target[1];
  return Math.abs(a)<6&&Math.abs(b)<6&&Math.abs(a*c-b*s)<4.67&&Math.abs(a*s+b*c)<ringFair.depth
}
export function ringSight(x,z){
  if(x<12723||x>12764||z<3766||z>3806)return false;
  const a=x-target[0],b=z-target[1],v=a*s+b*c;
  // Keep an orbit free looking back across the approach from the SE.
  return v>-4&&v<18&&Math.abs(a*c-b*s)<7.65||
    x>12743&&x<12753&&z>3790&&z<3799
}
// Read the marker's last displayed position at input time. This is also
// the landing position, including on phones that skip a render frame.
export const sweep=t=>2.91*Math.sin(t*.926);
export const caught=u=>friends.findIndex(([,x])=>Math.abs(x-u)<=ringRadius-tube-post);
export function arc(shot,t){
  const q=Math.max(0,Math.min(1,(t-shot.start)/airtime)),h=1-q;
  return [shot.u-(shot.u+1.19)*h*h,1.02+.38*h+4.905*airtime**2*h*q,1.17+3.01*h*h,q]
}
export const scores=d=>Number.isInteger(d.starRings)&&d.starRings>=0&&d.starRings<=7?d.starRings:0;
export const won=(d,i)=>!!(scores(d)&(1<<i));
export const ringCount=d=>friends.filter((_,i)=>won(d,i)).length;
export function reward(d,i,save){
  if(!Number.isInteger(i)||!friends[i])return false;
  if(won(d,i))return true;
  const old=d.starRings,book=d.collection;
  d.starRings=scores(d)|(1<<i);
  if(d.starRings===7&&!book.includes(ringStamp))d.collection=[...book,ringStamp];
  if(save())return true;
  d.collection=book;
  if(old===undefined)delete d.starRings;else d.starRings=old;
  return false
}
