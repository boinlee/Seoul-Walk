// Local tangent plane, +X east and -Z north. Source and ODbL attribution in
// assets/gwanghwamun.json. Footprints/centre lines are measured, façades imagined.
import * as T from 'three';
import {makeKit} from './kit.js';
import {hits} from './city.js';
const {abs,hypot,atan2}=Math;
function inside(x,z,poly){
  let yes=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes
  }
  return yes
}
export async function gwanghwamun({world:w,scene:outdoor}){
  const res=await fetch(new URL('../assets/gwanghwamun.json',import.meta.url));
  if(!res.ok)throw Error('OSM tile unavailable');
  const {roads,buildings,bounds,walls}=await res.json();
  const scene=new T.Scene(),base=new T.Group(),sky=w.sky.clone(),kit=makeKit(base,w.models,w.cache);
  const light=new T.HemisphereLight(0xffeddf,0xffcfcb,1.68),sun=new T.DirectionalLight(0xffdcaa,2.2);
  sun.position.set(50,58,22);scene.add(base,sky,light,sun);scene.fog=outdoor.fog.clone();
  const paving=w.cache.get('paving').clone();paving.repeat.set(78,42);paving.needsUpdate=true;
  const floor=new T.Mesh(new T.PlaneGeometry(800,460),new T.MeshLambertMaterial({map:paving,color:0xe4d5c8}));
  floor.rotation.x=-Math.PI/2;floor.position.set(48,-.02,-25);base.add(floor);
  const blocks=[],segments=[];
  function line(coords,cb){
    for(let i=1;i<coords.length;i++){
      const [a,b]=coords[i-1],[c,d]=coords[i],l=hypot(c-a,d-b);
      if(l>.01)cb((a+c)/2,(b+d)/2,l,atan2(b-d,c-a),a,b,c,d)
    }
  }
  const widths={primary:12,primary_link:6,tertiary:7,tertiary_link:5,service:4,residential:5,pedestrian:5.8,cycleway:2};
  for(const [road,pts] of roads){
    const w=widths[road]||2.4,foot=road==='pedestrian'||w<3.3;
    line(pts,(x,z,l,r)=>{
      kit.box(x,foot?.002:-.009,z,l+.14,.022,w,foot?0xd5ba9a:0x706876,r);
      if(!foot&&w>4)for(let i=2;i<l-1;i+=5){
        const d=i-l/2;kit.box(x+d*Math.cos(r),.009,z-d*Math.sin(r),2,.01,.124,0xf0ddb0,r)
      }
    })
  }
  for(const pts of walls)line(pts,(x,z,l,r,a,b,c,d)=>{
    kit.box(x,1.85,z,l+.14,3.7,1.42,0xb79c86,r);
    kit.box(x,3.822,z,l+.08,.44,1.9,0x514b58,r);
    segments.push([a,b,c-a,d-b,l*l])
  });
  const roofs=[0x55404b,0x453e4e,0x565269];
  for(const [idx,[name,h,pts]] of buildings.entries()){
    if(name==='광화문'){
      const gate=w.models.gate.clone();gate.rotation.y=-.028;gate.scale.setScalar(1.38);base.add(gate);
      for(const s of [-1,1]){kit.wall(s*5.5,0,5.3,8);kit.wall(s*17.7,0,7.3,8)}
      continue
    }
    const shape=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)));
    const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);
    const mesh=new T.Mesh(g,[new T.MeshLambertMaterial({color:roofs[idx%3]}),new T.MeshLambertMaterial({color:h>18?0x827c88:0xd8ab88})]);
    base.add(mesh);g.computeBoundingBox();blocks.push([g.boundingBox,pts]);

    let largest=0,front;
    line([...pts,pts[0]],(x,z,l,r)=>{
      if(l>largest){largest=l;front=[x,z,r]}
      kit.box(x,h,z,l+.36,.27,.74,roofs[idx%3],r);
      const step=h>20?3.7:3.15;
      for(let y=2;y<h-1;y+=step){
        if(l<2)continue;
        kit.box(x,y,z,l-.71,1.54,.108,h>20?0x505367:0x774941,r);
        for(let k=1.5;k<l-.7;k+=2.9){
          const f=k-l/2;kit.box(x+f*Math.cos(r),y,z-f*Math.sin(r),1.72,1.31,.135,(idx+k+Math.floor(y))%3<1?0xffca7a:0x62647c,r,0,0,(idx+k+Math.floor(y))%3<1)
        }
      }
    });
    if(name&&largest>4){
      const [x,z,r]=front,signW=Math.min(largest-.44,name.length*1.06+2);
      for(const a of [r,r+Math.PI])kit.sign(name,x,Math.min(4.04,h-.66),z,signW,.96,a,'#364752','#ffefbe')
    }
  }
  for(let i=0;i<19;i++)for(const s of [-1,1]){
    const x=s*(26+i*7),z=9+1.6*Math.sin(i*.54);
    kit.tree(x,z,1.38,i%4);if(i%3===0)kit.lamp(x+1.6,z+1.71)
  }
  for(const s of [-1,1])for(let i=0;i<9;i++)kit.lamp(s*11.8,18+i*12);
  kit.finish();
  return {scene,spawn:[0,28,0,-.16],speed:5.25,
    blocked(x,z,cam){
      if(!cam&&(x<bounds[0][0]||x>bounds[1][0]||z<bounds[0][1]||z>bounds[1][1]))return true;
      if(hits(kit.walls,x,z,cam))return true;
      for(const [b,p] of blocks)if(x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z&&inside(x,z,p))return true;
      for(const [a,b,u,v,l] of segments){
        const t=T.MathUtils.clamp(((x-a)*u+(z-b)*v)/l,0,1);
        if((x-a-u*t)**2+(z-b-v*t)**2<.97)return true
      }
      return false
    },
    update(t,cam,night){
      scene.fog.color.copy(outdoor.fog.color);scene.fog.density=outdoor.fog.density*.65;
      light.intensity=1.66-night;sun.intensity=2.49-night*2.17;
      sky.position.copy(cam.position);kit.update(t,night)
    },dispose:kit.dispose}
}
