// © OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright
// Same 2026-12-28 extract as the walking network. Two mapped exhibit
// markers give the centre line of the retired car outside the museum.
const ends=[[6277.04,2231.78],[6281.95,2222.21]];
const [[x,z],[a,b]]=ends;
export const tram=[(a+x)/2,(b+z)/2,Math.atan2(z-b,a-x)];
export const isGate=f=>f.id===555400&&f.p[0][0]===6138&&f.p[0][1]===2272.3;
export const historicViews=[
  {name:'경희궁 흥화문',spot:[6167.28,2291.34],target:[6150.75,2272.3],radius:8.6,grove:true,span:26,
    button:'흥화문 사진 찍기',view:'단청 아래 저녁',pitch:-.172},
  {name:'서울역사박물관 앞',spot:[6265.34,2230.93],target:tram.slice(0,2),radius:8.3,grove:true,span:15.4,
    button:'전차 사진 찍기',view:'서울 전차 381호',pitch:-.049}
];
const [cx,cz,angle]=tram,c=Math.cos(angle),s=Math.sin(angle);
export function tramHit(x,z){
  const dx=x-cx,dz=z-cz;
  return Math.abs(dx)<5&&Math.abs(dz)<8&&Math.abs(dx*c-dz*s)<6.27&&Math.abs(dx*s+dz*c)<1.54
}
export function clearTram(x,z){
  return tramHit(x,z)?[x-2.06*s-(s*(x-cx)+c*(z-cz))*s,z-2.06*c-(s*(x-cx)+c*(z-cz))*c]:[x,z]
}
export function forecourt(x,z){
  return x>6245&&x<6297&&z>2213&&z<2248||x>6132&&x<6178&&z>2254&&z<2301
}
