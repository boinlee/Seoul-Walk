// Original evening garden installations on the mapped Seoul Forest paths.
// Furnish one 48 m block at a time. Each moving group belongs to its block.
import * as T from 'three';
import {paintedModel,rng,TAU} from './waterfront.js';
import {face,brass,wood,iron,cream,strand} from './streets.js';
import {lineDistance,obstructed,segments} from './geography.js';
import {forestPath} from './forest-data.js';
import {plantBed} from './forest.js';
import {diary} from '../journey.js';
import {lotusColors} from './forestpath.js';

const {sin,cos,atan2,hypot}=Math;
const path=segments(forestPath).filter(s=>s.z>4810&&s.x<12500);
const stag=[12451.5,4983.5],pond=[12434.25,5068.83],angle=atan2(-16.81,49.99);
export function garden(x,z){
  if(x<12175||x>12510||z<4800||z>5120)return false;
  if(x>12422&&x<12494&&z>5054&&z<5094||hypot(x-stag[0],z-stag[1])<10)return true;
  return path.some(s=>lineDistance(x,z,s)<6.5)
}

// A single point cloud per clearing, with soft edges and independent pulses.
export function fireflies(k,x,z,r,n){
  const rand=rng(Math.floor(11*x+73*z)),g=new T.BufferGeometry(),points=[];
  for(let i=0;i<n;i++)points.push(rand(-r,r),rand(.41,3.72),rand(-r,r));
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const m=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{t:{value:0},strength:{value:0}},
    vertexShader:`
      uniform float t, strength;
      varying float light;
      void main(){
        float a=dot(position,vec3(1.5,3.2,5.7));
        vec3 p=position+vec3(sin(a+t*.41),.34*sin(a+t*.84),cos(t*.32-a));
        vec4 eye=modelViewMatrix*vec4(p,1.);
        light=strength*(.55+.45*sin(1.6*t+a));
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(125./max(1.,-eye.z),3.,28.);
      }`,
    fragmentShader:`
      varying float light;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float d=dot(p,p);
        gl_FragColor=vec4(1.,.88,.34,light*(exp(-17.*d)*.59+exp(-139.*d)));
      }`
  });
  const swarm=new T.Points(g,m);swarm.position.set(x,0,z);k.group.add(swarm);
  k.tick((t,night)=>{
    swarm.visible=k.precipitation!==1&&k.season!==3&&night>.035;
    m.uniforms.t.value=t;m.uniforms.strength.value=.35+.61*night
  })
}

function deer(k){
  const chestnut=0xbb6235,toast=0xdf8c4c,milk=0xffebc9,hoof=0x452d32;
  const body=paintedModel(({oval,tube})=>{
    oval(0,.94,0,.85,.41,.33,chestnut);oval(0,.838,0,.71,.32,.305,milk);
    oval(-.81,1.09,0,.22,.11,.101,milk);
    for(const s of [-1,1]){
      for(const x of [-.52,.53]){
        const dx=x+s*.073;
        oval(x,.726,.176*s,.19,.27,.132,toast);
        tube([x,.72,.18*s],[dx,.373,.2*s],.115,chestnut,false,.061);
        tube([dx,.393,.20*s],[dx-.042,.08,.201*s],.067,toast,false,.048);
        oval(dx-.026,.056,.20*s,.089,.066,.066,hoof)
      }
      for(let i=0;i<11;i++){
        const a=(i%6)*.198-.56,h=.119+Math.floor(i/6)*.121;
        oval(a, .94+h, s*.33*Math.sqrt(1-(a/.85)**2-(h/.41)**2),.043,.038,.031,milk)
      }
    }
  });
  function head(adult){
    return paintedModel(({oval,tube})=>{
      tube([0,0,0],[.32,.53,0],.243,chestnut,false,.174);
      tube([.168,-.076,0],[.419,.464,0],.147,milk,false,.121);
      oval(.35,.601,0,.27,.245,.206,toast);
      oval(.55,.54,0,.225,.147,.16,milk);oval(.742,.565,0,.076,.063,.096,hoof);
      for(const s of [-1,1]){
        oval(.466,.647,s*.175,.054,.069,.036,hoof);
        oval(.49,.676,s*.201,.016,.018,.012,0xffffff,true);
        tube([.24,.679,s*.137],[.077,.88,s*.41],.102,chestnut,false,.013);
        tube([.292,.717,s*.162],[.096,.857,s*.388],.058,0xffc0a2,false,.006);
        if(!adult)continue;
        for(const [a,b,r] of [
          [[.3,.758,s*.091],[.154,1.021,s*.176],.047],
          [[.154,1.021,s*.176],[-.082,1.238,s*.296],.036],
          [[.154,1.021,s*.176],[.294,1.19,s*.247],.026],
          [[.048,1.12,s*.226],[.071,1.334,s*.249],.025]
        ])tube(a,b,r,0x805037,false,r*.45)
      }
    })
  }
  for(const child of [false,true]){
    const animal=body.clone(),neck=head(!child);
    animal.add(neck);neck.position.set(.48,1.086,0);
    animal.position.set(stag[0]+(child?.25:-.29),0,stag[1]+(child?1.43:-1.33));
    animal.rotation.y=child?1.16:-1.13;
    animal.scale.setScalar(child?.64:1.09);k.group.add(animal);
    k.tick(t=>{
      const phase=t*(child?1.27:.75)+(child?0:3.2);
      neck.rotation.z=-.08-1.64*Math.max(0,cos(phase))**3;
      neck.rotation.y=.34*sin(phase*.6);neck.rotation.x=.078*sin(t*2.7)
    })
  }
  const meadow=plantBed();
  for(let i=0;i<20;i++){
    const a=TAU*i/20,r=i%2?5.32:3.34;
    const x=stag[0]+r*cos(a),z=stag[1]+r*sin(a);
    meadow.patch(face(k,x,z,-a),9141+i,i%5)
  }
  meadow.finish(k);
  for(const [x,z] of [[-4.9,-6.8],[-6.77,1.48],[-4.07,6.83],[3.05,-7.3]]){
    k.tree(stag[0]+x,stag[1]+z,1.46,1);
    border(k,stag[0]+x,stag[1]+z,-.34,1213+Math.floor(x*5))
  }
  fireflies(k,...stag,7,94)
}

function ducks(k){
  const amber=0xff982b,ink=0x292439;
  function bird(small){
    const down=small?0xffcf52:0xfff2cd;
    return paintedModel(({oval,tube})=>{
      oval(0,.255,0,.679,.343,.404,down);
      oval(-.51,.368,0,.286,.109,.237,down);
      oval(.361,.578,0,.217,.318,.23,down);
      oval(.414,.834,0,.323,.308,.295,down);
      oval(.758,.751,0,.206,.076,.166,amber);
      for(const side of [-1,1]){
        oval(-.109,.314,.309*side,.441,.192,.132,small?0xf9b633:0xe9bc91);
        oval(.557,.865,side*.249,.053,.066,.045,ink);
        oval(.575,.885,side*.286,.019,.019,.012,0xffffff,true);
        for(let i=0;i<12;i++){
          const pt=u=>[.95*cos(u),.058,.631*sin(u)];
          tube(pt((i+1)*TAU/28*side),pt((i+1.76)*TAU/28*side),.016,0xffebc0,true)
        }
      }
    })
  }
  const little=bird(true);
  for(let i=0;i<5;i++){
    const b=i?little.clone():bird(false),scale=i?.504+sin(i)*.032:1.05;
    b.scale.setScalar(scale);k.group.add(b);
    k.tick(t=>{
      const a=t*.249-i*.307;
      // The family stays north of the bridge, on the same side as the lens.
      b.position.set(12231.5+3.32*sin(a),-.091+.016*sin(t*2.6+i),5015.6+1.53*cos(a)+(i%2)*.44);
      b.rotation.y=atan2(1.53*sin(a),3.32*cos(a));b.rotation.x=.056*cos(t*2.16+i)
    })
  }
}

// Two whorls of folded petals around a gold centre. Curved strips rather
// than flat billboards keep the silhouette intact from either bank.
function sculpture(k,p,light,rim){
  const heart=13.68;
  for(let layer=0;layer<2;layer++){
    const vertices=[],indices=[],count=layer?9:12;
    for(let j=0;j<count;j++){
      const a=TAU*(j+.5*layer)/count;
      const vertex=(t,v)=>{
        const r=.19+(layer?1.44:2.73)*Math.pow(t,.73),w=(layer?.546:.653)*sin(Math.PI*t)*v;
        const h=.062+(layer?2.68:1.535)*t*t+.182*v*v*sin(Math.PI*t);
        return p.point(heart+r*cos(a)-w*sin(a),h,r*sin(a)+w*cos(a))
      };
      for(let i=0;i<12;i++){
        for(let l=-2;l<=2;l++){
          const u=vertices.length/3;
          vertices.push(...vertex(i/11,l*.5));
          if(i&&l>-2)indices.push(u-6,u-1,u,u-6,u,u-5)
        }
        if(i)for(const v of [-1,1])k.rod(vertex((i-1)/11,v),vertex(i/11,v),.017,0xffe899,true)
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);
    const mat=layer?rim:light;mat.side=T.DoubleSide;
    k.group.add(new T.Mesh(geo,mat))
  }
  const moon=paintedModel(({ring,oval,tube})=>{
    ring(0,0,0,1.48,.029,brass,true);
    ring(0,0,0,1.59,.014,cream,true);
    for(let i=0;i<54;i++){
      const a=TAU*i/54;
      oval(1.481*cos(a),1.481*sin(a),0,.042,.042,.042,0xfff2a5,true)
    }
    for(let i=0;i<42;i++){
      const a=1.13+4.34*i/41;
      const r=.028+.269*sin(Math.PI*i/41);
      oval(.842*cos(a)+.16,.842*sin(a),0,r,r,.108,0xffe198,true)
    }
    for(const [x,y,r] of [[.38,.22,.282],[.71,-.334,.134],[.033,-.246,.114]]){
      for(let i=0;i<4;i++)tube([x,y,0],[x+cos(i*TAU/4)*r*.724,y+sin(i*TAU/4)*r,0],r*.246,0xfff6cf,true,.001)
    }
  });
  moon.position.set(...p.point(heart,3.88,0));moon.rotation.y=angle-Math.PI/2;
  k.group.add(moon);p.glow(heart,3.88,0,5.11,0xffad55);
  k.tick(t=>{moon.position.y=3.91+.163*sin(t*1.7);moon.rotation.y=angle-Math.PI/2+.29*sin(t*.65)});
  // Gaps between these glints leave the moving water visible.
  for(let i=0;i<52;i++){
    const u=heart-2.78-i*.178,v=sin(i*8.131)*.82;
    p.box(u,-.066,v,.064,.005,.089+.78*(.5+.5*sin(i*12.837)),0xffffff,0,0,0,i%2?light:rim)
  }
}

function lilyPond(k){
  const p=face(k,...pond,angle),rand=rng(4115);
  const light=new T.MeshBasicMaterial(),rim=new T.MeshBasicMaterial();
  // Many petals, two material batches. Their tint follows the player's pick.
  k.tick(t=>{
    const [,a,b]=lotusColors[diary.lotus]||lotusColors[0];
    light.color.setHex(a).multiplyScalar(.9+.1*sin(1.68*t));rim.color.setHex(b)
  });
  sculpture(k,p,light,rim);
  for(let i=0;i<25;i++){
    if(i>=5&&i<=7)continue;
    const u=1.51+i*2.024,v=(i%2?1:-1)*rand(.37,2.97),r=i%5===0?.86:rand(.33,.66);
    p.cyl(u,-.057,v,r*.97,.069,0x477d68);
    for(let j=0;j<10;j++){
      const a=j*TAU/10,inner=j%2,d=r*(inner?.323:.565);
      p.box(u+d*sin(a),r*(inner?.329:.185),v+d*cos(a),r*.444,.068,r*.69,0xffffff,a,inner?-.95:-.49,0,inner?rim:light)
    }
    p.ball(u,.42*r,v,.228*r,.39*r,.228*r,0xffefae,true);
    p.glow(u,.29*r,v,r*3.91,0xffac65);
    for(let j=0;j<4;j++)p.box(u+rand(-r,r),-.067,v+rand(-r,r),r*.42,.012,.042,0xffffff,0,0,0,rim)
  }
  for(const s of [-1,1])for(let i=0;i<10;i++){
    const u=2.68+5.19*i,v=4.34*s;
    p.cyl(u,.438,v,.128,.88,wood);
    p.cyl(u,1.097,v,.205,.49,0xffe49e,.213,true);
    p.cyl(u,1.42,v,.322,.192,iron,.04);p.glow(u,1.116,v,2.58,0xffbe65);
    if(i<9)p.rod([u,.473,v],[u+5.19,.473,v],.042,wood);
    if(i>0&&i%2===0){
      const [x,,z]=p.point(u,0,v+s*1.88);
      k.tree(x,z,1.36,1+i%3)
    }
  }
  fireflies(k,12449,5074,15,167)
}

// Flower clusters on the raised verge. Use the shared low-cost bud geometry.
export function border(k,x,z,a,seed){
  const rand=rng(seed),p=face(k,x,z,a);
  const pink=[0xff996c,0xffbbdb,0xfff2c3,0xec7796],violet=[0xb597ef,0xe3bbef,0xffdc9c,0xfff2df];
  const flowers=seed%5<2?pink:violet;
  for(let i=-6;i<=6;i++){
    const u=i*.263,v=rand(-.377,.377),h=rand(.2,.55);
    k.bud(...p.point(u,h*.354,v),.517,h*.79,.46,i%2?0x507b4b:0x7a9847);
    for(let j=0;j<4;j++){
      const q=p.point(u+rand(-.19,.19),h+rand(.01,.19),v+rand(-.25,.25));
      k.bud(...q,.102,.092,.104,flowers[(i+j+8)%4],j===1)
    }
  }
}

function canopy(k,x,z,a,i){
  const p=face(k,x,z,a),rand=rng(i*107+91);
  for(const s of [-1,1]){
    p.box(0,2.326,s*2.92,.186,4.653,.196,wood);
    p.rod([0,3.16,s*2.92],[0,4.38,s*1.87],.072,brass);
    p.cyl(0,.392,s*2.92,.237,.784,iron,.178);
    p.wall(0,s*2.92,.222,.222);
    p.cyl(0,2.94,s*2.56,.21,.71,0xffca76,.21,true);
    p.rod([0,3.227,s*2.56],[0,3.55,s*2.92],.031,wood);
    p.glow(0,2.94,s*2.56,2.05,0xffa557)
  }
  p.box(0,4.57,0,.283,.192,6.68,wood);
  for(let j=-11;j<=11;j++){
    const v=j*.272,d=rand(.21,1.09);
    k.bud(...p.point(0,4.66,v),.59,.31,.417,j%2?0x64854c:0x467554);
    for(let m=0;m<5;m++)k.bud(...p.point(.14*sin(m+j),4.46-d*m*.22,v+.066*cos(m)),.156-m*.019,.145,.14,m>2?0xffc3df:j%2?0xb990da:0xbd679a,m===4)
  }
  strand(k,p.point(0,4.32,-2.84),p.point(0,4.32,2.84),.88,13,[0xffedbb,0xffb282],.063);
  k.pool(x,z,a,8,6)
}

export function seoulForest(k,features,roads,owns,occupied){
  if(k.cx<12134||k.cx>12545||k.cz<4760||k.cz>5160)return;
  if(owns(...stag))deer(k);
  if(owns(12231.5,5015.6))ducks(k);
  if(owns(12448,5073))lilyPond(k);
  const clear=(x,z,r)=>!obstructed(features,x,z)&&!roads.some(q=>lineDistance(x,z,q.line)<q.f.width/2+r);
  for(const s of path){
    if(s.l<6||s.x<12261||hypot(k.cx-s.x,k.cz-s.z)>s.l+50)continue;
    const a=atan2(-s.dz,s.dx),dx=s.dx/s.l,dz=s.dz/s.l;
    for(let i=0;i<s.l/4.36;i++){
      const d=2.09+i*4.36,x=s.x+d*dx,z=s.z+d*dz;
      if(d>s.l-1.4||hypot(x-12431,z-5069)<13)continue;
      const arch=s.l>110&&i%3===1&&Math.abs(z-4987)>8;
      if(arch&&owns(x,z)&&[-2.92,2.92].every(v=>clear(x-v*dz,z+v*dx,.41)))canopy(k,x,z,a,i);
      for(const sign of [-1,1]){
        const bx=x-sign*dz*2.537,bz=z+sign*dx*2.537;
        if(!owns(bx,bz)||!clear(bx,bz,1.18)||hypot(bx-stag[0],bz-stag[1])<7.29)continue;
        occupied.push([bx,bz]);
        border(k,bx,bz,a,Math.floor(bx*37+bz*71));
        const u=bx-sign*dz*1.86,v=bz+sign*dx*1.86;
        if(i%2===0&&clear(u,v,1.3))k.tree(u,v,1.21+.192*sin(i),i%4);
        if(!arch&&i%3===2){
          k.cyl(bx,.551,bz,.062,1.11,iron);k.ball(bx,1.204,bz,.176,.176,.176,cream,true);
          k.glow(bx,1.203,bz,2.64,0xffb352);k.pool(bx,bz,a,4.03,4.03)
        }
        if(i%4===1&&sign===1)fireflies(k,x,z,6,47)
      }
    }
  }
}
