// North-facing edge of building 4938700, tile 3-3 (© OSM contributors).
// The shop and its rabbit are fictional. The mark lies on the existing
// line between the two crossings, so no city walk or save step is split.
const wall=[3546,3442.9,3538.3,3443.2], [a,b,c,d]=wall;
const angle=Math.atan2(b-d,c-a),s=Math.sin(angle),co=Math.cos(angle);
const target=[(a+c)/2,(b+d)/2],spot=[3542,3437.5-.9*(3542-3537.9)/20];
// The umbrella covers Dallae when viewed straight on. Ease the camera to
// the open side near the mark, fading out as the player turns or walks on.
// A saved bearing may differ by 2π after approaching from the other end.
export function umbrellaTurn(x,z,yaw,pitch){
  const fade=(n,a,b)=>Math.min(1,Math.max(0,(b-n)/(b-a)));
  const distance=Math.hypot(x-spot[0],z-spot[1]);
  const turn=Math.abs(Math.atan2(Math.sin(yaw-angle),Math.cos(yaw-angle)));
  return .461*fade(distance,.26,2.45)*fade(turn,.09,.96)*fade(Math.abs(pitch-booth.pitch),.032,.174)
}
export const booth={
  umbrellaTurn,
  wall,angle,target,spot,key:'moonrecord',name:'신촌 달토끼 음반사',short:'달토끼 음반사',
  view:'달래와 만든 음반 재킷',button:'음반 재킷 만들기',pitch:-.187,radius:6.15,maxGap:2,
  at:(u,v)=>[target[0]+co*u+s*v,target[1]-s*u+co*v]
};
export const recordStart=[booth.key,booth.name,...spot,angle,booth.pitch];
export const recordClear=(x,z)=>x>3535.7&&x<3548.46&&z>3429.7&&z<3443.61;
export const sleeves=[
  ['노을 한 바퀴',0xff7963,0xffce7f,'#78303b'],
  ['비 갠 신촌',0x46e4d5,0xb7f5de,'#135458'],
  ['별빛 막차',0xd19aff,0xffc2db,'#402956']
];
export const recordStamp='신촌 달토끼 음반사 · 세 빛깔 한정판';
export function pressSleeve(d,i,save){
  if(!sleeves[i]||!Number.isInteger(i))return false;
  const before=d.collection,photos=d.landmarkPhotos;
  const unique=(list,...items)=>[...new Set([...list,...items])];
  d.collection=unique(before,booth.name+' · '+sleeves[i][0]);
  d.landmarkPhotos=unique(photos,booth.name);
  if(sleeves.every(([title])=>d.collection.includes(booth.name+' · '+title)))
    d.collection=unique(d.collection,recordStamp);
  if(save())return true;
  d.collection=before;d.landmarkPhotos=photos;return false
}

// Panels use the street-facing segment of each real corner, in route order.
// A pedestrian facing the facade walks left for Ewha, right for Hongdae.
export const posters=[
  [4935600,3482.6,3461.2,0,'명물길','음반사까지 약 70 m'],
  [4908500,3494.8,3448.4,1,'달토끼 음반사','←  이대 쪽  50 m'],
  [4938700,3538.3,3443.2,2,'달토끼 음반사','모퉁이 바로 옆'],
  [4938800,3568,3453.8,0,'달토끼 음반사','신촌 쪽으로 25 m'],
  [18937200,3639.3,3448.8,1,'명물길 산책','음반사까지 약 100 m'],
  [18981100,3695.6,3440.5,2,'배꽃길 산책','이대 벽화까지 약 110 m']
];
export function recordHit(x,z){
  const dx=x-target[0],dz=z-target[1];
  if(Math.abs(dx)>4.14||Math.abs(dz)>2.1)return false;
  const v=dx*s+dz*co;
  return v>-.05&&v<1.742&&Math.abs(dx*co-dz*s)<3.86
}
