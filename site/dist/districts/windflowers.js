import * as T from 'three';
import {face,cream,brass} from './streets.js';
import {paintedModel,rng,TAU} from './waterfront.js';
import {beds} from './windpath.js';

const colors=[
  [0xf05448,0xff9c62,0xffde72],[0x00868f,0x39d6c7,0xfff3b9],
  [0xec7b18,0xffc532,0xfffcaa],[0xaf3c78,0xff7597,0xffcfa6]
];
// Each folded blade has a curved leading edge, pale paper underside,
// central crease, and a bright thread along the tip. A single pair of
// batched meshes rotates around the axle, independent of the static stem.
function flower(index){
  const palette=colors[index],n=index===3?9:7;
  const wheel=paintedModel(q=>{
    for(let j=0;j<n;j++){
      const a=TAU*j/n;
      const point=(u,v,w)=>[u*Math.cos(a)-v*Math.sin(a),v*Math.cos(a)+u*Math.sin(a),w];
      const root=point(.061,0,.052),fold=point(.474,-.052,.219),tip=point(1,.15,.194);
      const left=point(.74,.397,.079),right=point(.762,-.189,.044);
      const face=(a,b,c,hue,lit)=>{
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));
        geo.computeVertexNormals();q.add(geo,hue,0,0,0,lit)
      };
      face(root,fold,left,palette[0],false);face(fold,tip,left,palette[1],true);
      face(root,right,fold,palette[1],true);face(fold,right,tip,palette[2],true);
      q.tube(left,tip,.011,cream,true);q.tube(root,fold,.013,0xffdd81,true);
      q.add(new T.IcosahedronGeometry(.029,0),cream,...tip,true)
    }
    q.tube([0,0,.081],[0,0,.267],.2,brass,false,.164,22);
    q.ring(0,0,.254,.162,.026,0xffad43,true);
    q.oval(0,0,.26,.143,.143,.077,0xfff7c0,true);
    for(let i=0;i<9;i++){
      const a=TAU*i/9;
      q.add(new T.IcosahedronGeometry(.015,0),palette[0],.104*Math.cos(a),.104*Math.sin(a),.32,true)
    }
  });
  for(const mesh of wheel.children)mesh.material.side=T.DoubleSide;
  return wheel
}
// Bundle the silver grass into a single draw per streamed block. The
// roots stay fixed, with wind displacement increasing towards each plume.
function meadow(k,list){
  const points=[],colors=[],bends=[];
  function vertex(x,y,z,c,b){
    points.push(x,y,z);colors.push(...c.toArray());bends.push(b)
  }
  const moss=new T.Color(0x235349),fern=new T.Color(0x7eac59),oat=new T.Color(0xe7bb62),sun=new T.Color(0xffe5a1);
  for(const {x,z,r} of list){
    const rand=rng(Math.floor(x*97));
    for(let j=0;j<177;j++){
      const a=j*2.39996,dist=r*rand(.64,1.168),dx=Math.sin(a),dz=Math.cos(a);
      const u=x+dx*dist,v=z+dz*dist,h=rand(.32,.913),w=rand(.055,.198);
      const q=h*rand(.13,.46),b=rand(.042,.177);
      const strip=(a,y,reach,w,col)=>vertex(u+dx*reach-dz*w,y,v+dz*reach+dx*w,col,a*b);
      for(const side of [-1,1]){
        strip(0,.03,0,side*w,moss);strip(.38,h*.597,q*.38,side*w*.541,fern);strip(0,.03,0,0,moss);
        strip(0,.03,0,0,moss);strip(.38,h*.597,q*.38,side*w*.541,fern);strip(1,h,q,0,j%3?fern:oat)
      }
      if(j%4)continue;
      const mid=h+.102;
      strip(.68,h-.138,q*.79,0,oat);strip(1,mid,q,.079,sun);strip(1,mid,q,-.079,oat);
      strip(1,mid,q,.079,sun);strip(1.3,h+.431,q+.139,0,sun);strip(1,mid,q,-.079,oat)
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('bend',new T.Float32BufferAttribute(bends,1));
  const t={value:0},mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.time=t;
    shader.vertexShader='uniform float time; attribute float bend;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      float gust=sin(time*1.67+position.x*.57+position.z*.48);
      transformed.xz+=bend*vec2(.92*gust,.43*sin(time+position.x));
    `)
  };
  k.group.add(new T.Mesh(g,mat));
  k.tick((time,night)=>{t.value=time;mat.color.setScalar(1-.55*night)})
}

function gardenBed(k,p,b,i){
  const {h,r,dye}=b,green=0x195959,pale=0xafd488,c=colors[dye];
  // Keep the low flowers permeable like the neighbouring verge. Only the
  // central support stands above knee height at the walking surface.
  p.cyl(0,.051,0,r,.102,green,r*.984);
  p.cyl(0,.097,0,r*.986,.024,pale,r*.919);
  p.cyl(0,h/2,-.28,.084,h,green,.063);
  p.cyl(0,.262,-.28,.233,.526,brass,.149);
  p.wall(0,-.28,.36,.36,h);
  p.rod([0,h,-.28],[0,h,.483],.129,brass);
  for(const side of [-1,1]){
    const y=h*.281+side*.17;
    p.rod([0,y,-.28],[side*.83,y+.517,-.305],.122,0x41865c);
    p.box(side*.692,y+.411,-.287,1.116,.318,.156,green,0,0,side*.551);
    p.rod([0,y,-.15],[side*1.112,y+.732,-.148],.023,pale,true)
  }
  const rand=rng(771+i);
  for(let j=0;j<28;j++){
    const a=TAU*j/28,x=Math.sin(a),z=Math.cos(a),d=r*rand(.45,.85),y=rand(.196,.602);
    // Tiny bulbs share the low-vertex bud batch used by the forest.
    p.box(x*(d+.095),(y+.096)*.5,z*(d+.095),.052,Math.hypot(y-.096,.19),.052,j%2?green:0x7fba71,a,Math.atan2(.19,y-.096));
    k.bud(...p.point(x*(d+.19),y,z*(d+.19)),.093,.121,.093,j%3===0?cream:c[1],true);
    k.bud(...p.point(x*r*.943,.122,z*r*.943),.158,.103,.158,j%4===0?c[2]:0x669449,j%4===0)
  }
  k.pool(b.x,b.z,b.angle,r*3.69,r*3.69,c[1]);
  p.glow(0,h,.537,b.size*1.149,c[1]);
  p.glow(0,.538,.072,2.968,c[2])
}
export function windFlowers(k,owns,occupied){
  const plots=[];
  for(const [i,b] of beds.entries()){
    if(!owns(b.x,b.z))continue;
    const {x,z,angle,h,dye,size}=b,p=face(k,x,z,angle);
    plots.push(b);occupied.push([x,z]);gardenBed(k,p,b,i);
    const wheel=flower(dye);
    wheel.position.set(...p.point(0,h,.417));
    wheel.scale.setScalar(size);wheel.rotation.order='YXZ';
    wheel.rotation.y=angle+.329*Math.sin(i*7.1);
    k.group.add(wheel);
    const speed=(i%2?1:-1)*(.244+.284/size);
    k.tick(t=>wheel.rotation.z=i*1.267+speed*(t+.671*Math.sin(t*.739+i*.348)));
    if(i===9){
      p.box(0,1.295,.042,4.413,.819,.172,0x124a4f);
      p.sign('잠실  바람꽃  정원',0,1.295,.149,4.291,.717,'#154851','#ffe6a9',true);
      for(const side of [-1,1])p.ball(side*2.264,1.295,.045,.109,.109,.109,0xffcb79,true)
    }
  }
  if(plots.length)meadow(k,plots)
}
