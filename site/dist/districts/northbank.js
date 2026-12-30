// © OpenStreetMap contributors, ODbL. Vertices 39–106 of packed route
// 59359 (한강북자전거길). The four off-lane kiosks are fictional.
export const northLane=[
  [12489.1,5779.8],[12529.5,5796],[12655.6,5839.1],[12726.8,5858.1],[12810.9,5877.6],
  [12852.8,5890.1],[13105.8,5979.4],[13399.6,6081.6],[13527.4,6126.8],[13616.5,6155.7],
  [13690.6,6181.6],[13702.7,6185.3],[13724.5,6189.6],[13794.9,6213.3],[13840.6,6230.6],
  [13849.5,6234.8],[14117.8,6413],[14190.2,6466.3],[14247.9,6505],[14281.4,6525.1],
  [14337.7,6554],[14395.5,6585.7],[14407,6593],[14493.2,6643.2],[14516.7,6657.7],
  [14522.3,6661.8],[14532,6671.3],[14536.5,6674.9],[14574.9,6692.7],[14613.2,6707.1],
  [14634.9,6716],[14674.3,6735.8],[14755.2,6768.6],[14798.8,6784.8],[14849.9,6802.5],
  [14894.3,6815.7],[14987.7,6845.6],[15065.8,6868.5],[15099.1,6877.6],[15199.9,6904],
  [15302,6928.7],[15478.7,6968.8],[15506.8,6975.1],[15519.6,6977.2],[15619.2,6988.2],
  [15685.5,6997.4],[15737.5,7004],[15814,7010.4],[15864,7013.6],[15915.4,7015.5],
  [16029.9,7013.7],[16058.7,7012.7],[16111.6,7009.8],[16184.7,7006.6],[16222.3,7004],
  [16298.7,6999.8],[16422.1,6995.9],[16454.9,6992.1],[16484.9,6987],[16508.9,6980.7],
  [16526.8,6974.9],[16545.8,6966.2],[16560.5,6960.7],[16595.9,6939.3],[16606.3,6931.3],
  [16616.8,6924.6],[16638,6913.2],[16655.8,6899.3]
];
export const northSegments=[];
let length=0;
for(let i=1;i<northLane.length;i++){
  const [x,z]=northLane[i-1],dx=northLane[i][0]-x,dz=northLane[i][1]-z,l=Math.hypot(dx,dz);
  northSegments.push({x,z,dx,dz,l,offset:length});
  length+=l
}
export const northLength=length;
export const northDocks=[
  ['성수 강변',39,1,'seongsubike',8],
  ['뚝섬 나루',67,-1,'ttukbike',8],
  ['자양 둔치',86,1,'jayangbike',8],
  ['잠실대교 북단',106,-1,'northbike',9]
].map(([name,vertex,side,key,district],i)=>{
  const index=vertex-39,[u,v]=northLane[index],line=northSegments[index]||northSegments.at(-1);
  const a=Math.atan2(-line.dz,line.dx)+(side<0?Math.PI:0),s=Math.sin(a),c=Math.cos(a);
  const x=u-6.1*s,z=v-6.1*c,door=[x+s*3.8,z+c*3.8];
  return {name,x,z,a,c,s,index,door,id:i+3,district,metres:northSegments[index]?.offset??length,
    start:[key,name+' 자전거',u+s*1.61,v+c*1.61,a,.01]}
});
const east=northDocks.at(-1);
export const northStop={title:east.name+' 자전거',x:east.door[0],z:east.door[1],
  aim:[east.x,east.z],range:1.1,story:'한강북자전거길을 따라 자양 둔치와 뚝섬, 성수까지 달리기'};
export const northBounds=(x,z,pad=0)=>x+pad>=12467&&x<=16680&&z+pad>=5751&&z<=7045;
export function nearNorth(x,z){
  if(!northBounds(x,z))return false;
  for(const s of northSegments){
    const u=x-s.x,v=z-s.z;
    if(Math.abs(u)>Math.abs(s.dx)+3.35||Math.abs(v)>Math.abs(s.dz)+3.35)continue;
    const t=Math.min(1,Math.max(0,(s.dx*u+s.dz*v)/(s.l*s.l)));
    if((u-s.dx*t)**2+(v-s.dz*t)**2<3.35**2)return true
  }
  return northDocks.some(d=>(d.x-x)**2+(d.z-z)**2<13**2)
}

// Pairs of carriageways cross above the lane. Derive the deck centres and
// local frame from the lane; heights, artwork and pier spacing are scenic.
export const northBridges=[
  [1637,23,'동일로','물빛 고래길',0x74edff,0x777fff],
  [2367,16,'분당수서로','노을 무지개길',0xff9363,0xff84a9]
].map(([metres,w,road,title,light,accent])=>{
  const line=northSegments.find(q=>q.offset+q.l>metres),c=line.dx/line.l,s=-line.dz/line.l;
  const x=line.x+c*(metres-line.offset),z=line.z-s*(metres-line.offset);
  const a=Math.atan2(s,c),piers=[];
  for(const u of [-w*.71,0,w*.71])for(const v of [-13.65,7.77])
    piers.push({x:x+u*c+v*s,z:z-u*s+v*c,u,v});
  return {metres,w,road,title,light,accent,x,z,c,s,a,piers}
});
export function belowDeck(x,z,pad=0){
  if(!northBounds(x,z))return false;
  return northBridges.some(b=>{
    const u=x-b.x,v=z-b.z;
    return Math.abs(u*b.c-v*b.s)<b.w+pad&&Math.abs(u*b.s+v*b.c)<24+pad
  })
}

// The weather volume extends 15 m around the camera. Check the two broad
// phases once per frame, then clip each particle in deck-local coordinates.
export function nearbyDeck(x,z){
  if(x<13935||x>14725||z<6264||z>6802)return;
  return northBridges.find(b=>Math.abs(x-b.x)<80&&Math.abs(z-b.z)<80)
}
export function beneath(b,x,z){
  const u=x-b.x,v=z-b.z;
  return Math.abs(u*b.c-v*b.s)<b.w&&Math.abs(u*b.s+v*b.c)<39
}
