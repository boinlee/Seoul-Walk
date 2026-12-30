import * as T from 'three';
import {makeKit} from './kit.js';
import {paints} from './cyclepath.js';

export function bike(){
  const g=new T.Group(),k=makeKit(g),enamel=new T.MeshLambertMaterial();
  const iron=0x423646,silver=0xd4ded9,leather=0x843f31;
  const wheels=[],tyre=new T.TorusGeometry(.332,.035,8,40),rim=new T.TorusGeometry(.302,.014,6,40);
  const rubber=new T.MeshLambertMaterial({color:iron}),ivory=new T.MeshLambertMaterial({color:0xffecc8});
  for(const z of [-.575,.575]){
    const wheel=new T.Group(),w=makeKit(wheel);
    wheel.position.set(0,.367,z);g.add(wheel);wheels.push(wheel);
    for(const [geo,material] of [[tyre,rubber],[rim,ivory]]){
      const hoop=new T.Mesh(geo,material);hoop.rotation.y=Math.PI/2;hoop.castShadow=true;wheel.add(hoop)
    }
    for(let i=0;i<16;i++){
      const t=i*Math.PI/8,y=Math.cos(t),v=Math.sin(t);
      w.rod([i%2?.04:-.04,0,0],[0,y*.305,v*.305],.006,silver);
      if(i%8===0)w.ball(0,y*.255,v*.255,.022,.024,.066,0xffae38,true);
      if(i>4&&i<12)continue;
      k.rod([0,.367+y*.395,z+v*.395],[0,.367+Math.cos(t+.398)*.395,z+Math.sin(t+.398)*.395],.036,0xffffff,enamel)
    }
    w.rod([-.078,0,0],[.078,0,0],.036,silver);w.finish()
  }
  const a=[0,.367,-.575],b=[0,.799,-.15],d=[0,.619,-.047],f=[0,.847,.415],h=[0,.539,.151];
  for(const [u,v] of [[a,b],[b,d],[d,a],[d,h],[h,f],[f,[0,.367,.575]],[f,[0,1.155,.298]]])k.rod(u,v,.034,0xffffff,enamel);
  for(const s of [-1,1]){
    k.rod([s*.075,.367,-.575],[s*.103,.812,-.69],.012,silver);
    k.rod([s*.106,.809,-.807],[s*.106,.809,-.388],.018,silver);
    k.rod([0,1.15,.297],[s*.23,1.156,.17],.022,silver);
    k.rod([s*.178,1.156,.18],[s*.299,1.156,.156],.032,leather)
  }
  for(let i=0;i<6;i++)k.box(0,.818,-.79+i*.074,.205,.021,.052,0xa85b37);
  k.ball(0,.794,-.865,.078,.048,.045,0xff493c,true);k.glow(0,.79,-.906,.405,0xff4a31);
  k.rod(b,[0,.901,-.155],.026,silver);
  k.ball(0,.87,-.152,.136,.05,.164,leather);
  k.box(0,.817,.586,.369,.028,.3,0x995331);
  for(let i=0;i<5;i++){
    for(const s of [-1,1]){
      k.box((i-2)*.08,.923,.586+s*.14,.027,.216,.025,0xba6b36);
      k.box(.172*s,.923,.586+(i-2)*.065,.022,.216,.027,0xba6b36);
      k.box(0,.835+.044*i,.586+s*.144,.363,.021,.024,0xeeaf60);
      k.box(s*.173,.835+.044*i,.586,.021,.021,.282,0xe9984b)
    }
  }
  for(let i=0;i<12;i++){
    const x=Math.cos(i*2.4)*.147,z=.591+Math.sin(i*2.4)*.11;
    k.ball(x,1.035,z,.056,.112,.052,0x498652);
    k.ball(x,1.09+.054*Math.sin(i*4),z,.057,.047,.057,[0xffeb9b,0xff8362,0xfff5dd][i%3])
  }
  k.ball(0,.782,.656,.066,.063,.074,0xffefb1,true);k.glow(0,.783,.736,.65);
  const crank=new T.Group(),c=makeKit(crank);
  crank.position.set(0,.619,-.047);g.add(crank);
  for(const s of [-1,1]){
    c.rod([s*.083,0,0],[s*.10,s*.083,0],.018,silver);
    c.box(s*.114,s*.083,0,.101,.029,.058,iron)
  }
  c.finish();k.finish();g.visible=false;
  g.userData.tint=i=>enamel.color.setHex((paints[i]||paints[0])[1]);
  g.userData.roll=distance=>{
    for(const wheel of wheels)wheel.rotation.x+=distance/.367;
    return crank.rotation.x+=distance*.79
  };
  return g
}
