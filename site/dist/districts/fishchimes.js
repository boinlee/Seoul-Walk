import * as T from 'three';
import {face,cream,brass,iron} from './streets.js';
import {chimes} from './jongno.js';

// Folded paper fins have two faces so the fish read on the return walk.
// All moving paper in the same 48 m block shares a single draw call.
function paperSchool(k,fish){
  const vertices=[],colors=[],corners=[];
  function triangle(a,b,c,color){
    vertices.push(...a,...b,...c);
    const v=new T.Color(color);for(let n=0;n<3;n++)colors.push(v.r,v.g,v.b)
  }
  for(const [p,x,y,w,tint,phase] of fish){
    const q=(u,h,d=0)=>p.point(x+u*w,y+h*w,d*w);
    const tip=q(.421,0),fold=q(.747,0),i=vertices.length;
    triangle(tip,q(.982,.394),fold,tint);
    triangle(tip,fold,q(.982,-.394),0xffe09d);
    for(const d of [-1,1]){
      triangle(q(-.138,0,d*.191),q(.227,-.219,d*.315),q(.306,.072,d*.179),0xffc767)
    }
    corners.push({i,phase,w});
    triangle(q(-.171,.249),q(.111,.401),q(.357,.162),tint)
  }
  const geometry=new T.BufferGeometry(),position=new T.Float32BufferAttribute(vertices,3);
  position.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',position);
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  k.group.add(new T.Mesh(geometry,material));
  k.tick(time=>{
    for(const {i,phase,w} of corners){
      const wave=Math.sin(time*1.77+phase)*.142*w;
      for(const j of [3,15])position.array[i+j]=vertices[i+j]+wave;
      for(const j of [6,12])position.array[i+j]=vertices[i+j]+wave*.48
    }
    position.needsUpdate=true
  })
}
export function riverChimes(k,owns){
  const fish=[];
  for(const [i,[x,z]] of chimes.entries()){
    if(!owns(x,z))continue;
    const p=face(k,x,z,-Math.PI/2),red=0xba473a;
    p.cyl(0,2.51,0,.084,5.02,iron,.064);
    p.cyl(0,.281,0,.203,.559,iron,.136);
    p.cyl(0,.581,0,.152,.052,brass);
    p.rod([0,3.849,0],[1.123,4.809,0],.059,iron);
    p.box(1.924,4.85,0,4.54,.147,.149,red);
    p.box(1.924,4.949,0,4.644,.056,.178,brass);
    p.ball(0,5.116,0,.152,.198,.152,cream,true);
    p.glow(0,5.124,0,1.55,0xffb65e);
    p.sign('수표교',.43,2.319,0,.947,.461,0x185863,'#ffedc4',true);
    p.sign('수표교',.43,2.319,-.046,.947,.461,0x185863,'#ffedc4',true,Math.PI);
    for(let j=0;j<3;j++){
      const u=.692+j*1.34,h=[3.52,4.09,3.762][j],w=[.755,1,.628][j];
      const tint=[0xff875a,0x65ddd8,0xffb4ba,0xffcf70][(i+j)%4];
      p.rod([u,4.829,0],[u,h+.177*w,0],.014,brass);
      p.ball(u,h,0,.56*w,.307*w,.204*w,tint,true);
      for(const d of [-1,1]){
        p.ball(u-.296*w,h+.043*w,.174*d*w,.091*w,.091*w,.033*w,cream,true);
        p.ball(u-.313*w,h+.046*w,.201*d*w,.041*w,.049*w,.017*w,iron);
        for(let m=0;m<3;m++)p.ball(u+.122*m*w,h+.104*w,(.199-.015*m)*d*w,.037*w,.039*w,.026*w,cream,true)
      }
      p.glow(u,h,.124,1.472*w,tint);
      p.rod([u,h-.29*w,0],[u,h-.524*w,0],.012,brass);
      p.cyl(u,h-.581*w,0,.088*w,.143*w,brass,.033*w);
      p.ball(u,h-.681*w,0,.042,.044,.042,cream,true);
      fish.push([p,u,h,w,tint,i*1.1+j*1.82])
    }
    k.pool(x,z+2.821,0,6.297,5.054,i%2?0x74d1ce:0xff9f69)
  }
  if(fish.length)paperSchool(k,fish)
}
