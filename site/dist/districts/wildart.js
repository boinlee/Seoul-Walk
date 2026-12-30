// Stream a single Blender pack the first time an animal clearing enters
// view. Keep the parsed geometry across visits, and dispose tile-owned art.
import * as T from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {face,brass,cream,ink,wood,strand,planter} from './streets.js';
import {clearings,rest,behavior,scenery} from './wildpath.js';
import {rng} from './waterfront.js';

const {sin,cos,PI}=Math;
const moss=0x54804b,fern=0x80a559,leaf=0x356456,bark=0x643c37,rock=0x776876,rust=0xa74e3b,lamp=0xffdfa1;
let models;
function wildlifePack(){
  return models??=new GLTFLoader().loadAsync(new URL('../assets/woodland.glb',import.meta.url).href).then(({scene})=>{
    scene.traverse(o=>{
      if(!o.isMesh)return;
      o.castShadow=o.receiveShadow=true;
      o.material.side=T.DoubleSide;
      o.material.emissive.setHex(0x241312)
    });
    return scene
  }).catch(()=>{models=null;return null})
}
function actor(k,e,small=false){
  const rig=new T.Group();
  rig.userData.sharedTemplate=true;k.group.add(rig);
  let head,tail,nut;
  wildlifePack().then(scene=>{
    if(!rig.parent)return;
    const original=scene?.getObjectByName(e.key);
    if(!original){
      // Visible trail marker if the optional pack could not be fetched.
      const mat=new T.MeshBasicMaterial({color:lamp});
      const marker=new T.Mesh(new T.OctahedronGeometry(.29),mat);
      rig.userData.sharedTemplate=false;rig.add(marker);return
    }
    const animal=original.clone();animal.position.set(0,0,0);rig.add(animal);
    head=animal.getObjectByName(e.key+'_head');
    tail=animal.getObjectByName(e.key+'_tail');
    nut=animal.getObjectByName(e.key+'_nut')
  });
  k.tick(t=>{
    const {x,y,z,yaw,scale,play,pulse}=behavior(e,t,k.showtime);
    const [u,v]=e.at(x+(small?1.694:0),z-(small?.83:0));
    rig.position.set(u,y,v);rig.scale.setScalar(scale*(small?.64:1));
    rig.rotation.y=e.angle+yaw;
    if(!head)return;
    const nod=Math.sin(t*1.72);
    head.rotation.y=.159*Math.sin(t*.89);
    if(tail){
      head.rotation.x=.043*nod+play*.22+.11*pulse;
      nut.position.y=.504+.204*play+.047*pulse;
      tail.rotation.z=.105*nod+.186*pulse
    }else if(e.key==='duck'){
      head.rotation.x=.08*nod+.126*pulse;
      rig.rotation.z=.042*Math.sin(t*2.6)
    }else if(e.key==='fawn'){
      head.rotation.y=.43+.184*nod;
      head.rotation.x=.11+.162*nod+play*.687;
      head.position.y=1.375-.33*play;head.position.z=.447+.178*play
    }else{
      head.rotation.y=.34*nod+play*.48*sin(t*4.71);
      head.rotation.z=.061*nod+.24*pulse;
      rig.position.y+=play*.185*Math.abs(pulse)
    }
  })
}
function stone(k,p,u,y,v,r,c=rock){
  k.ball(...p.point(u,y,v),r,r*.646,r*.76,c);
  k.ball(...p.point(u,y+r*.375,v),r*.893,r*.358,r*.708,moss)
}
function flower(k,p,u,v,r,col,y=0){
  const top=y+r*2.6;
  p.rod([u,y,v],[u,top,v],.018,leaf);
  for(let i=0;i<5;i++){
    const a=i*PI*.4;
    k.bud(...p.point(u+r*.651*cos(a),top+.5*r*sin(a),v+r*.47*sin(a)),r*.584,r*.52,r*.589,col)
  }
  k.bud(...p.point(u,top+r*.238,v+r*.306),r*.451,r*.443,r*.44,0xffd070,true)
}
function mushroom(p,x,z,r){
  p.cyl(x,r*.8,z,r*.4,r*1.55,cream,r*.292);
  p.ball(x,r*1.556,z,r,r*.602,r,rust);
  for(let i=0;i<5;i++)p.ball(x+r*.702*cos(i*1.256),r*1.925,z+r*.702*sin(i*1.256),r*.14,r*.104,r*.14,cream)
}
function branch(p,a,b,r){
  p.rod(a,b,r,bark);
  const top=a.map((v,i)=>v+(b[i]-v)*.981);
  p.rod(top,b,r*1.01,0xcd8d58)
}
function fireflies(k,e){
  const dots=new T.Group();k.group.add(dots);
  dots.position.set(e.target[0],0,e.target[1]);dots.rotation.y=e.angle;
  const material=new T.MeshBasicMaterial({color:0xffef89,transparent:true,depthWrite:false});
  const m=new T.InstancedMesh(new T.IcosahedronGeometry(.052),material,34),obj=new T.Object3D();
  m.frustumCulled=false;dots.add(m);
  k.tick((t,night)=>{
    dots.visible=night>.018;
    if(!dots.visible)return;
    material.opacity=.27+.691*night;
    for(let i=0;i<m.count;i++){
      const a=i*2.38+t*.317,r=1.5+(i*3.557)%5;
      obj.position.set(r*cos(a),.89+i*.074+.58*sin(i*1.33+t),r*sin(a)*.585+.81);
      obj.scale.setScalar(.926+.659*sin(t*2.416+i));obj.updateMatrix();m.setMatrixAt(i,obj.matrix)
    }
    m.instanceMatrix.needsUpdate=true
  })
}
function clearing(k,e){
  const p=face(k,...e.target,e.angle);
  const rand=rng(Math.floor(e.target[0]*4+e.target[1]));
  const owl=e.key==='owl',duck=e.key==='duck';
  k.feature=e.key;
  for(let j=0;j<14;j++){
    const a=PI*(j/13-.5),r=rand(5.9,7.31);
    const x=sin(a)*r,v=-cos(a)*r-.3;
    stone(k,p,x,.028,v,rand(.69,1.55),j%2?0x877675:0x70616b);
    if(j%2){
      if(owl||j===5)pine(k,p,x,v,rand(.8,1.53));
      else k.tree(...e.at(x,v),rand(1.02,1.68),j%4===1?0:1)
    }
  }
  for(const s of [-1,1]){
    for(let n=0;n<27;n++){
      const x=s*rand(duck?4.7:2.24,6.77),z=rand(.11,4.7);
      if(duck&&x*x+z*z<31)continue;
      k.crown(...p.point(x,.328,z),1.32,.896,2,n%2?0xacddd7:0xfff6bb);
      if(n%3)flower(k,p,x,z,rand(.129,.277),[0xff7695,0xffb2ad,cream,0xf3ac52][n%4],.245)
    }
    const u=6.03*s;
    p.cyl(u,1.284,2.92,.092,2.568,bark);
    p.cyl(u,2.511,2.92,.246,.646,lamp,.244,true);
    p.cyl(u,2.967,2.92,.421,.354,ink,.064);p.glow(u,2.57,2.92,2.72);
    k.pool(...e.at(u,2.92),e.angle,6.8,6.8)
  }
  const light=new T.PointLight(0xffdda4,0,11,1.47);
  light.position.set(...p.point(0,e.focus+2.761,3.63));k.group.add(light);
  k.tick((t,night)=>light.intensity=.99+night*11.45);
  fireflies(k,e);
  return p
}
// A bent trunk supporting horizontal pads of needles, like a red pine.
export function pine(k,p,x,z,h){
  const knots=[[0,0],[.43,2.65],[-.36,4.58],[.64,6.58],[.43,7.88]];
  const at=([u,y])=>[x+u*h,y*h,z];
  for(let j=1;j<knots.length;j++){
    const base=at(knots[j]);
    p.rod(at(knots[j-1]),base,(.256-j*.043)*h,0x733f39);
    for(let i=0;i<(j===4?1:2);i++){
      const side=i?-1:1,u=base[0]+side*(4-j)*.673*h,v=z+.654*sin(j*2.2+i*3)*h;
      const y=base[1]+.69*h;
      p.rod(base,[u,y,v],.072*h,bark);
      k.crown(...p.point(u,y+.374*h,v),4.74*h,1.83*h,2,0x8cc8ce);
      k.crown(...p.point(u+.55*h,y+.782*h,v+.258*h),3.56*h,1.61*h,2,0xbdebd4)
    }
  }
}
function hollow(k,e,p){
  branch(p,[-2.18,-.08,-1.166],[-2.47,6.8,-1.124],1.06);
  k.shadow(...p.point(-2.18,.042,-1.16),7.86,6.25,e.angle);
  for(let i=0;i<7;i++){
    const a=2*PI*i/7;
    p.rod([-2.18+.62*cos(a),.83,-1.16+.62*sin(a)],[-2.18+1.87*cos(a),-.184,-1.16+1.87*sin(a)],.251,bark)
  }
  branch(p,[-2.38,3.19,-1.2],[.94,5.96,-1.29],.364);
  branch(p,[-2.32,4.3,-1.1],[-4.57,6.21,-.51],.376);
  for(let j=0;j<5;j++){
    const x=-4.29+j*1.49;
    k.crown(...p.point(x,6.876+.447*cos(j*3.21),-1.318),4.88,3.68,j%3?0:1)
  }
  for(const [v,r,c] of [[-.156,.701,0x97502e],[-.11,.55,0x35212e]]){
    p.rod([-2.25,2.803,v-.121],[-2.25,2.803,v],r,c)
  }
  for(let j=0;j<9;j++)p.cyl(-.31+.642*cos(j*.699),.471,.563+.642*sin(j*.699),.156,.91,bark);
  p.cyl(0,.507,.6,.958,1.014,0x824036,.823);
  for(let j=0;j<4;j++)p.cyl(0,1.02+j*.006,.6,.797-j*.123,.028,j%2?0xd09a62:0xf2c482);
  for(let j=0;j<17;j++){
    const x=1.01+j*.123;
    mushroom(p,x,1.49+1.035*sin(j*2.386),.199+.092*cos(j*1.813))
  }
  for(let j=0;j<8;j++){
    const x=-1.2+j*.631,y=5.36+.21*cos(j*3.832);
    p.rod([x,6,-1],[x,y,-.573],.021,brass);
    p.ball(x,y-.203,-.573,.21,.295,.224,0xca6727);
    p.cyl(x,y,-.573,.266,.224,0x6d432f,.176)
  }
}
function pond(k,e,p){
  p.cyl(0,.124,0,6.16,.248,0x407e89,6.16);
  p.cyl(0,.254,0,5.54,.019,0x5cafaf,5.54);
  for(let j=0;j<48;j++){
    const a=j*2.4,r=4.38+.94*cos(j*1.912),x=r*sin(a),z=r*cos(a);
    if(j%2===0){
      p.cyl(x,.291,z,.438,.043,j%4?0x629657:0x397356);
      if(j%6===0)flower(k,p,x,z,.178,0xff9eb8,.26)
    }
    if(j%4===0)stone(k,p,5.921*sin(a),.069,5.921*cos(a),.495);
    k.bud(...p.point(.746*x,.281,z*.721),.223,.014,.028,j%2?0xb5f2d8:cream,true)
  }
  for(let j=-6;j<=6;j++){
    const x=j*.647,y=1.06-.019*j*j;
    p.box(x,y,-3.327,.667,.229,1.51,wood,0,0,-.058*j);
    for(const v of [-4.014,-2.636]){
      if(j%2===0){
        p.cyl(x,y+.472,v,.083,1.151,0x924032);
        p.ball(x,y+1.067,v,.112,.11,.107,brass)
      }
      p.box(x,y+.879,v,.673,.122,.166,0xb54438,0,0,-.058*j)
    }
  }
  const ripples=new T.Group();k.group.add(ripples);
  for(let i=0;i<3;i++){
    const disc=new T.Mesh(new T.RingGeometry(.94,1,40),new T.MeshBasicMaterial({color:0xcaf8e3,transparent:true,depthWrite:false}));
    disc.rotation.x=-PI/2;ripples.add(disc)
  }
  k.tick(t=>{
    const {x,z}=behavior(e,t,k.showtime);
    const [a,b]=e.at(x,z);ripples.position.set(a,.286,b);
    ripples.children.forEach((ring,j)=>{
      const d=(t*.59+j/3)%1;ring.scale.setScalar(.41+1.36*d);ring.material.opacity=.728*(1-d)
    })
  });
  actor(k,e,true)
}
function meadow(k,e,p){
  p.cyl(0,.086,0,3.72,.186,moss,3.4);
  for(let j=-3;j<=3;j++){
    p.cyl(j*1.363,.764,-2.713,.123,1.524,bark);
    if(j<3)for(const y of [.592,1.219])p.box(j*1.363+.681,y,-2.597,1.434,.146,.112,wood)
  }
  strand(k,p.point(-4.117,1.53,-2.419),p.point(4.117,1.53,-2.419),.531,19,[lamp,0xff96a4],.068);
  for(let i=0;i<125;i++){
    const x=4.82*sin(i*4.12),z=3.373*cos(i*1.77);
    if(Math.abs(x)<1.703&&z>-.96)continue;
    flower(k,p,x,z,.132+.081*cos(i*2.411),[0xf985ae,0xffb44e,cream,0xe681c6,0xff9a69][i%5],.111)
  }
  for(const s of [-1,1]){
    p.rod([4.062*s,0,-2.713],[4.062*s,3.15,-2.713],.113,wood);
    for(let i=0;i<12;i++){
      const a=PI*i/11;
      k.crown(...p.point(s*4.061*cos(a),3.14+1.617*sin(a),-2.712),2.316,1.67,2);
      flower(k,p,s*4.061*cos(a),-2.1,.245,i%3?cream:0xf77b8f,2.612+1.617*sin(a))
    }
  }
}
function perch(k,e,p){
  branch(p,[-2.9,.07,-.34],[-2.11,7.036,-.693],.541);
  branch(p,[-2.41,2.56,-.309],[1.973,3.147,1.508],.183);
  branch(p,[1.042,3.028,1.138],[2.104,4.149,1.414],.072);
  for(let j=-6;j<=6;j++)k.bud(...p.point(j*.118,2.966,.848+j*.062),.238,.127,.181,j%2?wood:0xbc8043);
  for(let j=0;j<3;j++)pine(k,p,2.9+j*.766,-3.47+j*1.382,.762+j*.179);
  for(let j=0;j<33;j++){
    const a=j*2.4,r=2.44+.842*cos(j*2.83);
    stone(k,p,r*sin(a),.094,r*.49*cos(a),.378+.216*sin(j*.717))
  }
  for(let i=0;i<7;i++){
    const x=2.66*sin(2.4*i),z=1.93*cos(2.4*i);
    p.cyl(x,.61,z,.029,1.22,leaf);
    p.ball(x,1.23,z,.121,.219,.126,0xf2e699,true);p.glow(x,1.27,z,1.781,0x96facf)
  }
}
function teaHouse(k,e,p){
  const jade=0x285350;
  p.box(0,.274,0,9.3,.548,5.461,0x7b5140);
  p.box(0,1.97,-.35,8.981,2.938,4.679,jade);
  for(const s of [-1,1]){
    p.sign(s<0?'산\n꽃\n차':'곶\n감\n말\n이',s*3.639,2.011,2.141,1.07,2.461,'#883d32','#fff1c5',true);
    for(const u of [2.81,4.39]){
      p.cyl(s*u,1.95,2.277,.141,3.916,rust);
      p.cyl(s*u,.447,2.277,.229,.88,rock)
    }
    p.ball(3.86*s,2.964,2.648,.345,.478,.334,lamp,true);p.glow(3.86*s,2.985,2.648,2.91);
    for(const y of [2.54,3.38])p.cyl(s*3.86,y,2.648,.218,.094,ink);
    planter(p,s*4.411,2.573,.45,0xffb55e,.53)
  }
  for(let i=-2;i<=2;i++){
    const u=i*1.079;
    p.box(u,2.095,2.027,.97,2.145,.084,0xffbb6c,0,0,0,true);
    for(let j=-2;j<=2;j++)p.box(u+j*.192,2.113,2.099,.031,2.073,.073,bark);
    for(let j=1;j<=3;j++)p.box(u,1.132+j*.477,2.107,1.041,.046,.066,bark);
    p.cyl(u,1.325,2.506,.201,.396,i%2?jade:rust,.23);
    p.cyl(u,1.556,2.506,.241,.067,brass);
    for(let j=0;j<8;j++){
      const a=j*2.4;
      k.bud(...p.point(u+.14*cos(a),1.473+.142*sin(j),2.489+.173*sin(a)),.082,.086,.08,i%2?0xffb337:0xf2605b)
    }
  }
  p.box(0,.812,2.461,5.66,.636,.716,wood);p.box(0,1.139,2.447,5.781,.096,.759,brass);
  for(let j=-22;j<=22;j++){
    const u=j*.224,y=3.506+.517*(j/22)**4;
    for(const s of [-1,1]){
      p.rod([u,5.443,0],[u,y,s*3.219],.139,j%3?0x374252:0x4b5263);
      p.rod([u,y,s*3.19],[u,y,s*3.288],.141,0x6b7788)
    }
  }
  p.rod([-5.13,5.493,0],[5.13,5.493,0],.194,ink);
  p.box(0,3.728,3.211,5.776,1.058,.191,brass);
  p.sign('솔 바 람   찻 집',0,3.741,3.319,5.596,.937,'#134242','#ffe89f',true);
  const [x,z]=e.door;k.stalls.push({x,z,y:0,kind:37,title:e.name,tea:e});
  k.pool(x,z,e.angle,12,8)
}
export function forestScenes(k,owns){
  for(const e of scenery)if(owns(...e.target))overlook(k,e);
  for(const e of clearings){
    if(!owns(...e.target))continue;
    const p=clearing(k,e);
    if(e===rest){teaHouse(k,e,p);continue}
    ({squirrel:hollow,duck:pond,fawn:meadow,owl:perch})[e.key](k,e,p);
    if(e.key==='fawn')k.shadow(...p.point(0,.191,.34),5.77,4.18,e.angle);
    if(e.key==='squirrel')k.shadow(...p.point(0,1.057,.62),2.27,1.26,e.angle);
    actor(k,e);
    const u=-4.75;
    p.cyl(u,1.08,4.139,.074,2.18,bark);
    p.sign(e.short+' 관찰 숲',u,1.95,4.151,2.032,.617,'#20473d','#ffedc4')
  }
}

// Distant silhouettes are visible between markers. Each little rest area
// faces its measured trail point and leaves the centre of the path free.
function overlook(k,e){
  const p=face(k,...e.target,e.angle),key=e.key;
  const sign=(text,y,z)=>p.sign(text,0,y,z,3.79,.836,'#234841','#ffe4a4',true);
  const lantern=(x,y,z,c)=>{
    p.ball(x,y,z,.246,.338,.248,c,true);
    for(const a of [-1,1])p.cyl(x,y+a*.313,z,.134,.088,ink);
    p.glow(x,y,z,2.79,c)
  };
  for(const s of [-1,1]){
    pine(k,p,s*4.43,-2.38,s<0?.96:1.27);
    for(let i=0;i<11;i++){
      const x=s*(3.97+.756*cos(2.14*i)),z=2.877-i*.47;
      k.crown(...p.point(x,.307,z),1.89,1.345,2);
      flower(k,p,x,z,.196+.031*cos(i),i%2?0xe6778d:cream,.339)
    }
  }
  k.shadow(...p.point(0,.045,0),14,11,e.angle);
  if(key==='spring'){
    p.cyl(0,.135,.25,3.15,.27,0x31818a);
    for(let j=0;j<4;j++){
      for(let i=j-4;i<=4-j;i++){
        const x=i*1.086,y=.463+j*1.081,v=.849-j*.896-.639*cos(i*.752);
        stone(k,p,x,y,v,1.464+.239*cos(2.14*i+j))
      }
      const r=1.77-j*.354;
      for(let i=-3;i<=3;i++){
        const x=i*r*.288,y=.287+j*1.082,z=1.931-j*.874;
        p.rod([x,y+1.194,z-.916],[x,y,z],r*.156,i%2?0x77cfd2:0x589ca9);
        p.ball(x,y+.074,z,r*.218,.178,.166,0xadf6e8);
        if(!i)p.glow(x,y+.18,z,2.43,0x80eaff)
      }
    }
    for(let i=-3;i<=3;i++)p.ball(i*.375,.298,2.538+.286*sin(i),.439,.025,.112,0xd6ffff,true);
    return
  }
  if(key==='wishes'){
    for(let i=0;i<26;i++){
      const x=-4.1+i*.329,y=5.3+2.247*sin(i*1.62),z=-1.367+1.103*cos(i*2.765);
      p.cyl(x,y/2,z,.098,y,0x467344,.081);
      for(let j=1;j<6;j++)p.cyl(x,y*j/6,z,.115,.075,0x98af62);
      k.crown(...p.point(x,y,z),2.94,2.63,2)
    }
    for(let j=0;j<2;j++){
      const y=4.55-j*1.63;
      strand(k,p.point(-4.1,y,.625),p.point(4.1,y,.625),.802,18,[lamp,0xfc9684],.062);
      for(let i=-5;i<=5;i++){
        const x=i*.738;
        p.box(x,y-1.2+.026*i*i,.683,.204,.824,.023,[0xfc8d72,0xf6d888,0x95daca,cream][(i+j+5)%4],0,.085,.117*sin(i))
      }
    }
    return
  }
  if(key==='mushrooms'){
    for(let i=0;i<19;i++){
      const x=3.421*sin(i*2.39),z=1.785*cos(i*1.14),r=.334+.297*(1+cos(1.32*i));
      mushroom(p,x,z,r);p.glow(x,r,z,3.544*r,lamp)
    }
    strand(k,p.point(-4.43,4.47,-2.38),p.point(4.43,4.73,-2.38),1.28,22,[0xffc474,0xff9182],.094);
    for(let i=-2;i<=2;i++)lantern(i*1.793,3.011+.177*i*i,-2.23,i%2?0xffb783:lamp);
    return
  }
  const gate=key==='entrance',roof=key==='evening'?0x3b4458:gate?0x49354b:0x235755;
  const w=gate?3.6:3.16,d=gate?.668:2.18;
  for(const s of [-1,1]){
    for(const v of [d,-d]){
      p.cyl(s*w,2.11,v,.164,4.22,rust);
      p.cyl(s*w,.262,v,.306,.523,rock);
      p.cyl(s*w,3.85,v,.298,.384,0x24614d);
      p.box(0,4,v,w*2+.84,.242,.295,0x8b3828)
    }
    lantern(s*(w-.413),3.457,d+.226,s<0?lamp:0xff987a);
    if(!gate){
      for(let i=0;i<4;i++)p.box(s*2.39,.826,-.149+i*.236,1.312,.104,.221,wood);
      for(const v of [-.19,.54])p.box(s*2.39,.401,v,.918,.798,.129,rust)
    }
  }
  for(let j=-15;j<=15;j++){
    const x=j*(w+.862)/15,y=4.133+.664*(j/15)**4;
    for(const s of [-1,1])p.rod([x,5.66,0],[x,y,s*(d+.838)],.16,roof)
  }
  p.rod([-w-1,5.671,0],[w+1,5.671,0],.257,ink);
  sign(e.name,4.061,d+.951);
  if(!gate){
    p.box(0,.162,0,6.7,.324,4.732,wood);
    p.box(0,.151,2.622,3.817,.184,.495,rock);
    for(let i=-4;i<=4;i++){
      p.box(i*.592,1.044,-d,.088,1.502,.086,rust);
      p.box(i*.592,1.659,-d,.63,.144,.221,wood)
    }
    if(key==='shelter'){
      p.ball(0,2.6,-d,1.132,1.132,.181,lamp,true);
      p.glow(0,2.61,-d+.199,6.52)
    }else strand(k,p.point(-w,3.252,0),p.point(w,3.252,0),.679,13,[lamp,0xfc8983],.097)
  }
  k.pool(...e.at(0,d),e.angle,10,8)
}
