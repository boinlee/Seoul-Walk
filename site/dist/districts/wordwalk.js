// A pair of imaginary festival installations in clear space beside the
// packed 1–2 path. The approach points are on the existing pavement.
function stop(key,name,button,view,spot,target){
  const [x,z]=target,angle=Math.atan2(spot[0]-x,spot[1]-z),c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  return {key,name,button,view,spot,target,angle,c,s,at,radius:6.41,maxGap:5,pitch:-.124}
}
export const haechi=stop('booklion','해치 책마당','해치에게 낱말 남기기','책을 읽는 해치',[6793.3,1777.2],[6785.3,1777.2]);
export const sail=stop('wordsail','청계광장 달빛배','달빛배와 사진 찍기','별을 싣고 떠나는 배',[6847.514,2268.414],[6839.629,2269.765]);
export const wordViews=[haechi,sail],wordStops=wordViews.map(v=>v.name);
export const wordStamp='해치의 낱말길 · 책에서 돛까지';
export const wordStarts=[['wordwalk','광화문 → 세종대로 → 청계광장'],['wordwalkback','청계광장 → 세종대로 → 광화문'],
  ...wordViews.map(v=>[v.key,v.name,...v.spot,v.angle,v.pitch])];
export function neatWord(word){
  if(typeof word!=='string')return '';
  return word.normalize('NFC').replace(/[^가-힣A-Za-z0-9 ]/g,'').replace(/ +/g,' ').trim().slice(0,6).trim()
}
export function wordClear(x,z){
  if(x<6769||x>6865||z<1767||z>2281)return false;
  return wordViews.some(v=>{
    const dx=x-v.target[0],dz=z-v.target[1],d=dx*v.s+dz*v.c;
    return d> -6.3&&d<12.4&&Math.abs(dx*v.c-dz*v.s)<(d<4.8?8.86:4.86)
  })
}
// Match the rotated bases, including a small walking margin. An old
// save in a new installation is returned to the same stage's footway.
export function onWordStage(x,z){
  if(x<6779||x>6846||z<1771||z>2276)return;
  return wordViews.find(v=>{
    const dx=x-v.target[0],dz=z-v.target[1];
    return Math.abs(dx*v.c-dz*v.s)<4.67&&Math.abs(dx*v.s+dz*v.c)<2.48
  })
}
