import * as T from 'three';
import {makeKit} from './kit.js';
import {face,iron,cream} from './streets.js';
import {vehiclePose} from './busway.js';
import {rideWindow} from './carwindow.js';

function passengerSeat(front,destination){
  const k=makeKit(new T.Group(),{},new Map(),512,true),p=face(k,0,0);
  const navy=0x23344b,blue=0x27558b,honey=0xffb447,steel=0x8894a2;
  for(const s of [-1,1]){
    p.box(s*1.591,0,-1.061,1.167,2.457,.131,navy);
    p.box(0,s*.876,-1.061,2.031,.637,.113,s<0?blue:navy);
    p.box(0,s*.563,-.977,2.084,.046,.093,iron);
    p.box(s*1.004,0,-.959,.068,1.163,.091,iron);
    p.box(s*.973,0,-.957,.011,1.113,.025,steel);
    p.box(0,s*.544,-.954,1.934,.015,.023,steel);
    if(!front){
      p.cyl(s*.918,0,-.861,.018,1.629,honey);
      p.cyl(s*.921,0,-.844,.004,1.629,cream,.004,true);
      p.rod([s*.918,-.324,-.867],[s*.918,-.358,-.772],.019,navy)
    }
  }
  p.box(0,.607,-.942,2.089,.027,.071,0xffda95,0,0,0,true);
  p.box(0,.674,-.976,2.291,.073,.142,blue);
  if(front){
    // Dashboard, twin wipers and the little orange cat above the radio.
    p.box(0,-.648,-.826,2.27,.421,.369,navy);
    p.box(0,-.438,-.801,2.177,.038,.371,steel);
    p.box(0,-.431,-.784,2.101,.031,.278,iron);
    p.box(0,-.407,-.771,.566,.139,.102,navy);
    p.sign('01   '+destination+' 방면',0,-.402,-.711,.523,.085,'#132437','#ffe582',true);
    for(const s of [-1,1]){
      p.rod([s*.751,-.498,-1.141],[s*.214,-.373,-1.147],.011,navy);
      p.rod([s*.674,-.413,-1.146],[s*.048,-.364,-1.146],.009,navy);
      for(let j=0;j<4;j++)p.box(s*(.349+j*.062),-.411,-.686,.039,.013,.039,j%2?honey:0x87f8ce,0,0,0,true)
    }
    // Keep the dashboard cat round in portrait. Only the window stretches.
    const charm=makeKit(new T.Group()),cat=face(charm,0,0);
    cat.ball(0,.064,0,.061,.066,.052,honey);
    cat.ball(0,.119,.013,.073,.059,.058,honey);
    cat.ball(0,.059,.049,.039,.04,.008,cream);
    for(const s of [-1,1]){
      cat.cyl(s*.043,.169,.007,.025,.051,honey,.003);
      cat.ball(s*.024,.121,.066,.008,.009,.005,navy);
      cat.ball(s*.023,.124,.071,.003,.003,.002,cream,true);
      cat.ball(s*.026,.1,.065,.016,.01,.009,cream);
      cat.ball(s*.039,.047,.041,.016,.015,.016,cream);
      for(let j=0;j<2;j++)cat.rod([s*.043,.097+j*.01,.054],[s*.079,.089+j*.016,.054],.002,navy)
    }
    cat.ball(0,.109,.069,.006,.005,.005,navy);
    cat.rod([-.04,.068,0],[-.102,.117,.008],.017,honey);
    charm.finish();k.group.add(charm.group);
    charm.group.position.set(.576,-.421,-.866);
    k.tick(t=>{
      const scale=k.group.scale.x,m=Math.min(1,scale*2.03);
      charm.group.scale.set(m/scale,m,m);
      charm.group.rotation.z=.051*Math.sin(t*3.64)
    })
  }else{
    p.rod([-1.091,.447,-.791],[1.091,.447,-.791],.019,steel);
    p.rod([-1.091,.457,-.779],[1.091,.457,-.779],.005,cream,true);
    for(const s of [-1,1]){
      const x=.664*s;
      p.box(x,.391,-.784,.048,.127,.026,0x7c493b);
      p.cyl(x,.318,-.782,.025,.032,blue);
      for(let j=0;j<12;j++){
        const a=Math.PI*j/6,b=a+Math.PI/6;
        p.rod([x+.066*Math.cos(a),.255+.064*Math.sin(a),-.788],[x+.066*Math.cos(b),.255+.064*Math.sin(b),-.788],.012,honey)
      }
    }
    p.box(0,-.581,-.876,2.146,.145,.172,steel);
    p.box(0,-.529,-.761,2.081,.071,.163,navy);
    p.rod([-.918,-.359,-.775],[.918,-.359,-.775],.016,honey);
    p.sign('01  노을버스    •    '+destination,.534,-.448,-.942,.63,.092,'#174481','#fff2ce');
    p.box(-.706,-.454,-.788,.179,.154,.079,cream);
    p.sign('하차',-.705,-.456,-.743,.144,.086,'#982e36','#fff5e2',true)
  }
  k.finish();k.group.traverse(o=>{o.castShadow=o.receiveShadow=false});return k
}
export function busTrip(ctx,space,from,to){
  if(space.windowRide||from.road!==to.road||to.d<=from.d)return;
  const road=from.road,length=to.d-from.d;
  rideWindow(ctx,space,from,to,{road,length,front:true,kits:[passengerSeat(false,to.name),passengerSeat(true,to.name)],
    pose:m=>vehiclePose(road,from.d+m,2.18,5.7)})
}
