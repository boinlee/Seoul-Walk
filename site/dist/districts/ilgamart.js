// A fictional student lantern show anchored in the mapped water, with the
// same numbered paths as the player's hand-drawn constellations.
import * as T from 'three';
import {diary} from '../journey.js';
import {paintedModel,rng,TAU} from './waterfront.js';
import {makeKit} from './kit.js';
import {charts,closedChart,skyViews,starSeal} from './ilgam.js';

const gold=0xffce5b,cream=0xfff1ba,rose=0xff8095,coral=0xe44a56,ink=0x412540,mint=0x54edd2;
function star(p,x,y,z,r,c=cream){
  for(let i=0;i<4;i++){
    const a=i*TAU/4;
    p.tube([x,y,z],[x+Math.cos(a)*r,y+Math.sin(a)*r*1.27,z],r*.31,c,true,.002)
  }
}
function face(p,x,y,z,scale){
  for(const side of [-1,1]){
    const u=x+side*.47*scale;
    p.oval(u,y,z,.102*scale,.149*scale,.087*scale,ink,true);
    p.oval(u-.02*scale,y+.056*scale,z+.079*scale,.034*scale,.034*scale,.031*scale,0xffffff,true);
    p.oval(x+side*.768*scale,y-.239*scale,z-.127*scale,.208*scale,.119*scale,.066*scale,rose,true);
    p.tube([x,y-.19*scale,z+.077*scale],[x+side*.117*scale,y-.25*scale,z+.067*scale],.023*scale,ink,true)
  }
}
function boat(p){
  const white=0xfff3df;
  // Paper folded into two interlocking triangular sails.
  for(const side of [-1,1]){
    p.add(new T.SphereGeometry(1,22,16).scale(.407,1.315,.383).rotateZ(-side*.27),white,.79*side,4.356,0,true);
    p.add(new T.SphereGeometry(1,18,12).scale(.216,.963,.206).rotateZ(-side*.27),0xffa5a8,.818*side,4.437,.225,true);
    p.oval(side*1.05,1.574,1.045,.426,.47,.366,white,true)
  }
  p.add(new T.SphereGeometry(1,28,18).scale(1.53,1.237,1.166),white,0,2.805,0,true);
  face(p,0,2.874,1.067,1.12);
  p.oval(0,2.719,1.174,.091,.058,.069,coral,true);
  p.oval(0,1.691,0,1.183,.357,1.004,coral);
  p.oval(0,1.27,0,1.294,.871,.884,white);
  p.box(.618,1.419,.933,.523,1.12,.167,coral,true,0,.32);
  star(p,.68,1.314,1.052,.18);
  for(const side of [-1,1]){
    const a=[side*2.47,.161,1.089],b=[side*4.373,1.835,1.089],c=[0,.161,1.089];
    const g=new T.BufferGeometry();
    const pos=[...a,...b,...c,...c,...b,...a];
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
    p.add(g,side<0?0xff7a73:0xffb35a,0,0,0,true);
    p.tube(b,c,.053,cream,true);
    p.tube(a,b,.047,gold,true)
  }
  p.box(0,.164,.115,4.92,.277,1.946,0x286183);
  p.box(0,.601,1.071,2.13,.83,.02,0x297495);
  p.tube([-.94,1.031,1.08],[.94,1.031,1.08],.045,gold,true);
  star(p,0,.637,1.155,.263);
  // A crescent made of tapered, contiguous lit segments.
  let prev,r=0;
  for(let i=0;i<=36;i++){
    const a=.88+4.59*i/36,v=[-2.355+1.55*Math.cos(a),4.064+1.55*Math.sin(a),-.49],w=.339*Math.sin(i*Math.PI/36);
    if(prev)p.tube(prev,v,r,gold,true,w,12);
    r=w;prev=v
  }
}
function kite(p,x,y,z,r,tilt,colors){
  const xy=(a,b,d=0)=>[x+r*(a*Math.cos(tilt)-b*Math.sin(tilt)),y+r*(b*Math.cos(tilt)+a*Math.sin(tilt)),z+d*r];
  const corners=[xy(0,1),xy(1.06,0),xy(0,-1.21),xy(-1.06,0)],mid=xy(0,0,.19);
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4],g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...mid,...mid,...b,...a],3));g.computeVertexNormals();
    p.add(g,colors[i],0,0,0,true);
    p.tube(a,b,r*.024,cream,true);p.tube(mid,a,r*.022,cream,true)
  }
  p.oval(...mid,.268*r,.268*r,.047*r,ink,true);star(p,x,y,z+.245*r,r*.18);
  let a=corners[2];
  for(let i=1;i<=34;i++){
    const b=[a[0]+r*.109*Math.cos(i*.231+tilt*3),a[1]-.053*r,z+r*.123*Math.sin(i*.3)];
    p.tube(a,b,r*.016,cream,true);a=b;
    if(i%6===3)for(const s of [-1,1])p.tube(b,[b[0]+s*r*.136,b[1]+s*.041*r,b[2]],.018*r,colors[i%4],true,r*.087,4)
  }
}
function kites(p){
  kite(p,0,4.89,0,1.86,-.22,[coral,gold,0x1a87ab,mint]);
  kite(p,-3.38,3.72,.4,1.13,.25,[gold,rose,coral,0x558cff]);
  kite(p,3.27,4.02,-.39,1.26,-.49,[0x39accc,0x8875ef,gold,rose])
}
function whale(p){
  const blue=0x449aed,light=0x73deff;
  p.add(new T.SphereGeometry(1,34,22).scale(3.31,1.93,1.797),blue,-.845,2.907,0,true);
  p.add(new T.SphereGeometry(1,32,16).scale(2.889,1.155,1.707),0xc8fbff,-1.018,2.282,.066,true);
  p.tube([1,2.894,0],[3.631,3.454,0],1.45,blue,true,.48,22);
  p.tube([3.43,3.43,0],[4.032,4.22,0],.533,blue,true,.31,16);
  for(const s of [-1,1]){
    p.add(new T.SphereGeometry(1,20,10).scale(1.018,.394,.336).rotateZ(.617*s),blue,4.005+s*.641,4.43,0,true);
    p.oval(-2.384+s*.606,3.094,1.722+s*.197,.121,.169,.115,ink,true);
    p.oval(-2.41+s*.606,3.16,1.839+s*.197,.045,.053,.038,0xffffff,true);
    p.oval(-2.398+s*.881,2.827,1.671+s*.307,.231,.126,.106,rose,true);
    p.tube([-2.4,2.844,1.751],[-2.4+s*.159,2.932,1.751+s*.064],.028,ink,true)
  }
  p.add(new T.SphereGeometry(1,19,11).scale(1.14,.412,.394).rotateZ(-.599),0x2d7ed5,-.098,2.175,1.663,true);
  for(let j=0;j<6;j++)star(p,-.76+j*.521,3.274+.39*Math.sin(j*1.7),1.799-j*.137,.151+.071*(j%2));
  for(let j=-2;j<=2;j++){
    let prev=[-1.532,4.714,0];
    for(let i=1;i<=9;i++){
      const u=i/9,v=[-1.532+u*j*.829,4.714+(3.65-.61*Math.abs(j))*u-1.631*u*u,.14];
      p.tube(prev,v,.086-i*.006,light,true);prev=v
    }
    star(p,...prev,.178)
  }
}
function install(view){
  const k=makeKit(new T.Group()),root=k.group;
  const {spot:[a,b],target:[x,z],key,tint}=view;
  root.position.set(x,0,z);root.rotation.y=Math.atan2(a-x,b-z);
  const scale=key==='starwhale'?1.55:1;
  root.scale.setScalar(scale);
  const figure=paintedModel(({moonboat:boat,kites,starwhale:whale})[key]);
  // Bake a soft blue underside and an amber rim into the paper shades.
  // They stay luminous at night without flattening the curved surfaces.
  for(const mesh of figure.children){
    if(!mesh.material.isMeshBasicMaterial)continue;
    const {color,normal}=mesh.geometry.attributes;
    for(let i=0;i<color.count;i++){
      const up=normal.getY(i),edge=1-Math.abs(normal.getZ(i));
      const light=.91+up*.142-edge*.132;
      color.setXYZ(i,color.getX(i)*(light+.052),color.getY(i)*light,color.getZ(i)*(.988-.078*up))
    }
  }
  const rand=rng(Math.round(x));
  const shore=paintedModel(p=>{
    for(let j=0;j<29;j++){
      const u=rand(-10.4,10.4),v=rand(-5.5,5.8),c=[gold,tint,rose,mint][j%4];
      if(Math.abs(u)<4.8&&v<1.53)continue;
      p.oval(u,.091,v,.434,.086,.33,0x992d47);
      p.tube([u,.098,v],[u,.58,v],.151,c,true,.21,8);
      p.ring(u,.591,v,.197,.022,cream,true,Math.PI/2,10);
      k.glow(u,.49,v,.96,c)
    }
    for(let j=0;j<36;j++){
      const u=(j%2?1:-1)*rand(3.8,8.86),v=rand(-3,1),y=rand(1.91,8.4);
      star(p,u,y,v,rand(.045,.18),j%3?cream:tint)
    }
  });
  const stars=new T.Group();
  const constellation=paintedModel(p=>{
    const path=charts[key].map(([u,v])=>[(u-50)*.085,10.42-.039*v,-.91]);
    path.forEach((pt,i)=>{
      star(p,...pt,.204);stars.add(k.glow(...pt,1.31,gold));
      if(i||closedChart(key))p.tube(path.at(i-1),pt,.028,cream,true)
    })
  });
  // All chart lights are hidden together until the puzzle has been solved.
  constellation.add(stars);
  root.add(figure,shore,constellation);k.finish();
  k.tick(t=>{
    constellation.visible=diary.collection.includes(starSeal(view));
    figure.position.y=.24+.16*Math.sin(t*1.12);
    figure.rotation.z=.042*Math.sin(t*1.424);
    figure.rotation.y=.109*Math.sin(t*.84);
    shore.position.y=.042*Math.sin(t*1.91);
    constellation.position.y=.138*Math.cos(t*1.075);
    stars.children.forEach((light,i)=>light.scale.setScalar(1.35+.54*Math.cos(2.39*t+i*1.47)))
  });
  return k
}
export function lanternShow(scene,water){
  let current,show;
  const uniforms=water.material.uniforms;
  function dispose(){
    if(!show)return;
    show.dispose();show=current=null;
    uniforms.showCenter.value.set(-500,-500)
  }
  function update(pos,t,night){
    // Only one stage needs to own the reflection at a time. Hysteresis
    // avoids repeated allocations when strolling near a streaming boundary.
    const distance=v=>Math.hypot(pos.x-v.target[0],pos.z-v.target[1]);
    if(current&&distance(current)>112)dispose();
    if(!current&&pos.x>15340&&pos.x<15753&&pos.z>5288&&pos.z<5710){
      current=skyViews.find(v=>distance(v)<96);
      if(current){
        show=install(current);scene.add(show.group);
        uniforms.showCenter.value.set(...current.target);
        uniforms.showLight.value.setHex(current.tint);uniforms.showAccent.value.setHex(gold)
      }
    }
    show?.update(t,night)
  }
  return {update,dispose}
}
