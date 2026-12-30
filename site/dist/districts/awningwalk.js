import * as T from 'three';
import {face,iron,brass,cream,ink,strand,cable} from './streets.js';
import {silkAt,silkFrames,silkAngle,silkSides,garlands} from './bangsan.js';

const bulbs=[0xff7a91,0xffbc5d,0xffed9c,0x79f2d1,0x82caff,0xd497ff];
function lampRow(k,p,i){
  const y=4.66+.35*Math.sin(i*1.4);
  cable(k,p.point(0,y,-3.67),p.point(0,y,3.67),.39);
  for(let j=-3;j<=3;j++){
    const v=j*.629,b=y-.39*(1-(v/3.67)**2);
    const h=b-.18-.543*(.5+.5*Math.cos(i*1.227+j*1.408));
    const c=bulbs[(i+j+6)%6];
    p.rod([0,b,v],[0,h,v],.016,ink);
    p.cyl(0,h-.061,v,.092,.166,brass);
    p.cyl(0,h-.181,v,.094,.112,c,.065,true);
    p.ball(0,h-.356,v,.185,.212,.185,c,true);
    p.glow(0,h-.353,v,1.644,c)
  }
}
function flowerRow(k,p,i){
  const y=4.51+.281*Math.cos(i*1.86);
  strand(k,p.point(0,y,-2.645),p.point(0,y,2.645),.295,11,[cream,0xffa86f],.044);
  for(let j=-1;j<=1;j++){
    const v=j*1.137,b=y-.295*(1-(v/2.645)**2);
    const h=b-.527-.155*Math.cos(i*3.37+j*1.97),c=bulbs[(i*2+j+6)%6];
    p.rod([0,b,v],[0,h,v],.009,brass);
    // Two planes of folded petals catch light from opposite directions.
    for(let n=0;n<10;n++){
      const a=n*Math.PI/5+i*.13,dy=Math.cos(a),dv=Math.sin(a);
      p.box(0,h+dy*.222,v+dv*.222,.087,.333,.156,n%2?c:cream,0,a,.238,true);
      p.box(.036,h+dy*.317,v+dv*.317,.108,.127,.118,c,0,a+.47,0,true)
    }
    p.ball(0,h,v,.134,.157,.157,0xffdd76,true);
    p.glow(0,h,v,1.335,c);
    p.rod([0,h-.385,v],[0,h-.769,v+.05],.026,c,true)
  }
}

// Six lengths of cloth, attached to the poles at each end. A shared
// vertex displacement per strip avoids updating mesh buffers every frame.
function fabric(k,p,index){
  const xyz=[],rgb=[],uv=[],indices=[];
  for(let i=0;i<7;i++){
    const v=-2.92+i*.712,color=new T.Color([0xfd678d,0xffb367,0xffdc88,0x6aedcc,0x7bc7ff,0xbca6ff,0xff93c0][(i+index)%7]);
    for(let j=0;j<=24;j++){
      const t=j/24,bend=Math.sin(Math.PI*t);
      const y=5.089-bend*(.754+.391*Math.cos(i*1.315+index));
      for(let edge=0;edge<4;edge++){
        const side=edge<2?-1:1,offset=side*([0,3].includes(edge)?.314:.283);
        const a=xyz.length/3;
        xyz.push(...p.point(t*12,y+.167*side*bend*Math.sin(t*5.57+i),v+offset));
        const c=edge===1||edge===2?color:new T.Color(0xffedd2);
        rgb.push(c.r,c.g,c.b);uv.push(t,i);
        if(j&&edge)indices.push(a-5,a-4,a,a-5,a,a-1)
      }
    }
  }
  const g=new T.BufferGeometry();
  for(const [name,arr,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])
    g.setAttribute(name,new T.Float32BufferAttribute(arr,n));
  g.setIndex(indices);
  const mat=new T.ShaderMaterial({
    uniforms:{time:{value:0}},side:T.DoubleSide,vertexColors:true,
    vertexShader:`
      uniform float time;
      varying vec3 shade;
      void main(){
        float t=uv.x,phase=uv.y*1.2+time;
        float wave=sin(3.14159*t)*sin(t*7.85+phase);
        vec3 pos=position;
        pos.y+=.272*wave;
        pos.z+=.084*wave;
        shade=color*(.884+.114*cos(phase+t*13.)+.071*wave);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      varying vec3 shade;
      void main(){
        gl_FragColor=vec4(shade,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  k.group.add(new T.Mesh(g,mat));k.tick(t=>{mat.uniforms.time.value=t*1.31+index})
}
function loom(k,p,i){
  for(const v of silkSides){
    p.cyl(0,2.557,v,.073,5.114,iron);
    p.cyl(0,.241,v,.148,.482,brass);
    p.wall(0,v,.286,.286,5.1);
    p.cyl(0,3.136,v,.127,1.676,bulbs[i%6],.127,true);
    p.rod([0,4.187,v],[0,5.105,v+(v<0?.8:-.8)],.055,brass);
    p.ball(0,5.274,v,.167,.18,.167,cream,true);p.glow(0,5.214,v,1.992,0xffbe75)
  }
  p.box(0,5.109,-.745,.153,.138,5.318,brass);
  strand(k,p.point(0,4.96,-3.265),p.point(0,4.96,1.765),.756,19,[cream,0xffa864,0xff8eab],.068);
  if(i===1||i===5){
    p.box(0,3.627,-.74,.138,.681,3.116,ink);
    for(const s of [-1,1])p.sign('동대문  비단길',s*.083,3.621,-.74,3.081,.627,'#652850','#ffda9e',true,s*Math.PI/2);
    for(const v of [-1.928,.448])p.rod([0,3.819,v],[0,4.988,v],.017,brass)
  }
  if(i<silkFrames.length-1){
    fabric(k,p,i);
    const [x,,z]=p.point(6,0,-.75);k.pool(x,z,silkAngle,12.2,6.4,bulbs[i])
  }
}
export function awningWalk(k,owns){
  for(const [index,scene] of garlands.entries()){
    if(index===2)break;
    const {spot:[x,z],target:[a,b]}=scene,angle=Math.atan2(z-b,a-x);
    for(let i=0;i<(index?10:12);i++){
      const d=(index?-.395:2.134)+i*(index?3.589:4.062);
      const u=x+d*Math.cos(angle),v=z-d*Math.sin(angle);
      if(!owns(u,v))continue;
      (index?flowerRow:lampRow)(k,face(k,u,v,angle),i);
      if(i%3===1)k.pool(u,v,angle,8.6,4.6,bulbs[i%6])
    }
  }
  for(const [i,d] of silkFrames.entries()){
    const [x,z]=silkAt(d);if(owns(x,z))loom(k,face(k,x,z,silkAngle),i)
  }
}
