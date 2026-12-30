import * as T from 'three';
import {paintedModel} from './waterfront.js';
import {ribbons,cableHeight,pendant} from './tideline.js';
import {cream,iron,brass} from './streets.js';

const colours=[[0xff9061,0xffde75],[0x61decf,0xb2ffe9],[0xfa718d,0xffbd93],[0x778eda,0xa1f0ff]];
function lantern(p,x,y,size,j,direction){
  const [c,highlight]=colours[j%4];
  const dx=u=>x+direction*size*u;
  const draw=(u,v,w,h,d,hue,tilt=0,depth=0)=>{
    const g=new T.SphereGeometry(1,12,8).scale(w*size,h*size,d*size).rotateZ(tilt*direction);
    p.add(g,hue,dx(u),y+v*size,depth*size,true)
  };
  for(const s of [-1,1])draw(.84,s*.178,.363,.133,.103,highlight,s*.696);
  draw(0,0,.776,.421,.324,c);
  draw(-.046,.027,.104,.409,.329,highlight,-.21);
  draw(.227,.024,.073,.393,.316,cream,-.21);
  draw(.07,.365,.219,.121,.081,highlight,-.286);
  for(const s of [-1,1]){
    draw(-.413,.064,.106,.108,.046,cream,0,.268*s);
    draw(-.435,.061,.053,.061,.041,0x253249,0,.308*s);
    draw(.067,-.119,.236,.104,.047,highlight,-.393,.289*s)
  }
}
export function tideLights(k,p,d,yaw){
  const index=ribbons.findIndex(q=>q[0]===d);
  if(index<0)return;
  const w=ribbons[index][4],at=t=>-4.278-(w-4.278)*t;
  p.box(-4.291,6.59,0,.143,.367,.391,iron);
  p.box(-w,7.786,0,.347,.409,.267,iron);
  let prev=[at(0),cableHeight(0),0];
  for(let j=1;j<=20;j++){
    const t=j/20,next=[at(t),cableHeight(t),0];p.rod(prev,next,.021,iron);prev=next;
    if(j%4!==2){
      p.ball(next[0],next[1]-.079,0,.051,.081,.051,j%2?cream:brass,true);
      if(j%4===0)p.glow(next[0],next[1]-.099,0,1.212,0xffcb73)
    }
  }
  // One batched school per span. Swing about the cable between two fixed
  // anchors without touching the track, road deck or the walking camera.
  const school=paintedModel(q=>{
    for(let i=0;i<5;i++){
      const {t,y,scale}=pendant(i,index),u=at(t);
      q.tube([u,cableHeight(t),0],[u,y,0],.015,iron,true);
      lantern(q,u,y,scale,i+index,index%2?1:-1)
    }
  });
  const [x,,z]=p.point(0,0,0),axis=new T.Group();
  axis.position.set(x,6.86,z);axis.rotation.set(0,yaw,0,'YXZ');
  school.position.y=-6.86;axis.add(school);k.group.add(axis);
  k.tick(t=>{axis.rotation.x=.048*Math.sin(t*1.623+index)});
  p.glow(at(.5),5.68,0,2.78,0xffbc78)
}
