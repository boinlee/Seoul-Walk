import * as T from 'three';
import {paintedModel} from './waterfront.js';
import {cruises,cruisePose} from './crossings.js';

// Taper the hull at both ends and flare the prow above the waterline.
function hull(){
  const positions=[],slices=[[-11.7,2.55],[-9,3.48],[7.1,3.48],[10.4,2.62],[13.4,.04]];
  for(let i=1;i<slices.length;i++){
    for(const side of [-1,1]){
      const section=([x,r])=>[[x*.94,-.55,side*r*.74],[x,.93,side*r],[x,1.22,side*r]];
      const a=section(slices[i-1]),b=section(slices[i]);
      for(let j=0;j<2;j++)positions.push(...a[j],...a[j+1],...b[j],...a[j+1],...b[j+1],...b[j]);
      positions.push(...a[2],...b[2],a[2][0],1.22,0,...b[2],b[2][0],1.22,0,a[2][0],1.22,0)
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();
  return new T.Mesh(g,new T.MeshLambertMaterial({color:0x244656,side:T.DoubleSide}))
}
function riverboat(){
  const white=0xfff2d5,teal=0x245563,coral=0xbf4834,gold=0xffcb77;
  const boat=paintedModel(({box,tube,ring,oval})=>{
    box(-1.3,2.47,0,17.4,2.45,5.54,white);
    box(-1.3,3.79,0,18.82,.21,6.31,teal);
    box(-1.3,3.94,0,18.82,.119,6.21,white);
    box(3.2,4.84,0,6.94,1.82,4.95,white);
    box(3.2,5.847,0,7.56,.236,5.43,coral);
    box(6.684,5.066,0,.088,1.033,4.59,teal);
    for(const s of [-1,1]){
      box(-1.3,1.749,2.796*s,17.32,.25,.113,coral);
      for(let i=-4;i<=4;i++){
        const x=-1.29+i*1.819;
        box(x,2.75,2.802*s,1.654,1.201,.108,teal);
        box(x,2.71,2.871*s,1.394,.944,.064,i%4?gold:0xffeaba,true);
        box(x,2.703,2.922*s,.062,1.158,.047,teal);
        if(i%3===0)ring(x,1.925,s*2.986,.366,.101,coral,false,0,14)
      }
      for(let i=0;i<4;i++)box(.748+1.63*i,5.04,2.494*s,1.406,1.015,.097,0x355a6f);
      for(let i=-5;i<=4;i++){
        const x=i*1.91;
        box(x,1.725,3.136*s,.061,.953,.068,white);
        if(i<0)box(x,4.477,2.91*s,.061,1.031,.06,white)
      }
      for(const y of [1.84,2.187])box(-.96,y,s*3.14,17.31,.067,.069,white);
      box(-4.91,4.959,2.9*s,9.68,.071,.068,white);
      tube([7.62,2.19,3.13*s],[12.8,2.19,.24*s],.042,white);
      tube([12.8,2.19,.24*s],[12.8,1.25,.24*s],.049,white);
      for(let i=0;i<8;i++)oval(-9.17+i*1.3,5.48,s*2.52,.102,.115,.105,gold,true);
      for(const x of [-8,-4])box(x,4.351,s*1.512,1.98,.477,.68,0xd78a52)
    }
    for(const x of [-9.28,-.112])for(const z of [-2.48,2.48])box(x,4.8,z,.093,1.9,.09,teal);
    box(-4.688,5.717,0,9.557,.221,5.47,white);
    box(-4.688,5.88,0,9.614,.161,5.535,coral);
    tube([3.76,5.75,0],[3.76,8.64,0],.089,teal);
    box(3.756,7.482,0,.137,.11,2.968,white);
    oval(3.76,8.69,0,.17,.183,.171,0xff694a,true);
    tube([5.45,5.901,0],[5.45,6.549,0],.443,white);
    box(-11.614,.531,0,.304,1.448,5.08,teal)
  });
  boat.add(hull());boat.name='한강 저녁 유람선';
  return boat
}
export function eveningCruise(kit,water,pos){
  let boat,route,born;
  const wake=water.material.uniforms.ferry.value;
  kit.tick(t=>{
    const near=cruises.find(([x,z])=>Math.hypot(x-pos.x,z-pos.z)<275);
    if(!near){
      if(boat)boat.visible=false;
      wake.set(-1000,-1000,1,0);route=null;return
    }
    if(!boat){boat=riverboat();kit.group.add(boat)}
    if(near!==route){route=near;born=t}
    const {x,z,yaw}=cruisePose(route,t-born);
    boat.visible=true;boat.position.set(x,-.081+.057*Math.sin(t*1.36),z);
    boat.rotation.set(.013*Math.sin(t*1.22),yaw,.007*Math.sin(t*.86),'YXZ');
    wake.set(x,z,Math.cos(yaw),-Math.sin(yaw))
  })
}
