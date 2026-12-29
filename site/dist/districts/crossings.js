// Anchors are vertices from the mapped pedestrian ways. Match geometry, not
// export-order IDs, so reordering unrelated roads cannot relabel a bridge.
export const crossings=[
  {name:'서강대교',anchor:[2489.6,5314.9],color:0xff924f,spot:[2527.2,5231],view:'밤섬의 붉은 아치'},
  {name:'잠실대교',anchor:[16741.8,7008.1],color:0x72dfdb,spot:[16857.93,7198],aim:[17902.95,8597.2],pitch:-.094,view:'잠실 물빛 산책'},
  {name:'원효대교',anchor:[4474.9,6687.7],color:0xffb976,spot:[3998.84,7000],view:'여의도 쪽 노을'}
];
export function identifyCrossing(f){
  if(!f.bridge||f.type<2)return;
  return crossings.find(c=>f.p.some(([x,z])=>Math.hypot(x-c.anchor[0],z-c.anchor[1])<1))
}

// Each loop lies on the open-water side of a different deck. The axes are
// tangent and normal to its footway, in metres, and the bow follows the tangent.
export const cruises=[
  [2145.3,5975,-.468,.884],
  [16857.93,7198,.521,.854],
  [3998.84,7000,-.836,.549]
];
export function cruisePose(track,seconds){
  const [x,z,dx,dz]=track,a=seconds*.033-.28,c=Math.cos(a),s=Math.sin(a);
  const u=28+64*s,v=78-35*c;
  return {x:x+u*dx-v*dz,z:z+u*dz+v*dx,
    yaw:Math.atan2(-(64*c*dz+35*s*dx),64*c*dx-35*s*dz)}
}
