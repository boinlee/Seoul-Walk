// Two original installations in open areas off the path. All moving parts
// live in the owning street cell, including the meshes in the photo poses.
import * as T from 'three';
import {face,brass,cream,ink,wood,strand} from './streets.js';
import {TAU,paintedModel,rng} from './waterfront.js';
import {hillScenes,altitude} from './hillpath.js';

const {sin,cos,PI}=Math;
const paper=0xffedb7,gold=0xffbd4f,jade=0x1b7570,berry=0x993549,night=0x233754;
function silhouette(p,points,z,depth,color,lit=false){
  const shape=new T.Shape(points.map(q=>new T.Vector2(...q)));
  p.add(new T.ExtrudeGeometry(shape,{steps:1,depth,bevelEnabled:false}),color,0,0,z,lit)
}
function star(p,x,y,z,r,c){
  const a=[];
  for(let j=0;j<8;j++){
    const q=(j%2?.235:1)*r;
    a.push([x+sin(j*PI/4)*q*.84,y+cos(j*PI/4)*q])
  }
  silhouette(p,a,z,.03,c,true)
}
function roof(p,x,y,z,w,d){
  const lip=[];
  for(let i=-8;i<=8;i++)lip.push([x+w*i/16,y+.22*(i/8)**4]);
  const front=z+d/2;
  silhouette(p,[...lip,[x+w*.33,y+.53],[x-w*.33,y+.53]],z-d/2,d,night);
  for(let i=0;i<lip.length;i++){
    const [u,v]=lip[i];
    if(i)p.tube([...lip[i-1],front+.02],[u,v,front+.02],.044,gold,true);
    p.tube([u,v+.051,front+.022],[x+(u-x)*.66,y+.53,front+.022],.03,0x457889)
  }
  p.box(x,y+.555,z,w*.72,.093,d+.03,night);
  p.box(x,y-.047,z,w*.79,.163,d*.915,jade)
}
function village(p,x,y,z,w,tone){
  p.box(x,y+.53,z,w-.316,1.06,.57,tone);
  for(let j=-1;j<=1;j++){
    const v=x+j*w*.227;
    p.box(v,y+.499,z+.312,w*.197,.793,.083,0xffcb7d,true);
    p.box(v,y+.491,z+.37,.052,.79,.04,berry);
    p.box(v,y+.67,z+.374,w*.21,.045,.04,berry)
  }
  roof(p,x,y+1.091,z,w+.24,.965)
}
function spread(p){
  // Curved fore-edges are layered around a shared spine.
  for(const side of [-1,1]){
    p.box(side*4,.315,0,8.11,.342,8.41,berry,false,0,side*.019);
    p.box(side*4,.422,0,8.19,.082,8.47,gold,true,0,side*.019);
    const curve=Array.from({length:22},(_,i)=>[side*(.037+7.82*i/21),.899+.415*sin(PI*i/21)+.084*i/21]);
    silhouette(p,[[side*.037,.417],[side*7.859,.517],...curve.slice().reverse()],-4.001,8.002,paper);
    for(let j=0;j<21;j++){
      const [x,y]=curve[j],[u,v]=curve[j+1];
      for(let r=0;r<4;r++){
        const f=.18+r*.202;
        p.tube([x,y*f+.491*(1-f),4.018],[u,v*f+.491*(1-f),4.018],.015,0xcc915b)
      }
      for(const n of [0,1,2])p.tube([x,y+.013,3.2+n*.198],[u,v+.013,3.2+n*.198],.013,0xdf9141)
    }
    for(let j=0;j<6;j++)star(p,side*(.91+j*1.22),.489,4.222,.127,gold)
  }
  p.tube([0,.49,-4.24],[0,.49,4.24],.445,berry);
  p.box(3.67,.579,4.279,.558,1.073,.055,0xcf3848);
  p.box(3.67,.178,4.316,.542,.074,.044,gold)
}
function skyline(p){
  // The skyline is a sequence of real cutouts behind the miniature roofs.
  const rand=rng(9233);
  p.tube([-2.4,5.31,-3.47],[-2.4,5.31,-3.27],2.241,0xff925d,true,2.241,56);
  p.ring(-2.4,5.31,-3.199,2.348,.047,0xffdc85,true);
  for(let i=0;i<29;i++){
    const q=i*TAU/29;
    p.tube([-2.4+2.46*sin(q),5.31+2.46*cos(q),-3.341],[-2.4+(i%2?2.97:2.7)*sin(q),5.31+(i%2?2.97:2.7)*cos(q),-3.341],.033,0xffd264,true)
  }
  const ridges=[
    [[-7.52,.05],[-7.52,2.76],[-6.6,3.652],[-6.21,3.312],[-5.08,4.76],[-4.31,4.121],[-3.67,4.34],[-2.34,3.36],[-.47,3.68],[1.72,4.85],[2.12,4.43],[3.48,5.51],[5.234,3.295],[6.38,4.08],[7.46,2.45],[7.46,.05]],
    [[-7.59,0],[-7.59,2.21],[-5.85,3.685],[-5.321,3.48],[-3.96,3.71],[-2.854,2.78],[-1.085,3.01],[.226,4.13],[2.54,3.015],[3.861,3.79],[4.743,3.199],[6.363,3.411],[7.59,2.53],[7.59,0]]
  ];
  for(const [i,points] of ridges.entries()){
    const z=-2.85+i*.627;
    silhouette(p,points,z,.134,i?0x436f81:0x786287);
    for(let j=2;j<points.length-1;j++)p.tube([...points[j-1],z+.152],[...points[j],z+.152],.039,i?0x81bbb3:0xd4b6bc,true)
  }
  for(let j=-9;j<=9;j++){
    const x=j*.76,h=rand(1.45,3.67),z=-1.694+.022*(j%2);
    p.box(x,h/2,z,.764,h,.47,[0x5c6a92,0x4d7182,0x36526a][(j+9)%3]);
    for(let a=0;a<2;a++)for(let y=.8;y<h-.189;y+=.317){
      p.box(x+a*.293-.147,y,z+.25,.15,.16,.041,rand()<.67?0xffdc88:0x54717e,true)
    }
  }
  // The tower's mast, red navigation lights, observation deck and antenna.
  const x=1.226,z=-.94;
  p.tube([x,.59,z],[x,6.51,z],.269,paper,true,.13);
  for(const [y,b,t,h,c] of [[5.34,.21,.49,.31,berry],[5.65,.6,.83,.248,paper],[5.89,.83,.875,.442,jade],[6.32,.908,.91,.095,gold],[6.419,.85,.51,.156,paper],[6.576,.444,.444,.354,berry]]){
    p.tube([x,y,z],[x,y+h,z],b,c,c===gold,t,20)
  }
  for(let j=-3;j<=3;j++)p.box(x+j*.212,6.111,z+Math.sqrt(.86**2-(j*.212)**2),.137,.211,.071,0xffe99f,true);
  for(let j=0;j<8;j++)p.tube([x,6.91+j*.269,z],[x,7.18+j*.269,z],.098-j*.008,j%2?paper:berry,true);
  p.oval(x,9.13,z,.137,.137,.137,0xff544e,true);
  for(const s of [-1,1]){
    village(p,3.24*s,.245,.826,2.59,s>0?0xa2443b:0xad6839);
    village(p,5.65*s,.31,.21,2.14,jade);
    for(let j=0;j<5;j++){
      const a=s*(2.39+j*1.14),h=rand(1.21,2.93),b=j%2?1.91:1.49;
      p.tube([a,.14,b],[a,h,b],.082,wood);
      for(let i=-1;i<=1;i++)p.oval(a+.304*i,h-.208*Math.abs(i),b,.394,.555,.154,[0xffb446,0xe75a45,0xff9461][j%3])
    }
  }
  // A two-storey gate with its three vaulted passages.
  p.box(0,.788,1.589,4.112,1.304,1.432,0xffd493);
  for(let i=-1;i<=1;i++){
    const u=i*1.347;
    p.box(u,.492,2.32,.818,.751,.084,night);
    p.tube([u,.814,2.269],[u,.814,2.38],.411,night,false,.411,24);
    for(let j=0;j<11;j++){
      const a=j*PI/10;
      p.box(u+.481*cos(a),.813+.481*sin(a),2.402,.117,.124,.072,cream,true,0,a)
    }
  }
  for(let i=0;i<2;i++){
    const y=1.407+i*1.227,w=3.873-i*.803;
    p.box(0,y+.33,1.472,w,.832,1.124,berry);
    for(let j=-3;j<=3;j++)p.box(j*w/7.13,y+.355,2.071,w*.069,.466,.073,0xffdd92,true);
    roof(p,0,y+.788,1.468,w+1.074,1.769)
  }
  for(const [x,y,r] of [[-6.3,5.29,.32],[-5.5,6.66,.24],[-.28,7.67,.29],[2.72,6.788,.32],[5.363,5.319,.429],[6.124,6.133,.2]])star(p,x,y,-2.78,r,gold)
}
function paperCity(k,e,p){
  const stack=paintedModel(spread),city=paintedModel(skyline);
  const root=new T.Group();root.position.set(...p.point(0,0,0));root.rotation.y=e.angle;
  k.group.add(root);root.add(stack,city);
  city.position.set(0,1.079,0);
  const clouds=[-1,1].map((s,i)=>{
    const cloud=paintedModel(q=>{
      for(let j=-2;j<=2;j++)q.oval(j*.534,.129-.128*Math.abs(j),0,.619,.5-.136*Math.abs(j),.132,paper,true);
      q.box(.596,-.326,0,3.486,.088,.088,paper,true)
    });
    root.add(cloud);cloud.position.set(5*s,5.86+1.23*i,-2.055);return cloud
  });
  k.tick(t=>{
    const u=k.showtime==null?1:Math.min(1,Math.max(0,t-k.showtime)/1.68);
    const scale=1-(1-u)**3;
    city.scale.y=.047+.953*scale;
    city.rotation.x=-.45*(1-scale);
    for(const [i,cloud] of clouds.entries()){
      cloud.position.x=(i?4.269:-4.94)+.817*sin(t*.667+i*2.43);
      cloud.position.y=1.31+scale*(4.047+1.641*i+.109*sin(t+.89*i))
    }
  });
  p.sign('북아현  ·  그림책 언덕',0,.577,4.543,5.396,.699,'#86273d','#ffe594',true);
  p.glow(-2.4,6.46,-3.1,9.16,0xff8a34);p.glow(1.226,10.2,-.94,1.59,0xff4141);
  k.pool(...e.target,e.angle,26,19,0xff9149)
}

function basket(p){
  p.tube([0,.012,0],[0,.778,0],1.07,wood,false,1.22,24);
  for(let i=0;i<6;i++)p.ring(0,.104+i*.113,0,1.08+i*.023,.057,i%2?0xc17839:0xe3994c,false,PI/2);
  for(let j=0;j<24;j++){
    const a=j*TAU/24;
    p.tube([1.064*sin(a),0,1.064*cos(a)],[1.218*sin(a),.843,1.218*cos(a)],.035,0x7e4732);
    if(j%6===3){
      p.tube([1.183*sin(a),.68,1.183*cos(a)],[2.426*sin(a),5.66,2.426*cos(a)],.039,cream);
      p.oval(1.253*sin(a),.487,1.253*cos(a),.194,.261,.184,berry)
    }
  }
  p.ring(0,.784,0,1.212,.088,paper,true,PI/2);
  p.ring(0,.887,0,1.21,.051,berry,false,PI/2);
  for(let j=0;j<10;j++){
    const a=TAU*j/10;
    p.oval(1.275*sin(a),.705,1.275*cos(a),.056,.068,.056,0xffdc64,true)
  }
}
function kitten(p){
  const fur=0xffce8b,orange=0xe6783b,choc=0x5a2b39;
  const oval=(x,y,z,w,h,d,c,lit=false)=>p.add(new T.SphereGeometry(1,32,22).scale(w,h,d),c,x,y,z,lit);
  basket(p);
  const Y=7.533;
  oval(0,Y,0,4.31,3.71,3.93,fur);
  // Muzzle, whiskers, ears and the cheeks on the curved envelope.
  for(const s of [-1,1]){
    const shape=[[1.11,10.35],[3.53,12.42],[3.825,12.362],[4.05,9.041],[3.69,8.597]].map(([x,y])=>[s*x,y]);
    silhouette(p,shape,-1.019,2.189,orange);
    silhouette(p,[[1.732*s,10.162],[3.499*s,11.809],[3.723*s,9.25]],1.191,.112,0xff8f8c,true);
    oval(s*1.03,6.76,3.567,1.313,1.064,.395,0xffedc6);
    oval(s*1.494,7.882,3.689,.327,.49,.156,choc);
    p.oval(s*1.452-.068,8.04,3.85,.112,.141,.055,cream,true);
    oval(s*2.355,7.15,3.232,.498,.257,.138,0xff907d,true);
    for(let j=0;j<3;j++){
      const h=7.055-j*.366;
      p.tube([s*2.587,h,3.018],[s*(4.397-j*.142),h+.26-.31*j,2.685],.045,choc)
    }
    for(let j=0;j<7;j++){
      const t=j/7,u=(j+1)/7;
      p.tube([s*t*.618,6.993-.225*sin(t*PI),3.991],[s*u*.618,6.993-.225*sin(u*PI),3.991],.052,choc)
    }
    for(let j=0;j<2;j++){
      const y=8.632-j*.801;
      p.tube([s*(3.53+.258*j),y+.168,2.1],[s*(3.137+.286*j),y,2.663],.219,orange,false,.061)
    }
    // Bow at the base of the gas bag.
    p.oval(s*.713,4.276,1.95,.827,.514,.401,0xe43253);
    p.box(s*.467,3.655,1.953,.448,.982,.163,berry,false,0,s*.366)
  }
  for(let j=-1;j<=1;j++)for(let i=0;i<8;i++){
    const node=t=>{
      const a=.257+t*.94;
      return [j*.888*cos(a),Y+3.718*sin(a),3.932*cos(a)*Math.sqrt(1-(j*.888/4.31)**2)]
    };
    p.tube(node(i/8),node((i+1)/8),.08+.024*i,orange,false,.104+.024*i)
  }
  p.oval(0,7.283,3.973,.201,.144,.108,choc);
  p.tube([0,7.213,3.99],[0,6.985,3.99],.05,choc);
  p.ring(0,4.389,0,2.235,.169,berry,false,PI/2);
  p.oval(0,4.222,2.354,.385,.385,.355,gold,true);
  p.box(0,4.116,2.71,.305,.056,.046,choc);
  for(const s of [-1,1])star(p,s*2.9,5.026,1.671,.326,gold)
}
function satellite(p,tone){
  basket(p);
  // Individual gores meet at the crown and narrow at the throat.
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    const panel=new T.SphereGeometry(3.03,5,14,a,TAU/12+.001,0,2.775).scale(1,1.168,1);
    p.add(panel,i%2?tone:paper,0,6.133,0,i%2===1);
    p.tube([sin(a)*1.57,3.13,cos(a)*1.57],[sin(a)*2.913,5.08,cos(a)*2.913],.038,gold,true)
  }
  p.ring(0,2.861,0,1.134,.13,berry,false,PI/2);
  p.ring(0,5.093,0,2.919,.097,gold,true,PI/2)
}
function lanternFabric(k,parts){
  // Preserve the warm pigment in the envelope after sunset. Light only
  // the fabric and basket of this installation, not the whole district.
  const brightness={value:0};
  for(const root of parts)root.traverse(m=>{
    if(!m.material?.isMeshLambertMaterial)return;
    m.material.onBeforeCompile=shader=>{
      shader.uniforms.balloonLight=brightness;
      shader.fragmentShader='uniform float balloonLight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight+=balloonLight*diffuseColor.rgb*vec3(.62,.514,.387);
        #include <opaque_fragment>
      `)
    }
  });
  k.tick((t,night)=>{brightness.value=night*(.95+.05*sin(t*2.97))})
}
function balloon(k,e,p){
  const cat=paintedModel(kitten),others=[];
  k.group.add(cat);cat.rotation.y=e.angle;
  for(const [i,[x,y,z,r,c]] of [[-7.36,4.72,-4.29,.673,0xf5627c],[8.009,1.68,-4.322,.76,0x339597],[11.62,8.856,-8,.53,0xf98949],[-12.454,9.17,-7.3,.44,0x9370cf]].entries()){
    const other=paintedModel(q=>satellite(q,c));
    other.scale.setScalar(r);other.rotation.y=e.angle;
    k.group.add(other);others.push({other,x,y,z,i})
  }
  lanternFabric(k,[cat,...others.map(o=>o.other)]);
  k.tick(t=>{
    const height=altitude(t,k.showtime??t);
    cat.position.set(...p.point(0,height,0));
    for(const {other,x,y,z,i} of others){
      other.position.set(...p.point(x+.54*sin(.499*t+i),y+cos(i+t*.815)*.5+height*(i<2?.82:.974),z));
      other.rotation.z=.062*sin(t*.883+i)
    }
  });
  p.cyl(0,.143,0,5.23,.297,0x8c413f);
  p.cyl(0,.299,0,4.896,.065,0xc77948);
  for(let i=0;i<36;i++){
    const a=TAU*i/36;
    p.ball(5.06*sin(a),.332,5.06*cos(a),.094,.107,.094,0xffd167,true);
    if(i%3===0)p.glow(5.026*sin(a),.467,5.026*cos(a),1.311,0xff914c);
    if(i%3===1)p.box(4.074*sin(a),.342,4.074*cos(a),.88,.022,.461,cream,a)
  }
  p.sign('충정로   ✦   하늘 여행',0,.618,5.264,4.187,.726,'#26465b','#ffe19b',true);
  for(const d of [-1,1]){
    const a=d*4.032,b=d*2.88;
    for(const x of [a,b]){
      p.cyl(x,.821,2.79,.083,1.387,brass);
      p.ball(x,1.629,2.79,.123,.123,.123,cream,true)
    }
    strand(k,p.point(a,1.5,2.79),p.point(b,1.5,2.79),.321,4,[gold,cream],.063)
  }
  k.pool(...e.target,e.angle,21,21,0xff964f)
}
function garden(k,e,p,i){
  const rand=rng(1812+i);
  for(const side of [-1,1]){
    // Leave a broad approach from the sidewalk and an open space at the lens.
    const u=side*11.3;
    for(let j=0;j<3;j++){
      const [x,,z]=p.point(u+side*rand(-1.22,1.31),0,-6.18+j*4.85);
      k.tree(x,z,rand(.974,1.352),i?1:0)
    }
    for(let j=0;j<2;j++){
      const a=u+side*(j?1.03:-1.7),v=j?9.21:3.37;
      p.box(a,.164,v,4.31,.325,1.682,0xb3734a);
      p.box(a,.36,v,4.392,.125,1.73,cream);
      p.box(a,.437,v,4.136,.071,1.545,0x593636);
      for(let n=0;n<43;n++){
        const b=a+rand(-1.89,1.89),c=v+rand(-.537,.537),h=rand(.538,.934);
        k.bud(...p.point(b,h,c),.268,.257,.247,n%2?0x4c7552:0x7d9144);
        k.bud(...p.point(b,h+.203,c),.153,.158,.144,[0xff9766,0xffefb4,0xff7992,0xffb1b8][n%4],true)
      }
      const post=a+.261*side;
      p.cyl(post,2.425,v,.094,4.51,ink);
      p.ball(post,4.867,v,.311,.402,.313,paper,true);
      p.cyl(post,5.317,v,.416,.373,jade,.064);
      p.glow(post,4.818,v,3.12,0xffac4c)
    }
    strand(k,p.point(u-side*1.439,4.611,3.37),p.point(u+side*1.291,4.611,9.21),1.21,13,[gold,cream,0xff8278],.105);
    // Paper flags on a graduation of heights behind the garden.
    for(let j=0;j<3;j++){
      const a=side*(9.45+j*2.49);
      p.cyl(a,3.46,-7,.062,6.95,brass);
      p.ball(a,7.024,-7,.114,.126,.114,gold,true);
      p.sign((i?['하늘','여행','충정로']:['종이','서울','북아현'])[j].split('').join('\n'),a,4.672,-6.92,1.312,4.272,[0x993549,0x126060,0x8c4a31][j],cream,true)
    }
  }
  strand(k,p.point(-9.45,6.964,-7),p.point(9.45,6.964,-7),1.536,32,[gold,cream,0xff8e7b],.094)
}
export function hillArt(k,owns){
  for(const [i,e] of hillScenes.entries()){
    if(!owns(...e.target))continue;
    k.feature=e.key;
    const p=face(k,...e.target,e.angle);
    garden(k,e,p,i);
    (i?balloon:paperCity)(k,e,p)
  }
}
