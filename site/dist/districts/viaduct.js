import {tideLights} from './tidelights.js';
// Stream the elevated route in independent 112 m bays. The real track axes
// determine both train and camera paths. Heights, materials and timing are art.
import * as T from 'three';
import {person} from '../people.js';
import {makeKit} from './kit.js';
import {face,iron,ink,cream,brass} from './streets.js';
import {carriage} from './namyeong.js';
import {service,centre,coach,onRail,projectRail,piers,railLength,stops} from './line2.js';
const {hypot,abs,atan2,min,max,floor,PI}=Math;
const length=112,teal=0x17685e,green=0x16a567,steel=0x5b6575,concrete=0xae9e95,lit=0xffdfa0;
function pier(k,{x,z,d,yaw}){
  const p=face(k,x,z,yaw);
  tideLights(k,p,d,yaw);
  p.cyl(0,2.643,0,.878,5.286,concrete);
  p.cyl(0,.559,0,1.163,1.118,steel,1.081);
  p.cyl(0,1.134,0,1.09,.176,brass);
  p.cyl(0,4.815,0,.883,1.162,concrete,1.38);
  p.box(0,5.45,0,8.129,.7,1.721,concrete);
  p.box(0,5.82,0,8.308,.138,1.886,teal);
  for(const s of [-1,1]){
    p.rod([s*.62,3.827,0],[s*3.544,5.46,0],.577,concrete);
    p.box(2.8*s,5.058,0,2.053,.094,.164,lit,0,0,0,true);
    p.box(.89*s,2.587,0,.097,2.593,.525,teal);
    p.box(.952*s,2.627,0,.036,2.369,.114,0x9bffce,0,0,0,true);
    if(d%3!==1)p.glow(3.25*s,4.92,0,2.661,lit)
  }
  k.pool(x,z,yaw,11,6.1,lit)
}
function span(k,d,end){
  const [x,z]=centre(d),[a,b]=centre(end);
  const r=atan2(a-x,b-z),p=face(k,(x+a)/2,(z+b)/2,r);
  const l=hypot(a-x,b-z);
  const station=stops.find(s=>abs((d+end)/2-s.d[0])<103);
  p.box(0,6.486,0,8.462,1.116,l+.14,0x807d83);
  for(const s of [-1,1]){
    p.box(3.881*s,6.263,0,.42,1.116,l+.185,steel);
    p.box(4.179*s,6.481,0,.197,.869,l+.071,teal);
    p.box(4.289*s,6.209,0,.03,.098,l+.061,0xffcf78,0,0,0,true);
    if(!station){
      p.box(4.063*s,7.157,0,.246,.379,l+.149,concrete);
      for(const y of [7.854,8.134])p.box(s*4.066,y,0,.071,.058,l+.078,steel);
      for(const j of [-1,0,1])p.box(s*4.066,7.743,j*l/3,.067,.826,.087,steel)
    }
  }
  for(let lane=0;lane<2;lane++){
    const [ax,az]=onRail(projectRail(x,z,lane).metres,lane);
    const [bx,bz]=onRail(projectRail(a,b,lane).metres,lane);
    const q=face(k,(ax+bx)/2,(az+bz)/2,atan2(bx-ax,bz-az)),len=hypot(bx-ax,bz-az);
    q.box(0,7.083,0,2.928,.112,len+.058,0x433b47);
    for(let j=0;j<9;j++)q.box(0,7.148,((j+.5)/9-.5)*len,2.51,.131,.256,0x766465);
    for(const s of [-1,1])q.box(s*.726,7.277,0,.139,.181,len+.091,0xada69d);
    q.box(0,12.035,0,.038,.033,len+.098,ink)
  }
  if(station)return;
  if(d%32===0){
    for(const s of [-1,1]){
      p.box(s*4.021,10.1,0,.146,5.907,.181,iron);
      p.rod([s*4.021,11.593,0],[s*2.416,12.793,0],.077,iron);
      p.box(s*1.84,12.478,0,.152,.587,.195,cream)
    }
    p.box(0,12.822,0,8.672,.175,.158,iron)
  }
}
// An open train shed above each mapped station footprint. Platform screens
// have clear upper panes so the street stays visible from the train window.
function platforms(k,s){
  const {yaw}=coach(s.d[0],0,99),p=face(k,s.x,s.z,yaw);
  const w=s.i===0||s.i===1?11.23:7.61;
  p.box(0,13.316,0,2*w+.82,.387,206,steel);
  for(const side of [-1,1]){
    p.box(side*(w+3.648)/2,7.325,0,w-3.648,1.74,205,concrete);
    p.box(side*3.822,8.201,0,.351,.05,204,0xffbc41,0,0,0,true);
    p.box(side*4.773,8.205,0,.427,.029,204,0xc9a349);
    for(let j=0;j<5;j++)p.box(side*(4.62+j*.072),8.225,0,.022,.027,204,0xf7d06a);
    for(let j=-25;j<=25;j++)p.box(side*(w+3.65)/2,8.199,j*3.972,w-3.66,.021,.052,0x736a66);
    // People on the opposite platform. Each kit owns only its copy of
    // the shared walker material. Skip pose work away from the station.
    const traveller=person((s.i*2+(side<0?1:5))%12);
    let cloth;
    traveller.traverse(o=>{
      if(!o.isMesh)return;
      if(!cloth){cloth=o.material.clone();cloth.onBeforeCompile=o.material.onBeforeCompile}
      o.material=cloth
    });
    traveller.position.set(...p.point(side*5.61,8.225,side*1.349));
    traveller.rotation.y=yaw-side*1.38;traveller.scale.setScalar(1.12);k.group.add(traveller);
    k.tick(t=>{if(traveller.visible)traveller.userData.animate(t,0)});
    p.box(side*w,8.431,0,.205,1.775,205,steel);
    p.box(side*w,12.483,0,.206,1.574,205,steel);
    p.box(side*(w+.144),7.987,0,.189,1.044,205,green);
    p.box(side*(w+.261),7.442,0,.122,.091,205,lit,0,0,0,true);
    p.box(side*(w+.15),12.442,0,.135,1.194,205,0xc8c1b6);
    p.box(side*(w-.607),12.95,0,.227,.152,204,lit,0,0,0,true);
    for(let j=-12;j<=12;j++){
      const v=j*8.18;
      p.box(side*4.034,10.587,v+3.56,.161,4.97,.174,steel);
      p.box(side*4.055,9.1,v+3.56,.193,.365,.177,green,0,0,0,true);
      p.box(side*w,10.5,v,.289,4.99,.465,0xc6c1b4);
      p.box(side*(w-.243),10.993,v,.102,.077,8.195,iron);
      p.box(side*(w-.667),12.337,v,.279,.089,7.422,lit,0,0,0,true);
      if(j%3===0){
        const [x,,z]=p.point(side*(w-.39),0,v);
        const board=face(k,x,z,yaw-side*PI/2);
        board.box(0,10.028,0,5.321,1.446,.16,ink);
        board.sign('②  '+s.name,0,10.048,.092,5.21,1.317,'#0a714e','#fffbdc',true);
        board.sign(s.no+'   '+s.name,0,10.048,-.618,5.21,1.317,'#0a714e','#fffbdc',true,PI);
        board.sign(['TTUKSEOM','SEONGSU','KONKUK UNIV.','GUUI'][s.i],0,9.116,.12,3.41,.425,'#f4ecce','#253c49');
        board.glow(2.274,10.748,.115,1.82,lit)
      }else{
        for(const q of [-1,1])p.box(side*w,10.45,v+q*2.66,.156,3.833,.119,steel);
        p.box(side*(w-1.428),8.676,v,.667,.132,3.735,teal);
        for(let n=-2;n<=2;n++){
          const hue=n===2?0xe6ab71:0x458c8e;
          p.box(side*(w-1.428),8.768,v+.709*n,.671,.087,.692,hue);
          p.box(side*(w-1.12),9.034,v+.709*n,.113,.611,.692,hue)
        }
        for(const q of [-1,1])p.box(side*(w-1.428),8.446,v+q*1.316,.478,.523,.144,iron)
      }
    }
    for(const j of [-1,1]){
      const v=side*10.76;
      p.box(5.778*j,10.537,v,.23,4.779,.259,steel);
      p.box(5.778*j,10.33,v,.29,.419,.356,green)
    }
    p.box(0,12.658,side*102.71,w*2+.536,1.271,.186,teal);
    p.sign('②   '+s.name,0,12.64,side*102.819,6.716,1.111,'#145b4c','#fff9e4',true,side>0?0:PI)
  }
}
function block(scene,start){
  const k=makeKit(new T.Group(),{},new Map(),320,true);
  const end=min(start+length,railLength);
  for(let d=start;d<end;d+=8)span(k,d,min(d+8,end));
  for(const q of piers)if(q.d>=start&&q.d<end)pier(k,q);
  for(const s of stops)if(s.d[0]>=start&&s.d[0]<end)platforms(k,s);
  k.finish();scene.add(k.group);return k
}
function trains(scene){
  const model=carriage(0x136157,0x21ba7c),cars=[];
  model.traverse(o=>{if(o.isMesh)o.castShadow=false});
  for(let j=0;j<12;j++){
    const car=model.clone();cars.push(car);scene.add(car)
  }
  return {update(t,d,passenger){
    for(let lane=0;lane<2;lane++){
      const dir=lane?-1:1;
      // Repeat a local service every 460 m. Choose the nearest copy of a
      // train by its midpoint so an entire consist clears the camera.
      const mid=service(t,lane,d);
      for(let j=0;j<6;j++){
        const car=cars[lane*6+j],m=mid+dir*(2.5-j)*18.07;
        car.visible=lane!==passenger&&m>10&&m<railLength-12&&abs(m-d)<165;
        if(!car.visible)continue;
        const q=coach(m,lane);
        car.position.set(q.x,7.369,q.z);car.rotation.y=q.yaw
      }
    }
  },dispose(){
    for(const car of cars)car.removeFromParent();
    model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
  }}
}
export function viaduct(scene){
  const active=new Map();
  let vehicles,distance=0;
  function clear(){
    for(const k of active.values())k.dispose();
    active.clear();vehicles?.dispose();vehicles=null
  }
  function stream(x,z){
    const nearby=x>12550&&x<16930&&z>4380&&z<6180?projectRail(x,z):null;
    if(!nearby||nearby.distance>224){
      if(!vehicles)return false;
      clear();return true
    }
    distance=nearby.metres;
    if(!vehicles)vehicles=trains(scene);
    let dirty=false;
    const low=max(0,floor((distance-255)/length)),high=min(floor(railLength/length),floor((distance+255)/length));
    for(const [i,k] of active)if(i<low||i>high){k.dispose();active.delete(i);dirty=true}
    for(let i=low;i<=high;i++)if(!active.has(i)){
      active.set(i,block(scene,i*length));dirty=true
    }
    return dirty
  }
  return {stream,dispose:clear,update(t,night,lane){
    vehicles?.update(t,distance,lane);
    for(const k of active.values())k.update(t,night)
  },get cells(){return active.size}}
}
