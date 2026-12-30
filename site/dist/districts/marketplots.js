import {sewingRows} from './sindang.js';
import {inletRows} from './inletshops-data.js';
import {creekRows} from './creekshops.js';
import {eastRows} from './east-data.js';
import {mapoRows} from './mapo-data.js';
// Pre-fitted creative market rows are kept apart from OSM building data.
import {ahyeonRows} from './ahyeon-data.js';
import {marketRows} from './yongsan-data.js';
import {songpaRows} from './songpa-data.js';
import {face,iron,wood,brass} from './streets.js';
const {sin,cos,floor}=Math;
let cells;
export function marketLayer(id){
  if(!/^(2-4|[3-5]-[23]|[4-7]-[4-6]|1[67]-[78]|7-2|9-2|10-2|1[12]-3|1[3-6]-[56])$/.test(id))return [];
  if(!cells){
    cells=new Map();
    const older=[...marketRows,...songpaRows,...ahyeonRows,...mapoRows];
    older.concat(eastRows,creekRows,inletRows,sewingRows).forEach(([a,b,r,w,d,metres,zone,trade],i)=>{
      const x=a/10,z=b/10,angle=r/10000,s=sin(angle),c=cos(angle);
      const xy=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
      const p=[xy(-w/20,0),xy(w/20,0),xy(w/20,-d/10),xy(-w/20,-d/10)];
      const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),[cx,cz]=xy(0,-d/20);
      const westStart=marketRows.length+songpaRows.length;
      const inletIndex=i-older.length-eastRows.length-creekRows.length;
      const sewing=inletIndex>=inletRows.length,inlet=!sewing&&inletIndex>=0;
      const creek=inletIndex<0&&i>=older.length+eastRows.length,east=!creek&&inletIndex<0&&zone!==undefined;
      const mapo=i>=westStart+ahyeonRows.length&&i<older.length,ahyeon=i>=westStart&&i<westStart+ahyeonRows.length;
      const h=sewing?(trade==='수틀' ? .36 : [5.12,6.91,4.64][i%3]):
        inlet?[8.67,4.65,7.4,11.18,7.49,4.97,9.78][inletIndex%7]:[4.13,7.39,4.19,4.46,7.64][(floor(metres/45)+i)%5];
      const unit={kind:'b',id:820000000+i*100,h,p,cx,cz,holes:[],style:i%3?2:0,name:'',
        x1:Math.min(...xs),x2:Math.max(...xs),z1:Math.min(...zs),z2:Math.max(...zs),
        booth:{x,z,angle,width:w/10,depth:d/10,index:i,metres,sewing,inlet,inletIndex,creek,ahyeon,mapo,east,zone,trade,local:i-older.length,songpa:i>=marketRows.length&&i<westStart}};
      for(let u=floor(unit.x1/1024);u<=floor(unit.x2/1024);u++)
        for(let v=floor(unit.z1/1024);v<=floor(unit.z2/1024);v++){
          const tile=u+'-'+v;
          if(!cells.has(tile))cells.set(tile,[]);
          cells.get(tile).push(unit)
        }
    })
  }
  return cells.get(id)||[]
}
// Old saves may be standing on open paving where a market now opens.
// Keep the saved walk and orientation. Only clear the occupied footprint.
export function shopExit({booth:{x,z,angle}}){
  return [x+1.39*sin(angle),z+1.39*cos(angle)]
}

export function roofTrim(k,f){
  const {x,z,width:w,depth:d,angle,index:i}=f.booth,p=face(k,x,z,angle);
  const copper=i%3?0x753b35:0x284955;
  p.box(0,f.h+.112,-d/2,w+.132,.22,d+.164,iron);
  p.box(0,3.554,.021,w+.114,.176,.351,copper);
  p.box(0,3.423,.218,w,.044,.078,0xffcc7a,0,0,0,true);
  for(const s of [-1,1]){
    p.box(s*(w/2-.09),f.h/2,0,.164,f.h,.178,copper);
    p.box(s*w*.5,3.52,-d/2,.167,.181,d,copper)
  }
  if(f.h>6){
    for(const s of [-1,1]){
      const u=s*w*.236;
      p.box(u,5.34,.091,w*.402,2.083,.171,iron);
      p.box(u,5.376,.193,w*.368,1.852,.063,(i+s)%4?0xefad72:0x455168,0,0,0,true);
      for(let j=-1;j<=1;j++)p.box(u+j*w*.083,5.39,.247,.058,1.954,.07,copper);
      p.box(u,5.818,.252,w*.388,.051,.073,copper);
      p.box(u,4.423,.325,w*.448,.107,.71,wood)
    }
    for(let j=-7;j<=7;j++)p.box(j*w*.061,4.786,.628,.036,.807,.045,iron);
    p.box(0,5.19,.624,w*.899,.071,.065,iron)
  }
  // The embroidered panels and Sindang enamel signs span the return
  // walls. Ventilate these shops through a small louvred roof box instead.
  if(f.booth.sewing||f.booth.east&&f.booth.zone===0){
    const u=(i%2?1:-1)*w*.29,v=-d*.7;
    p.box(u,f.h+.633,v,1.55,.821,1.12,iron);
    for(let j=-2;j<=2;j++)p.box(u,f.h+.633+j*.13,v+.565,1.385,.038,.036,0xd4ad8f);
    p.box(u,f.h+1.068,v,1.67,.081,1.21,copper);
    return
  }
  // Vent slats and conduit break up the end walls.
  const s=i%2?1:-1;
  p.box(s*(w/2+.044),2.49,-d*.666,.112,1.21,1.57,iron);
  for(let j=-3;j<=3;j++)p.box(s*(w/2+.115),2.49+j*.141,-d*.666,.064,.052,1.372,0xd4ad8f);
  p.box(s*(w/2+.067),1.72,-d*.31,.089,3.44,.094,brass)
}
