// A single folding umbrella travels between the walker's outfits. Dimensions
// below are metres from the grip, the body rig itself is in centimetres.
import * as T from 'three';
import {makeKit} from './districts/kit.js';

function clearDome(){
  const g=new T.Group(),k=makeKit(g),xyz=[],uv=[],rgb=[];
  g.name='빗방울 우산';
  g.scale.setScalar(100);
  const ivory=0xffefd0,brass=0xe7a153,berry=0xac3d51;
  // A slight forward rake keeps the frame clear of the beret at full stride.
  const point=(i,u,q)=>{
    const a=(i+u)*Math.PI/5,r=q*.987,flute=Math.sin(u*Math.PI);
    return [-.232+r*Math.cos(a),1.51-.403*q*q-.066*q**4*(1-flute),-.096+r*Math.sin(a)]
  };
  for(let i=0;i<10;i++){
    const c=new T.Color([0x94deee,0xffc5ac,0xffdbac,0xb1caff,0xfab9cb][i%5]);
    for(let j=0;j<6;j++)for(let l=0;l<7;l++){
      for(const [a,b] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){
        const u=(j+a)/6,q=(l+b)/7;
        xyz.push(...point(i,u,q));uv.push(u,q);rgb.push(c.r,c.g,c.b)
      }
      if(!j)k.rod(point(i,0,l/7),point(i,0,(l+1)/7),.0074,0xf3c285,true);
      if(l===6)k.rod(point(i,j/6,1),point(i,(j+1)/6,1),.013,ivory,true)
    }
    k.ball(...point(i,0,1),.026,.025,.026,brass,true);
    k.rod([0,1.115,0],point(i,0,.49),.006,brass)
  }
  const geo=new T.BufferGeometry();
  for(const [n,a,w] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])
    geo.setAttribute(n,new T.Float32BufferAttribute(a,w));
  const material=new T.ShaderMaterial({
    uniforms:{clock:{value:0},dye:{value:new T.Color()},strength:{value:0}},side:T.DoubleSide,forceSinglePass:true,
    depthWrite:false,transparent:true,vertexColors:true,
    vertexShader:`
      varying vec2 p;
      varying vec3 fabric;
      void main(){
        p=uv;fabric=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      varying vec3 fabric;
      uniform float clock;
      uniform vec3 dye;
      uniform float strength;
      void main(){
        float hem=smoothstep(.925,.954,p.y);
        float glint=smoothstep(.963,.993,cos(20.*p.x+3.4*p.y))*smoothstep(.32,.71,p.y);
        // Raindrops gather near the crown and slide along the ribs.
        vec2 run=vec2(p.x*5.,p.y*7.-clock*1.84);
        float seed=fract(sin(dot(floor(run),vec2(31.4,7.61)))*439.);
        vec2 d=fract(run)-vec2(.22+.56*seed,.5);
        float bead=(1.-smoothstep(.055,.145,length(d)))*step(.4,seed)*smoothstep(.34,.58,p.y);
        float glimmer=glint*.27+bead*.75;
        vec3 tint=mix(mix(fabric,dye,strength),vec3(1.,.88,.68),hem*.75+glimmer);
        gl_FragColor=vec4(tint,.29+.1*p.y+.25*hem+.47*glimmer+.32*strength);
        #include <colorspace_fragment>
      }`
  });
  const cover=new T.Mesh(geo,material);g.add(cover);
  k.rod([0,0,0],[0,1.115,0],.017,0xf6c27b,true);
  k.rod([0,1.115,0],[-.232,1.51,-.096],.017,brass);
  k.cyl(-.232,1.543,-.096,.043,.129,berry,.023);
  k.ball(-.232,1.63,-.096,.046,.05,.046,brass,true);
  k.cyl(0,0,0,.029,.235,berry);
  k.cyl(0,.114,0,.033,.035,brass);
  const bend=a=>[.075*(1-Math.cos(a)),-.109-.075*Math.sin(a),0];
  for(let i=0;i<8;i++)k.rod(bend(i*Math.PI/8),bend((i+1)*Math.PI/8),.027,berry);
  k.ball(.15,-.111,0,.03,.035,.03,brass);
  k.finish();g.traverse(m=>{m.castShadow=false});
  return {g,material}
}

const tints=[0xffffff,0xff6f94,0x43dcca,0xff9835];
let umbrella;
export function carryUmbrella(hero,show,t,shade){
  if(!show){
    if(umbrella)umbrella.g.visible=false;
    return
  }
  const {g,material}=umbrella??=clearDome();
  g.visible=true;material.uniforms.clock.value=t;
  const tint=tints[shade]||tints[0];
  material.uniforms.dye.value.setHex(tint);
  material.uniforms.strength.value=tint===tints[0]?0:.856;
  hero.userData.grip(g)
}

// Alternating fabric panels follow a curved rib with a scalloped valance.
export function neighborUmbrella(tint){
  const {sin,cos,PI}=Math;
  const group=new T.Group(),k=makeKit(group),xyz=[],rgb=[];
  const pt=(i,u,q)=>{
    const a=(i+u)*PI/5,r=.831*q;
    return [r*cos(a),2.119-.349*q*q-.084*sin(PI*u)*q**5,r*sin(a)]
  };
  for(let i=0;i<10;i++){
    const color=new T.Color(tint).lerp(new T.Color(0xffedd1),i%2?.349:0);
    for(let j=0;j<4;j++)for(let n=0;n<4;n++){
      const a=pt(i,j/4,n/4),b=pt(i,(j+1)/4,n/4),c=pt(i,j/4,(n+1)/4),d=pt(i,(j+1)/4,(n+1)/4);
      for(const v of [a,b,c,b,d,c]){xyz.push(...v);rgb.push(color.r,color.g,color.b)}
      if(n===3)k.rod(c,d,.008,0xffe2ad)
    }
    k.ball(...pt(i,0,1),.022,.033,.022,0xffe1b1)
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  group.add(new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})));
  k.cyl(0,1.344,0,.016,1.633,0x643d38);
  k.cyl(0,2.155,0,.034,.086,0xffc773,.017);
  k.cyl(0,.595,0,.026,.157,0xb56631);
  k.rod([0,.522,0],[.07,.491,0],.022,0xb56631);
  k.rod([.07,.491,0],[.106,.56,0],.021,0xb56631);
  k.finish();
  // The grip stays in the waving neighbour's other hand. Pivot the dome
  // away from the approaching walker even while the body is still turning.
  const grip=new T.Vector3(0,.595,0),hand=new T.Vector3(.209,0,.358);
  group.rotation.z=-.13;
  hand.add(grip.clone().applyQuaternion(group.quaternion));
  group.userData.pass=(dx,dz,d,yaw)=>{
    const t=T.MathUtils.smoothstep(d,.72,2.85);
    const lean=.405*(1-t)/Math.max(d,.5);
    const u=Math.cos(yaw)*dx-Math.sin(yaw)*dz,v=Math.sin(yaw)*dx+Math.cos(yaw)*dz;
    group.rotation.set(lean*v,0,-.13*t-lean*u);
    group.position.copy(grip).applyQuaternion(group.quaternion).negate().add(hand)
  };
  group.position.set(.209,0,.358);
  return group
}
