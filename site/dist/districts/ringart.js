import * as T from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {diary} from '../journey.js';
import {face,ink,cream,wood,brass,strand} from './streets.js';
import {paintedModel} from './waterfront.js';
import {ringFair,friends,ringRadius,tube,post,arc,caught,won,scores} from './ringfair.js';

const red=0xb62f49,teal=0x116572,navy=0x283356,gold=0xffbc3b,honey=0xffed99;
const tones=[gold,0xff7364,honey,0x47e5d2];
let pack;
function animals(){
  return pack??=new GLTFLoader().loadAsync(new URL('../assets/fair.glb',import.meta.url).href).then(({scene})=>{
    const paper=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    scene.traverse(q=>{if(q.isMesh)q.material=paper});
    return scene
  }).catch(()=>{pack=null;return null})
}

function star(q,x,y,z,r,col){
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,v=r*(i%2?.48:1);
    shape[i?'lineTo':'moveTo'](v*Math.sin(a),v*Math.cos(a))
  }
  q.add(new T.ExtrudeGeometry(shape,{depth:.053,bevelSegments:1,bevelThickness:.022,bevelSize:.021}),col,x,y,z,true)
}
function fairRoof(k,p){
  p.box(0,.093,0,9.21,.186,4.12,wood);
  p.box(0,.234,0,9.08,.114,4,teal);
  p.box(0,2.05,-1.77,8.87,3.76,.19,navy);
  for(let i=-10;i<=10;i++){
    const u=i*.421;
    p.box(u,1.98,-1.651,.372,3.69,.088,i%2?0x334267:0x493853);
    p.box(u,.575,1.65,.41,.671,.163,i%2?teal:0x218385);
    p.ball(u,3.707,1.747,.223,.227,.127,i%2?cream:red);
    for(const d of [-1,1])p.box(u,4.201,d*.947,.426,.106,2.073,i%2?cream:red,0,d*.317);
    p.ball(u,.34,1.76,.052,.052,.052,honey,true)
  }
  for(const d of [-1,1]){
    for(const v of [1.55,-1.54]){
      p.cyl(4.29*d,2.02,v,.143,3.8,red);
      for(const y of [.46,.79,3.59])p.cyl(4.29*d,y,v,.184,.124,brass)
    }
    for(const y of [.5,.783,3.69])p.box(4.285*d,y,0,.176,.113,3.46,teal);
    p.sign('별고리 마당',d*4.437,3,0,3.24,.853,'#962442','#ffeba6',true,d*Math.PI/2);
    p.box(3.872*d,2.17,1.05,.51,2.61,.24,0x7f2d45);
    p.sign('별\n고\n리',3.872*d,2.17,1.194,.455,2.52,'#a52234','#fff5cd',true);
    for(let i=0;i<6;i++)p.ball(d*4.29,1.09+i*.43,1.725,.088,.088,.088,honey,true);
    p.cyl(d*4.25,4.609,0,.052,1.448,brass);
    p.ball(d*4.25,5.36,0,.167,.167,.168,gold,true);
    p.glow(d*4.25,5.35,0,1.956,gold);
    strand(k,p.point(d*4.25,5.35,0),p.point(0,6.57,0),.456,9,tones,.093)
  }
  p.box(0,3.824,1.733,8.92,.211,.251,brass);
  p.box(0,4.184,1.802,5.834,1.068,.279,teal);
  p.sign('행당 별고리 마당',0,4.186,1.956,5.689,.967,'#173955','#ffdfa5',true);
  for(const d of [-1,1])for(let j=-1;j<=1;j++){
    p.ball(d*(3.642+j*.412),3.921,1.911,.096,.096,.096,honey,true);
    if(!j)p.glow(d*3.642,3.926,2.012,1.73,gold)
  }
  p.box(0,.873,.214,8.54,.218,3.443,0x934133);
  p.box(0,.98,.19,8.46,.079,3.367,0xe4a36b);
  p.box(0,.801,1.956,8.58,.069,.065,gold,0,0,0,true);
  for(const [i,[name,u,color]] of friends.entries()){
    p.cyl(u,1.335,1.17,post,.661,teal);
    p.ball(u,1.681,1.17,.101,.101,.101,honey,true);
    p.cyl(u,1.081,-.542,.683,.116,brass);
    p.sign(name,u,.561,1.791,1.32,.438,['#853838','#99345d','#224761'][i],'#fff2cb',true);
    p.glow(u,1.842,-.437,3.872,color)
  }
}

export function fairBooth(k){
  const {target:[x,z],angle}=ringFair,p=face(k,x,z,angle);
  k.feature=ringFair.key;
  fairRoof(k,p);
  k.shadow(x,.017,z,10.72,7.73);
  const [a,,b]=p.point(0,0,2.6);k.pool(a,b,angle,11,8.63,0xff934d);
  const attach=object=>{object.position.set(x,0,z);object.rotation.y=angle;k.group.add(object);return object};
  const puppets=attach(new T.Group()),heads=[];
  puppets.userData.sharedTemplate=true;
  animals().then(scene=>{
    if(!puppets.parent)return;
    if(!scene)puppets.userData.sharedTemplate=false;
    for(const [j,name] of ['Duck','Kitten','Penguin','Duck'].entries()){
      const i=j%3,head=scene?.getObjectByName(name)?.clone()||
        new T.Mesh(new T.SphereGeometry(.78,16,10),new T.MeshBasicMaterial({color:friends[i][2]}));
      head.position.set(j===3?0:friends[i][1],j===3?5.476:1.98,j===3?.303:-.556);
      head.scale.setScalar(j===3?1.43:.921);puppets.add(head);heads.push(head)
    }
  });
  const rig=attach(new T.Group());
  rig.add(paintedModel(q=>{
    q.ring(0,5.68,-.05,1.42,.055,honey,true);
    for(let j=0;j<7;j++){
      const a=(j-3)*.44;
      star(q,Math.sin(a)*1.528,5.68+Math.cos(a)*1.528,.043,j===3?.253:.146,gold)
    }
    for(const d of [-1,1]){
      q.ring(d*3.612,4.778,.684,.531,.059,honey,true);
      star(q,d*3.612,4.778,.742,.395,gold)
    }
    for(const [,u,c] of friends){
      q.ring(u,2.103,-1.43,1.012,.04,c,true);
      for(const d of [-1,1])star(q,u+.77*d,2.929,-1.398,.116,honey)
    }
  }));
  const rewards=friends.map(([,u,c])=>{
    const set=paintedModel(q=>{
      q.ring(u,1.075,1.17,ringRadius,tube,gold,true,Math.PI/2);
      q.ring(u,2.071,-.756,1.028,.052,honey,true);
      star(q,u,2.981,.006,.23,gold);
      for(const d of [-1,1])star(q,u+d*.799,2.712,.014,.105,c)
    });
    rig.add(set);return set
  });
  const marker=paintedModel(q=>{
    star(q,0,0,0,.265,red);star(q,0,0,.067,.203,0xffeb69);
    q.tube([0,-.36,0],[0,-.52,0],.102,honey,true,.003,4)
  });
  const ring=paintedModel(q=>{
    q.ring(0,0,0,ringRadius,tube,0xffbd29,true,Math.PI/2);
    for(let i=0;i<6;i++)q.oval(ringRadius*Math.cos(i*Math.PI/3),0,ringRadius*Math.sin(i*Math.PI/3),.067,.067,.067,cream,true)
  });
  const burst=paintedModel(q=>{
    for(let i=0;i<19;i++){
      const a=i*2.4,r=.68+.147*(i%5);
      star(q,Math.sin(a)*r,Math.cos(a)*r,Math.sin(3*a)*.215,i%3?.052:.105,tones[i%4])
    }
  });
  const medal=paintedModel(q=>{
    for(const side of [-1,1])q.box(side*.097,-.232,-.047,.161,.356,.049,red,true,0,side*.265);
    q.ring(0,0,0,.21,.041,gold,true);
    q.tube([0,0,-.029],[0,0,.023],.2,0xd97022,true,.2,24);
    star(q,0,0,.041,.146,honey)
  });
  medal.position.set(2.53,4.188,2.053);
  rig.add(marker,ring,burst,medal);
  k.tick(t=>{
    const show=k.showtime,flight=show?.shot,age=t-(show?.flash??-3),pop=age>=0&&age<.86;
    medal.visible=scores(diary)===7;medal.rotation.z=Math.sin(2*t)*.155;
    marker.visible=!!show&&!flight&&!show.pose;
    if(marker.visible){
      marker.position.set(show.u,3.046+.034*Math.sin(t*5),1.77);
      marker.scale.setScalar(caught(show.u)<0?.89:1.23)
    }
    ring.visible=!!flight;
    if(flight){
      const [u,y,v,q]=arc(flight,t);ring.position.set(u,y,v);
      ring.rotation.set(.21*(1-q),q*9.67,Math.sin(6*q)*.17*(1-q))
    }
    burst.visible=pop;
    if(pop){
      burst.position.set(friends[show.win][1],2.17,1.275);
      burst.scale.setScalar(.02+Math.sin(Math.PI*age/.86)*1.29);burst.rotation.z=age
    }
    rewards.forEach((m,i)=>m.visible=won(diary,i));
    heads.forEach((m,i)=>{
      const roof=i===3;
      m.position.y=roof?5.529+.063*Math.sin(2*t):1.98+(pop&&show.win===i?.298*Math.sin(Math.PI*age/.86):0);
      m.rotation.z=.085*Math.sin(t*1.87+i*2);m.rotation.y=(roof?.62:.095)*Math.sin(t*1.03+i)
    })
  })
}
