// The ground floor follows the OSM outline. The roof profile and illuminated
// panel pattern are drawn for this game, not a survey of the building.
import * as T from 'three';
import {segments} from './geography.js';

const {sin,cos,hypot,PI}=Math;
function surface(glass){
  const wall=document.createElement('canvas'),lamp=document.createElement('canvas');
  wall.width=wall.height=lamp.width=lamp.height=512;
  const c=wall.getContext('2d'),g=lamp.getContext('2d');
  c.fillStyle=glass?'#293446':'#65647a';c.fillRect(0,0,512,512);
  if(glass){
    const gradient=c.createLinearGradient(0,0,0,512);
    for(const [t,col] of [[0,'#25324c'],[.41,'#59758f'],[.76,'#e7aea1'],[1,'#8c7277']])gradient.addColorStop(t,col);
    for(let i=0;i<8;i++){
      const x=i*64;
      c.fillStyle=gradient;c.fillRect(x+2,0,60,512);
      c.fillStyle='#24304e';c.fillRect(x,137,64,5);c.fillRect(x,489,64,9);
      g.fillStyle=i%5<2?'#df8866':'#507485';g.fillRect(x+2,143,60,346);
      g.fillStyle='#ffcf8a';g.fillRect(x+3,24,58,4);
      for(let j=0;j<3;j++){
        const y=337+((i*71+j*94)%133);
        c.fillStyle='#364457';c.fillRect(x+3+j*18,y,15,489-y);
        g.clearRect(x+3+j*18,y,15,489-y)
      }
    }
  }else{
    for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
      const x=i*64+(j%2)*32,y=j*32,r=(i*31+j*53+102)%7;
      c.fillStyle=['#d8d5e1','#cecddd','#d4d2dc','#c0c4d2','#e4dfeb','#cbc9d6','#ccd1e1'][r];
      c.fillRect(x+.68,y+.62,63,31);
      c.fillStyle='#ffffffa1';c.fillRect(x+1,y+1,62,1);
      const wave=sin(.7854*i+sin(.3927*j)*2)+cos(.7854*j);

      for(let a=0;a<8;a++)for(let b=0;b<4;b++){
        const radius=1.19+.166*wave;
        g.beginPath();g.arc(x+4+a*8,y+4+b*8,radius,0,2*PI);
        g.fillStyle=j>9?'#ffdec2':j<4?'#ffd3df':'#b6fcff';g.fill();
        c.fillStyle='#54507070';c.fillRect(x+3+a*8,y+3+b*8,radius,radius)
      }
    }
  }
  const map=canvas=>{
    const m=new T.CanvasTexture(canvas);m.colorSpace=T.SRGBColorSpace;
    m.anisotropy=4;m.wrapS=m.wrapT=T.RepeatWrapping;return m
  };
  return new T.MeshPhongMaterial({map:map(wall),emissiveMap:map(lamp),emissive:0xffffff,
    specular:glass?0x493d5d:0x88859d,shininess:glass?37:17,side:T.DoubleSide,vertexColors:true})
}

function lettering(group,x,z,angle,material){
  const sign=new T.Group();sign.position.set(x,2.04,z);sign.rotation.y=angle;
  for(let j=0;j<3;j++){
    const p=j===2;
    const shape=new T.Shape();
    shape.moveTo(-.69,-.89);shape.lineTo(-.69,.89);shape.lineTo(-.057,.89);
    shape.bezierCurveTo(.99,.89,.99,p?-.193:-.89,-.057,p?-.193:-.89);
    if(p){shape.lineTo(-.39,-.193);shape.lineTo(-.39,-.89)}
    shape.closePath();
    const hole=new T.Path();
    hole.moveTo(-.39,.608);hole.lineTo(-.39,p?.08:-.608);hole.lineTo(-.073,p?.08:-.608);
    hole.bezierCurveTo(.618,p?.08:-.608,.618,.608,-.073,.608);hole.closePath();shape.holes.push(hole);
    const letter=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.138,bevelEnabled:false,curveSegments:12}),material);
    letter.position.x=1.51*(j-1);sign.add(letter)
  }
  group.add(sign)
}

export function designPlaza(f){
  const group=new T.Group(),enamel=surface(false),window=surface(true);
  // A slow sweep of colour over the perforations. The window band stays
  // still and the daytime reflection remains independent of the animation.
  const time={value:0};
  enamel.onBeforeCompile=shader=>{
    shader.uniforms.promTime=time;
    shader.fragmentShader='uniform float promTime;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec2 p=vEmissiveMapUv;
      float sweep=.91*p.x+promTime*.42;
      float tide=.5+.5*cos(sweep+3.3*p.y+.94*sin(5.*p.y));
      float ribbon=sin(10.*p.y+2.6*sin(sweep*.69)+promTime*.17);
      totalEmissiveRadiance*=.24+.92*smoothstep(-.78,.88,ribbon);
      totalEmissiveRadiance*=mix(vec3(.29,.57,1.24),vec3(1.42,.42,.55),tide)*(.32+1.7*tide*tide);
    `)
  };
  const glow=new T.MeshBasicMaterial({color:0xffe5b0,side:T.DoubleSide});
  group.name='동대문디자인플라자';
  // Densify long straight runs before sweeping the changing roof height.
  // The outside normal is interpolated at corners for a continuous shell.
  const edges=segments(f.p,true),sign=Math.sign(edges.reduce((a,s)=>a+s.x*s.dz-s.dx*s.z,0));
  const ring=[];
  for(const s of edges){
    const n=Math.ceil(s.l/1.64);
    for(let j=0;j<n;j++)ring.push({x:s.x+s.dx*j/n,z:s.z+s.dz*j/n,d:s.offset+s.l*j/n})
  }
  const count=ring.length,length=edges.at(-1).offset+edges.at(-1).l;
  for(const [i,q] of ring.entries()){
    const a=ring[(i+count-1)%count],b=ring[(i+1)%count],l=hypot(b.x-a.x,b.z-a.z);
    q.nx=sign*(b.z-a.z)/l;q.nz=-sign*(b.x-a.x)/l;
    q.base=4.7+1.62*sin(q.d/length*14*PI+.72)+.96*cos(q.d/length*26*PI);
    q.top=17.8+5.75*sin(q.d/length*10*PI-.57)+2.26*cos(q.d/length*6*PI);
    q.top=Math.max(q.top,q.base+6.4)
  }
  const pos=[],uv=[],colors=[],idx=[];
  const geometry=new T.BufferGeometry();
  function band(material,path,span){
    const offset=pos.length/3,start=idx.length;
    for(const [j,[r,height,color,v]] of path.entries()){
      const tint=new T.Color(color);
      for(let i=0;i<=count;i++){
        const q=ring[i%count],u=(i===count?length:q.d)/span;
        pos.push(q.x+r*q.nx,height(q),q.z+r*q.nz);uv.push(u,v);
        colors.push(tint.r,tint.g,tint.b);
        if(i&&j){
          const a=offset+j*(count+1)+i,b=a-count-1;
          idx.push(a-1,b-1,a,b-1,b,a)
        }
      }
    }
    geometry.addGroup(start,idx.length-start,material)
  }
  const base=q=>q.base;
  band(1,[[0,()=>-.12,0xffffff,0],[0,base,0xffffff,1]],13.4);
  band(2,[[.04,q=>q.base-.155,0xffffff,0],[.04,base,0xffffff,1]],12);
  // The underside reflects peach light, the rounded upper rim reflects sky.
  const profile=[
    [0,0,0x504960],[1.3,.018,0x83637e],[3.8,.092,0xb494a0],[5.6,.189,0xe1b4a6],
    [6.45,.292,0xffdec1],[6.88,.426,0xffe8d5],[6.84,.558,0xd6d4e9],
    [6.36,.678,0xb8c9e6],[5.28,.79,0xbbcbe1],[3.6,.895,0xd9daed],[1.75,.965,0xe6e4f1],[0,1,0xe9e9f8]
  ];
  band(0,profile.map(([r,t,col],i)=>[r,q=>q.base+t*(q.top-q.base),col,i*.146]),14.1);
  const cap=pos.length/3,start=idx.length;
  for(const q of ring){
    pos.push(q.x,q.top,q.z);uv.push(q.x/14,q.z/14);colors.push(.77,.79,.9)
  }
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(q.x,q.z)),[]))idx.push(cap+i,cap+j,cap+k);
  geometry.addGroup(start,idx.length-start,0);
  for(const [name,data,stride] of [['position',pos,3],['uv',uv,2],['color',colors,3]])
    geometry.setAttribute(name,new T.Float32BufferAttribute(data,stride));
  geometry.setIndex(idx);geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,[enamel,window,glow]);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
  lettering(group,9619.91,2668.73,-.645,glow);
  lettering(group,9653.2,2682.96,-.054,glow);
  return {group,update(night,t){
    time.value=t;
    enamel.emissiveIntensity=.089+night*3.34;window.emissiveIntensity=.29+night*.865;
    glow.color.setHex(night>.5?0xbbfaff:0xffedbd)
  },dispose(){
    group.removeFromParent();group.traverse(o=>o.geometry?.dispose());
    for(const m of [enamel,window,glow]){m.map?.dispose();m.emissiveMap?.dispose();m.dispose()}
  }}
}
