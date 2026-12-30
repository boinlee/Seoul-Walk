// The two photographable scenes stream separately. Local +z faces the
// pedestrian deck, and the origins are anchored on the water, not the deck.
import * as T from 'three';
import {paintedModel,rng,TAU} from './waterfront.js';
import {riverScenes,deckAngle,sails,sailIndex} from './jamsilway.js';
import {makeKit} from './kit.js';
import {diary} from '../journey.js';
const {sin,cos,PI}=Math,ivory=0xffedbd,gold=0xffce69,ink=0x361f30;

function otter(i){
  const brown=[0x9b5640,0xb56c48,0x824333][i],tan=0xffd694;
  return paintedModel(p=>{
    const round=(x,y,z,w,h,d,color)=>p.add(new T.SphereGeometry(1,24,15).scale(w,h,d),color,x,y,z);
    round(0,.17,0,.392,.632,.329,brown);
    round(0,.231,.122,.329,.544,.231,tan);
    round(0,.938,.023,.499,.42,.432,brown);
    for(const s of [-1,1]){
      round(.398*s,1.173,.005,.131,.139,.103,brown);
      p.oval(.407*s,1.165,.08,.076,.088,.053,0xd69477);
      round(.137*s,.837,.335,.233,.189,.142,tan);
      round(.202*s,1.025,.415,.048,.068,.04,ink);
      p.oval(.202*s-.012,1.046,.451,.014,.017,.013,0xfff5de,true);
      p.oval(.336*s,.921,.341,.067,.034,.029,0xff9585);
      for(let j=-1;j<=1;j++)p.tube([.21*s,.833+.025*j,.459],[.534*s,.859+.098*j,.395],.006,0xffefd1,true,.002);
      p.tube([0,.819,.489],[s*.063,.789,.493],.011,ink);
      p.tube([s*.063,.789,.493],[s*.104,.821,.487],.011,ink);
      p.tube([.318*s,.478,.094],[.152*s,.37,.366],.097,brown,false,.086,11);
      p.oval(.145*s,.372,.361,.095,.085,.081,0x743a2a)
    }
    round(0,.905,.473,.082,.056,.042,ink);
    p.oval(-.022,.926,.51,.023,.009,.007,ivory,true);
    if(i===0){
      for(let j=0;j<5;j++){
        const a=j*TAU/5;
        p.oval(.079*sin(a),.42+.079*cos(a),.446,.065,.064,.042,0xff87a0,true)
      }
      p.oval(0,.42,.49,.046,.046,.034,gold,true)
    }else if(i===1){
      p.oval(-.123,1.36,.013,.132,.035,.057,0x5ca452);
      p.tube([-.052,1.364,.018],[.045,1.474,.033],.011,0x339770);
      p.oval(.121,1.459,0,.123,.051,.089,0xb5da59)
    }
  })
}
function family(k){
  const rand=rng(603),actors=[];
  for(let i=0;i<3;i++){
    const animal=otter(i),x=[-1.193,.071,1.212][i],z=[-.186,.317,-.14][i];
    animal.scale.setScalar([1.13,.728,.935][i]);
    k.group.add(animal);actors.push({animal,x,z});
    const ripples=paintedModel(p=>{
      for(let j=0;j<2;j++)p.ring(0,0,0,.477+j*.206,.012,0xffedcf,true,PI/2,40)
    });
    k.group.add(ripples);actors[i].ripples=ripples
  }
  const garden=paintedModel(p=>{
    for(let i=0;i<27;i++){
      const x=rand(-4.9,4.9),z=rand(-3.6,2.32);
      if(Math.abs(x)<2.22&&z> -1.32)continue;
      p.oval(x,-.057,z,.247,.034,.211,i%2?0x348476:0x55965a);
      if(i%3)continue;
      for(let j=0;j<6;j++){
        const a=j*TAU/6;
        p.oval(x+.083*sin(a),.058,z+.083*cos(a),.064,.112,.064,i%2?0xffcfcf:0xf89a9e,true)
      }
      p.oval(x,.133,z,.069,.066,.077,gold,true)
    }
  });
  k.group.add(garden);
  k.tick(t=>actors.forEach(({animal,x,z,ripples},i)=>{
    const a=t*1.437+i*2.312;
    animal.position.set(x+.076*sin(a),-.103+.051*sin(a*1.441),z+.082*cos(a));
    animal.rotation.set(.069*cos(a),.227*sin(a*.521)-x*.24,.075*sin(a*1.126),'YXZ');
    ripples.position.copy(animal.position);ripples.position.y=-.064;
    ripples.scale.setScalar(.947+.124*cos(a*1.5))
  }))
}
function fold(p,a,b,c,color){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...c,...b,...a],3));g.computeVertexNormals();
  p.add(g,color,0,0,0,true)
}
function paperBoat(index){
  const [,color,trim]=sails[index];
  return paintedModel(p=>{
    for(const side of [-1,1]){
      for(const s of [-1,1]){
        const prow=[s*2.267,1.252,0],chine=[s*1.168,.011,.467*side];
        fold(p,prow,chine,[0,.062,.601*side],s===side?trim:color);
        fold(p,prow,[0,.062,.601*side],[0,.777,.608*side],s===side?color:trim);
        fold(p,[0,2.371,0],prow,[0,.776,.604*side],s===side?ivory:0xffdfab);
        p.tube([0,.783,.616*side],prow,.021,ivory,true);
        p.tube(prow,chine,.019,ivory,true)
      }
      // Narrow folded tab and the light in the centre of the paper sail.
      p.tube([0,.765,side*.613],[0,2.379,0],.021,trim,true);
      p.oval(.002,.493,.631*side,.191,.19,.048,ivory,true)
    }
    p.tube([0,1.48,0],[0,2.966,0],.028,0x703f40);
    fold(p,[0,2.961,0],[.846,2.727,0],[0,2.496,0],color);
    p.oval(0,2.975,0,.079,.079,.08,gold,true);
    p.ring(0,-.021,0,1.62,.013,ivory,true,PI/2,42)
  })
}
function fleet(k,uniforms){
  const boats=sails.map((_,i)=>paperBoat(i)),rand=rng(223);
  const base=new T.Group();base.add(...boats);k.group.add(base);
  const floats=paintedModel(p=>{
    for(let i=0;i<48;i++){
      const u=rand(-12,12),v=rand(-11,5);
      if(Math.abs(u)<2.84&&v> -2.2)continue;
      const c=sails[i%3][2];
      p.oval(u,.024,v,.272,.086,.237,0x6e3636);
      p.tube([u,.101,v],[u,.462,v],.134,c,true,.189);
      p.ring(u,.459,v,.182,.017,ivory,true,0.5*PI,9);
      if(i%3===1)k.glow(u,.36,v,.966,c)
    }
  });
  k.group.add(floats);
  const flotilla=[];
  for(let i=0;i<12;i++){
    const small=boats[i%3].clone(),x=(i%2?1:-1)*(3.92+Math.floor(i/2)*2.93);
    small.scale.setScalar(.51+.1*sin(i));k.group.add(small);flotilla.push({small,x})
  }
  let previous=-1;
  k.tick(t=>{
    const selected=sailIndex(diary.paperBoat);
    if(selected!==previous){
      previous=selected;
      boats.forEach((b,i)=>b.visible=i===selected);
      uniforms.showLight.value.setHex(sails[selected][1]);uniforms.showAccent.value.setHex(sails[selected][2])
    }
    base.position.set(.413*sin(t*.396),.024+.076*cos(t*1.263),.323*cos(t*.74));
    base.rotation.set(.03*sin(t),.259*sin(t*.531),.057*sin(1.446*t),'YXZ');
    flotilla.forEach(({small,x},i)=>{
      small.position.set(x+.551*sin(.57*t+i),.046*cos(t*1.273+i),-2.48-2.156*(i%3)+.561*sin(.34*t+i));
      small.rotation.set(0,.607*cos(.513*t+i),.072*sin(1.789*t+i))
    })
  })
}
export function riverPortraits(scene,water){
  let kit,current;
  const u=water.material.uniforms;
  function dispose(){
    if(!kit)return;
    if(current.flotilla){u.showCenter.value.set(-500,-500);u.showStrength.value=1}
    kit.dispose();kit=current=null
  }
  function update(pos,t,night){
    if(!kit&&(pos.x<16636||pos.x>17180||pos.z<6950||pos.z>7610))return;
    const dist=v=>Math.hypot(pos.x-v.spot[0],pos.z-v.spot[1]);
    if(kit&&dist(current)>127)dispose();
    if(!kit){
      current=riverScenes.find(v=>dist(v)<103);
      if(!current)return;
      kit=makeKit(new T.Group());const [x,z]=current.target;
      kit.group.position.set(x,0,z);kit.group.rotation.y=deckAngle+PI;
      if(current.otters)family(kit);
      else{u.showStrength.value=.31;u.showCenter.value.set(x,z);fleet(kit,u)}
      kit.finish();scene.add(kit.group)
    }
    kit.update(t,night)
  }
  return {dispose,update}
}
