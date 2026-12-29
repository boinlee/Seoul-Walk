// The moon fountain is a game installation on the open water of the west
// basin. Its base and all jets stay off the walking surface and the island.
import * as T from 'three';
import {paintedModel,rng,TAU} from './waterfront.js';
import {face,iron,cream,brass} from './streets.js';
import {diary} from '../journey.js';

const {cos,sin,PI}=Math;
export const fountainTints=[
  ['벚꽃 분홍',0xff659c,0xffdc92],['여름 비취',0x42efca,0x92dcff],
  ['가을 노을',0xff944a,0xff6c9a],['겨울 은하',0x8c9bff,0xf9bcff]
];
export const fountainCenter=[17826,8900];
export function tintOf(season){
  const i=diary.fountain;
  return Number.isInteger(i)&&fountainTints[i]?i:season
}

// Every point is a water droplet. Follow its launch velocity over a complete
// parabola, including the return to the lake and a little spray at the crest.
// A single draw call animates the full row without uploading per-frame arrays.
function choreography(){
  const geom=new T.BufferGeometry(),points=[],jets=[],rand=rng(674810);
  for(let j=-16;j<=16;j++){
    const x=j*1.267;
    const high=Math.abs(j)>5&&Math.abs(j)<14;
    const count=high?212:126;
    for(let i=0;i<count;i++){
      points.push(x+rand(-.105,.105),rand(0,1),rand(-.123,.123));
      jets.push(high?1:.49,j,rand(-1,1),rand(-1,1))
    }
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geom.setAttribute('jet',new T.Float32BufferAttribute(jets,4));
  const material=new T.ShaderMaterial({
    uniforms:{clock:{value:0},first:{value:new T.Color()},second:{value:new T.Color()},night:{value:0}},
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 jet;
      uniform float clock,night;
      uniform vec3 first,second;
      varying vec3 color;
      varying float alpha;
      void main(){
        float id=jet.y;
        float t=fract(position.y+clock*.307);
        float past=clock-t/.307;
        float wave=.5+.5*sin(abs(id)*.62-past*1.33);
        float strength=smoothstep(.0,.72,wave);
        float speed=(.59+.39*strength)*jet.x;
        float height=(6.2+14.*speed)*speed;
        float spread=.13+.34*t;
        vec3 p=vec3(position.x,.28,position.z);
        p.y+=4.*t*(1.-t)*height*(1.+.059*jet.z);
        p.x+=t*(sin(id*.57+past*.45)*3.53+sign(id)*1.3)+jet.w*spread;
        p.z+=t*(1.88*cos(id*.68)+1.86*jet.z);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((124.+103.*t)/max(-eye.z,.1),1.,12.);
        color=mix(first,second,.5+.5*cos(abs(id)*.49-past*1.06));
        color=mix(color,vec3(.91,.967,1.),.016+.197*t);
        alpha=(.67+.22*night)*(1.-.37*t);
      }`,
    fragmentShader:`
      varying vec3 color;
      varying float alpha;
      void main(){
        float r=distance(gl_PointCoord,vec2(.5));
        gl_FragColor=vec4(color,alpha*(1.-smoothstep(.08,.5,r)));
        #include <colorspace_fragment>
      }`
  });
  const jetsObject=new T.Points(geom,material);
  jetsObject.frustumCulled=false;
  return jetsObject
}

function moon(){
  return paintedModel(({box,ring,oval,tube})=>{
    // Sweep a tapered crescent around a pair of concentric brass hoops.
    for(const r of [7.33,7.62])ring(0,7.899,0,r,.069,0xffd77e,true,0,96);
    for(let j=0;j<43;j++){
      const point=i=>[-5.58*cos((i/43-.5)*4.41),7.99+5.58*sin((i/43-.5)*4.41),.26];
      tube(point(j),point(j+1),.094+1.437*sin(PI*j/43),0xffdf94,true,.094+1.437*sin(PI*(j+1)/43),10)
    }
    for(let i=0;i<32;i++){
      const a=i*TAU/32;
      oval(7.477*cos(a),7.899+7.477*sin(a),.113,.13,.13,.13,cream,true)
    }
    for(const [x,y,r] of [[1.45,8.121,1.391],[4.113,10.731,.679],[-.76,10.237,.47],[4,5.39,.512]]){
      for(let i=0;i<4;i++){
        const a=i*PI/2;
        tube([x,y,.31],[x+cos(a)*r,y+sin(a)*r*1.37,.31],.29*r,cream,true,.012)
      }
    }
    for(const s of [-1,1])box(s*3.11,.942,0,.284,1.723,.274,brass);
    box(0,.18,0,16.744,.4,1.648,iron)
  })
}

export function lakesideShow(k,water,climate){
  const [x,z]=fountainCenter,angle=2.554;
  const p=face(k,x,z,angle),group=new T.Group();
  group.position.set(x,0,z);group.rotation.y=angle;
  const star=moon(),jets=choreography();
  group.add(star,jets);k.group.add(group);
  for(let i=-16;i<=16;i++){
    const u=i*1.267;
    p.cyl(u,.094,0,.394,.361,iron);
    p.ball(u,.32,0,.243,.162,.248,i%2?0xffbb7b:0xff93a1,true);
    if(i%2===0)p.glow(u,.67,0,3.36,0xffac71)
  }
  for(const [u,y] of [[1.45,8.121],[4.113,10.731],[-.76,10.237],[4,5.39],[-4.55,5],[-5.42,8.45]])p.glow(u,y,.54,4.81,0xffc57b);
  const u=jets.material.uniforms,f=water.material.uniforms;
  k.tick((t,night)=>{
    const [,a,b]=fountainTints[tintOf(climate.season)];
    u.clock.value=t;u.night.value=night;u.first.value.setHex(a);u.second.value.setHex(b);
    f.showLight.value.copy(u.first.value);f.showAccent.value.copy(u.second.value);
    f.showCenter.value.set(x,z);
    star.position.y=.107*sin(t*.83);
  })
}
