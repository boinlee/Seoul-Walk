// A game interpretation of the open floating concert dome on the Yeouido bank.
// The hemisphere and all light effects live in one disposable near-field kit.
import * as T from 'three';
import {makeKit} from './kit.js';
import {floatingStage} from './mapo-data.js';
import {face,iron,brass,cream} from './streets.js';
import {rng,TAU} from './waterfront.js';
import {diary} from '../journey.js';

const [x,z]=floatingStage,angle=-.5064;
export const skies=[
  ['금빛 버들',0xffbf54,0xff694d,0xffefaa],
  ['벚꽃 하늘',0xff72bf,0xb596ff,0xffd8e6],
  ['푸른 별비',0x67fafd,0x648fff,0xb4ffcd]
];
export const selection=()=>Number.isInteger(diary.mulbit)&&skies[diary.mulbit]?diary.mulbit:0;
function roof(group){
  // Leave a fan-shaped opening towards the spectators. Separate longitudinal
  // ribs and luminous horizontal joints read as a shell from either bank.
  const positions=[],colors=[],idx=[],uv=[];
  for(let j=0;j<=30;j++){
    const elevation=j*Math.PI/60;
    for(let i=0;i<=72;i++){
      const cut=1.42*(1-Math.min(1,j/25)**3);
      const a=cut+(TAU-2*cut)*i/72,r=Math.cos(elevation);
      positions.push(14.74*r*Math.sin(a),.89+11.65*Math.sin(elevation),10.75*r*Math.cos(a));
      const tone=new T.Color([0x6ba3ae,0x7da8bb,0x8299b2,0xa0bccc][Math.floor(j/3)%4]);
      colors.push(tone.r,tone.g,tone.b);uv.push(i/72,j/30);
      if(i*j){
        const n=j*73+i;idx.push(n-74,n-73,n,n-74,n,n-1)
      }
    }
  }
  const g=new T.BufferGeometry();g.setIndex(idx);
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:29,
    specular:0x8fbed7,emissive:0x384d72,emissiveIntensity:.52});
  group.add(new T.Mesh(g,m))
}

// Each spark has a direction, birth time and trail lag. Integrate drag and
// gravity in the vertex shader so even a full finale uses only one draw call.
function sparks(){
  const positions=[],velocity=[],data=[],random=rng(90407);
  const cues=[[0,0,35,1.1],[.86,-25,27,.81],[1.39,26,29,.8],[2.6,6,41,1.26],
    [3.77,-17,33,1],[4.14,20,28,.84],[5.23,-3,29,.69],[6.17,-31,37,1.09],
    [6.5,31,39,1.03],[7.26,0,43,1.32],[8.08,-14,26,.69],[8.27,13,24,.69]];
  for(const [j,[birth,u,h,scale]] of cues.entries()){
    const depth=random(-43,-24);
    const n=Math.round(127*scale);
    for(let i=0;i<n;i++){
      // Golden-angle spiral covers the sphere without polar clustering.
      const phi=i*2.39996,dy=1-2*(i+.5)/n,r=Math.sqrt(1-dy*dy);
      const speed=scale*random(17.4,21.7)*(i%4===0?.56:1);
      const seed=random(0,1);
      for(let k=0;k<11;k++){
        positions.push(u,h,depth);
        velocity.push(r*Math.cos(phi)*speed,dy*speed,r*Math.sin(phi)*speed,phi);
        data.push(birth,k/10,seed,j)
      }
    }
    for(let i=0;i<32;i++){
      positions.push(u,h,depth);velocity.push(0,0,0,0);data.push(birth,-1-i/32,0,j)
    }
  }
  const g=new T.BufferGeometry();
  for(const [name,values,n]of [['position',positions,3],['velocity',velocity,4],['spark',data,4]]){
    g.setAttribute(name,new T.Float32BufferAttribute(values,n))
  }
  const m=new T.ShaderMaterial({
    uniforms:{t:{value:0},a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()},style:{value:0}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec4 velocity,spark;
      uniform float t,style;
      uniform vec3 a,b,c;
      varying vec3 color;
      varying float alpha;
      void main(){
        float lag=spark.y;
        float age=mod(t-spark.x+1.3,9.6)-1.3;
        vec3 p=position;
        float size=1.;
        float f=spark.z;
        if(lag<0.){
          float v=age+(lag+1.)*.45;
          float rise=clamp(v+1.,0.,1.);
          p.y*=rise*(1.38-.38*rise);
          p.x+=sin(rise*3.14159)*sign(position.x)*3.;
          color=c;
          alpha=(v<0.&&v> -1.?1.:0.)*(lag+2.);
          size=2.4;
        }else{
          float delay=lag*(style<.5?.48:.285);
          float dt=max(0.,age-delay);
          vec3 v=velocity.xyz;
          if(style>.5&&style<1.5&&mod(spark.w,3.)<.5){
            float q=velocity.w;
            v=vec3(16.*pow(abs(sin(q)),3.)*sign(sin(q)),13.*cos(q)-5.*cos(q*2.)-2.*cos(q*3.)-cos(q*4.),v.z*.17);
            v*=.83+f*.26;
          }
          if(style>1.5&&mod(spark.w,2.)<.5){
            v.xy*=.79+.34*cos(5.*atan(v.y,v.x));v.z*=.31;
          }
          p+=v*(1.-exp(-1.12*dt))/.92;
          p.y-=(style<.5?3.6:2.6)*dt*dt;
          p.x+=dt*dt*.95;
          float pulse=.78+.22*sin(dt*27.+f*127.);
          color=mix(f>.66?b:a,c,f<.21?.87:.07);
          color=mix(vec3(1.),color,smoothstep(0.,.23,dt));
          alpha=step(delay,age)*(1.-smoothstep(.56+f*.27,1.49+f*.86,dt))*pulse*pow(1.-lag,.97);
          size=(lag<.02?3.72:2.61)+.94*f;
        }
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(size*125./max(1.,-eye.z),1.6,9.);
        if(alpha<.012)gl_Position=vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:`
      varying vec3 color;
      varying float alpha;
      void main(){
        float r=distance(gl_PointCoord,vec2(.5));
        gl_FragColor=vec4(color,alpha*(1.-smoothstep(.025,.50,r)));
        #include <colorspace_fragment>
      }`
  });
  const points=new T.Points(g,m);points.frustumCulled=false;
  return points
}
function build(water){
  const k=makeKit(new T.Group(),{},new Map(),512,true),p=face(k,0,0);
  k.group.position.set(x,0,z);k.group.rotation.y=angle;
  const rim=new T.MeshBasicMaterial(),neon=new T.MeshBasicMaterial();
  const show=sparks();k.group.add(show);roof(k.group);
  // Pontoon with rounded ends, stepped apron and bulbs on the waterline.
  for(const [y,h,w,d,color] of [[.21,.68,31.4,21.6,iron],[.56,.13,31.6,21.8,0xffbd66],[.748,.314,31.5,21.7,0x776171]]){
    p.box(0,y,0,w,h,d,color,0,0,0,y===.56)
  }
  for(let i=-15;i<=15;i++)p.ball(i,.735,10.857,.067,.068,.069,cream,true);
  for(let i=0;i<3;i++)p.box(0,1.29-i*.128,7.74+i*.68,19+i*1.04,.53,.86,0xb68d73);
  for(const s of [-1,1]){
    p.box(s*11.7,1.13,7.4,3.32,.51,3.53,iron);
    for(let j=0;j<4;j++){
      p.box(s*11.7,1.971+j*.83,7.53,1.31,.814,1.19,0x2a273b);
      for(const a of [-1,1])p.rod([s*11.7+a*.313,1.954+j*.83,8.129],[s*11.7+a*.313,1.954+j*.83,8.17],.236,0x15192c)
    }
    for(let j=0;j<7;j++){
      p.cyl(s*(9+j*.871),.85,10,.176,.32,brass);
      p.glow(s*(9+j*.871),1.14,10,1.34,0xff9956)
    }
  }
  // Three nested lit aluminium arches, with the truss visible from below.
  for(let j=0;j<53;j++){
    const point=(i,d)=>[Math.cos(Math.PI*i/53)*(14.72-.61*d),.924+Math.sin(Math.PI*i/53)*(11.54-.683*d),2.27+d*.76];
    for(let d=0;d<3;d++){
      p.rod(point(j,d),point(j+1,d),.32,0x31415c);
      const edge=i=>{const [a,h,v]=point(i,d);return [a,h,v+.285]};
      p.rod(edge(j),edge(j+1),d===1?.079:.123,0xffffff,d===1?neon:rim);
      if(d<2)p.rod(point(j,d),point(j+1,d+1),.081,0xa6a6bd)
    }
    if(j%2===0){
      const [u,y,v]=point(j,2);
      p.ball(u,y-.33,v,.137,.153,.142,cream,true);p.glow(u,y-.33,v+.128,1.98,0xff9558)
    }
  }
  p.box(0,4.762,1.76,17.83,7.84,.71,0x242339);
  p.sign('여의도  물빛무대',0,6.329,2.156,12.054,2.235,'#232543','#fff2bf',true);
  p.sign('Y E O U I D O',0,4.653,2.149,5.25,.737,'#232543','#97e3ff',true);
  for(let i=-30;i<=30;i++){
    const y=1.15+.566*Math.sin(i*.603)+.253*Math.sin(i*.277);
    p.box(i*.283,1.51+y/2,2.17,.214,y,.12,0xffffff,0,0,0,i%3?rim:neon)
  }
  for(let i=-6;i<=6;i++){
    p.box(i*1.24,1.197,6.76,1.04,.412,.883,iron);
    p.rod([i*1.24,1.418,6.76],[i*1.24,1.654,6.9],.162,cream,true);
    p.glow(i*1.24,1.69,6.94,1.83,0xffdd87)
  }
  const u=show.material.uniforms,f=water.material.uniforms;
  k.tick((t,night)=>{
    const i=selection(),[,a,b,c]=skies[i];
    show.visible=night>.25||t-k.start<38;
    u.t.value=t-(k.start??0)+.55;u.style.value=i;
    u.a.value.setHex(a);u.b.value.setHex(b);u.c.value.setHex(c);
    rim.color.copy(u.a.value).lerp(u.c.value,.32+.27*Math.cos(t*1.43));
    neon.color.copy(u.b.value);
    f.showCenter.value.set(x,z);f.showLight.value.copy(rim.color);f.showAccent.value.copy(neon.color)
  });
  k.finish();return k
}
export function floatingConcert(scene,water){
  let k;
  return {
    play(t){if(k)k.start=t},
    update(pos,t,night){
      const d=Math.hypot(pos.x-x,pos.z-z);
      if(!k&&d<185){k=build(water);scene.add(k.group)}
      else if(k&&d>214){
        k.dispose();k=null;water.material.uniforms.showCenter.value.set(-500,-500)
      }
      k?.update(t,night)
    },
    dispose(){k?.dispose()}
  }
}
