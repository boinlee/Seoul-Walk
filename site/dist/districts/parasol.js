// The underside is the important view on foot. The sewn gores form an open
// shell, with pale seams, a scalloped edge and a curved wooden grip below.
// One geometry per lot and part, disposed by its kit.
import * as T from 'three';
import {along,alleyAngle} from './yeonmu.js';
import {face,iron,brass,ink,cream,strand} from './streets.js';

function parasol(){
  const cloth=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  const points=[],colors=[];
  function patch(a,b,c,t,u=t,v=t){
    points.push(...a,...b,...c);
    for(const tint of [t,u,v])colors.push(tint,tint,tint)
  }
  const spoke=(i,r,h)=>[Math.cos(i*Math.PI/5)*r,h,Math.sin(i*Math.PI/5)*r];
  for(let q=0;q<10;q++){
    const tint=q%2?.69:1;
    for(const side of [-1,1]){
      const j=q+.5+side*.5;
      const mid=spoke(q+.5,.62,.328),rib=spoke(j,.662,.253),rim=spoke(j,1,-.203),hem=spoke(q+.5,.931,-.051);
      patch([0,.482,0],mid,rib,1.6,tint,tint*.85);
      patch(mid,rim,rib,tint,tint*.59,tint*.85);
      patch(mid,rim,hem,tint,tint*.59,tint*1.16);
      patch(hem,rim,spoke(q+.5,.944,-.089),1.96,1.78,2.5)
    }
    // Thin light piping follows the inside of each radial seam.
    const a=spoke(q,.662,.221),b=spoke(q+.027,.662,.221),c=spoke(q,1,-.219);
    patch([0,.458,0],a,b,2.51);patch(a,b,c,2.51)
  }
  const shell=new T.BufferGeometry();
  shell.setAttribute('position',new T.Float32BufferAttribute(points,3));
  shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const curve=new T.CatmullRomCurve3([[0,.47,0],[0,-.369,0],[0,-.666,0],[.047,-.804,0],[.171,-.851,0],[.292,-.792,0],[.338,-.662,0]].map(p=>new T.Vector3(...p)));
  const grip=new T.TubeGeometry(curve,15,.036,5,false);
  return {shell,cloth,grip}
}

export function skyMarket(k,owns){
  const colors=[0xf35750,0xf6b73e,0x42bdb5,0xeb808d,0x8777db,0xe67a39];
  for(let i=0;i<23;i++){
    const m=52+i*4.154,[x,z]=along(m);
    // A pole can be in a different 48 m cell than the centre of the wire.
    const pole=i%5===0||i===22;
    if(pole)for(const side of [-1,1]){
      const [u,v]=along(m,side*8.32);
      if(owns(u,v))k.wall(u,v,.34,.34,7.7)
    }
    if(!owns(x,z))continue;
    const {shell,cloth,grip}=k.parasol??=parasol();
    const p=face(k,x,z,alleyAngle),y=7.14+.527*Math.sin(i*.842);
    p.rod([0,y,-8.32],[0,y,8.32],.027,ink);
    for(const s of [-1,1]){
      if(i!==22)p.rod([0,y,s*8.32],[4.154,7.14+.527*Math.sin((i+1)*.842),s*8.32],.045,ink);
      if(pole){
        p.cyl(0,y*.5,s*8.32,.077,y,0x215454);
        p.cyl(0,.56,s*8.32,.172,1.12,brass,.127);
        p.ball(0,y+.126,s*8.32,.155,.166,.155,cream,true)
      }
    }
    if(i%3===0)strand(k,p.point(0,y,-8.32),p.point(0,y,8.32),.777,24,[cream,0xffbd64,0xff8863],.103);
    for(let j=-2;j<=2;j++){
      const u=Math.sin(j*55+i)*.618,v=j*3.075+(i%2-.5)*1.04,r=1.064+.276*Math.cos(i+j*41);
      const h=y-1.37-.662*Math.sin(.903*i+j*1.78),c=colors[(i*5+13*(j+2)+Math.floor(i/3))%colors.length];
      p.rod([0,y,v],[u,h+.474,v],.014,iron);
      const hook=alleyAngle+1.57+.681*Math.sin(i*8+j),loc=p.point(u,h,v);
      k.shape(shell,...loc,r,1,r,c,hook,0,0,cloth);
      k.shape(grip,...loc,1,1,1,0xfbba67,hook,0,0,true);
      for(let q=0;q<5;q++){
        const a=q*.4*Math.PI+hook-alleyAngle;
        k.bud(loc[0]+r*Math.cos(a+alleyAngle),h-.199,loc[2]-r*Math.sin(a+alleyAngle),.055,.076,.055,cream,true)
      }
      if((i+j)%2===0)p.glow(u,h-.321,v,1.599,0xffc975)
    }
    if(i%2===0)k.pool(x,z,alleyAngle,9.94,13.6,colors[i%colors.length])
  }
}
