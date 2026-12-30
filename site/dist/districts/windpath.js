// Vertices shared by the south end of the packed 8-9 route. In the
// direction of Jamsil Station the garden islands are on the right.
const line=[[17218.3,7798.8],[17232.6,7821.1],[17248.2,7837.9],[17266.9,7871.4],[17286.6,7908.3]];
export function windPoint(d,v=0){
  for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],dx=line[j][0]-x,dz=line[j][1]-z,l=Math.hypot(dx,dz);
    if(d<=l)return [x+(dx*d-dz*v)/l,z+(dz*d+dx*v)/l,Math.atan2(dz,-dx)];
    d-=l
  }
}
export const beds=[
  // chainage, setback, radius, stem height, flower radius, colour
  [14,7.2,2.04,3.09,1.36,0],[14,14.91,2.04,4.82,2.08,2],
  [45,6.71,2.2,3.127,1.612,2],[47,12.726,2.72,5.414,2.46,1],[43,19.128,2.45,3.692,1.671,3],
  [80,8.66,1.824,3.472,1.622,3],[80,15.772,1.882,2.931,1.436,0],
  [101,6.61,2.133,3.274,1.576,2],[105,12.368,2.384,4.289,2.044,0],
  [111,10.128,2.712,6.344,3.115,3],[116,14.988,2.194,3.911,1.814,2],
  [119,7.556,2.294,3.617,1.869,1],[125,12.924,2.314,5.191,2.219,0]
].map(([d,v,r,h,size,dye])=>{
  const [x,z,angle]=windPoint(d,v);return {x,z,angle,r,h,size,dye}
});
const [x,z,angle]=windPoint(111);
export const windGarden={
  name:'잠실 바람꽃 정원',angle,spot:[x,z],target:[beds[9].x,beds[9].z],radius:7,pitch:-.183,
  button:'바람꽃 사진 찍기',view:'강바람에 도는 색동 종이꽃',grove:true,span:12.69
};
export const windStart=['windgarden',windGarden.name,x,z,angle,windGarden.pitch];
