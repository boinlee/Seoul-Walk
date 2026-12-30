// Street scenery follows the directed OSM carriageways. Only vehicles in
// the current view neighbourhood own a mesh. The walking mesh stays free.
import * as T from 'three';
import {makeKit} from './kit.js';
import {vehiclePose,visibleRoads,yieldSpeed,hidesWalker} from './busway.js';
const {sin,cos,min,max,floor,abs,hypot,PI}=Math;
const tire=0x292533,glass=0x384157,silver=0xd1c6b2,cream=0xfff1c8,white=0xfff9cc;
const paint=[0x2670bc,0x57a143,0xed702f,0xf4ebd7,0x42776e,0x7a5263];
let shadow;
function contact(k,w,d){
  if(!shadow){
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d');
    g.shadowColor='#180f2c';g.shadowBlur=10;g.fillStyle='#180f2c';
    g.beginPath();g.roundRect(13,13,102,102,18);g.fill()
    shadow=new T.CanvasTexture(c)
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:shadow,opacity:.59}));
  mesh.rotation.x=-PI/2;mesh.position.y=.009;k.group.add(mesh);
  return mesh
}
// Curved beltline and a tapered bonnet. Each ring is a rounded rectangle.
function shell(k,rings,color){
  const v=[],idx=[];
  for(const [y,w,rear,front,r] of rings){
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const a=(j+i/3)*PI/2;
      v.push((j===0||j===3?w-r:r-w)+r*cos(a),y,(j<2?front-r:rear+r)+r*sin(a))
    }
  }
  const n=rings.length*16;
  for(let i=16;i<n;i++){
    const j=i%16===15?i-15:i+1;
    idx.push(i-16,i,j,j,j-16,i-16)
  }
  for(let i=n-15;i<n-1;i++)idx.push(n-16,i+1,i);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshLambertMaterial({color}));m.receiveShadow=true;k.group.add(m)
}
function saloon(k,kind){
  const taxi=kind===2,hatch=kind===4,c=paint[kind];
  shell(k,[[.18,.78,-1.93,2.01,.26],[.36,.914,-2.16,2.213,.29],[.728,.929,-2.13,2.14,.257],[.875,.882,-2.01,1.978,.24],[.954,.889,-1.763,1.327,.246]],c);
  shell(k,[[.881,.832,hatch?-1.923:-1.65,1.253,.216],[1.366,.732,hatch?-1.608:-1.08,.502,.165],[1.448,.691,hatch?-1.431:-.942,.33,.168]],glass);
  const back=hatch?-1.549:-1.041;
  shell(k,[[1.389,.739,back,.406,.182],[1.492,.676,back+.139,.241,.191]],c);
  for(const s of [-1,1]){
    k.box(s*.919,.51,.01,.035,.113,3.77,taxi?0xffc159:silver);
    k.box(s*.841,.935,-.241,.053,.055,2.67,c);
    k.box(s*.792,1.166,-.277,.069,.563,.104,tire,0,0,s*.191);
    k.rod([s*.796,.926,1.13],[s*.62,1.429,.366],.047,c);
    k.rod([s*.79,.937,hatch?-1.826:-1.53],[s*.65,1.447,back+.055],.055,c);
    for(const z of [-1.038,-.126])k.box(s*.914,.794,z,.044,.045,.196,silver);
    k.box(s*.953,1.03,.779,.205,.101,.225,c,.11*s);
    k.box(s*.953,1.037,.667,.174,.066,.021,silver);
    k.box(s*.618,.641,2.153,.424,.147,.073,white,.13*s,0,0,true);
    k.box(s*.641,.657,-2.145,.412,.184,.07,0xff402e,-s*.192,0,0,true);
    k.box(s*.593,.657,-2.188,.282,.036,.013,0xffb550,-s*.092,0,0,true)
  }
  k.box(0,.515,2.181,.766,.293,.098,tire);
  k.box(0,.628,2.238,.764,.032,.018,silver);
  k.box(0,.438,-2.157,1.566,.081,.066,silver);
  if(taxi){
    k.box(0,1.521,-.273,.618,.116,.234,tire);
    k.box(0,1.64,-.273,.547,.19,.203,0xffcb51,0,0,0,true);
    for(const s of [-1,1]){
      k.sign('택시',0,1.639,-.273+s*.107,.516,.173,s<0?PI:0,'#ffda59','#392a38');
      k.sign('서울택시',s*.945,.665,.351,.793,.206,s*PI/2,'#ea7736','#fff6c2');
      for(let i=-4;i<=4;i++)k.box(.937*s,.481,-.386+i*.136,.042,.079,.118,i%2?cream:tire)
    }
  }
}
function cityBus(k,kind){
  const c=paint[kind],strip=kind?'#3a8239':'#1a59a5',banner=kind?'골목 순환':'노을 산책';
  shell(k,[[.26,1.082,-4.663,4.693,.291],[.448,1.218,-4.798,4.798,.303],[1.268,1.218,-4.793,4.803,.307]],c);
  shell(k,[[1.22,1.21,-4.769,4.786,.232],[2.826,1.211,-4.748,4.632,.244],[2.919,1.194,-4.719,4.537,.283]],tire);
  shell(k,[[2.853,1.226,-4.757,4.583,.248],[3.043,1.13,-4.71,4.491,.262]],c);
  k.box(0,3.108,-1.088,1.721,.201,3.776,silver);
  for(let i=-3;i<4;i++)k.box(0,3.218,-1.034+i*.359,1.39,.033,.144,glass);
  k.box(0,1.903,4.756,2.022,1.136,.056,glass,0,-.094);
  for(const s of [-1,1]){
    k.rod([s*.468,1.369,4.858],[s*.217,1.821,4.827],.021,tire);
    k.rod([s*.672,1.813,4.827],[s*.082,1.816,4.822],.018,tire)
  }
  k.sign(banner+'   01',0,2.628,4.704,1.961,.334,0,'#21293c','#ffdf66',true);
  k.box(0,1.898,-4.777,2.124,1.002,.044,glass);
  k.box(0,2.329,-4.807,1.974,.035,.026,0xffd08f,0,0,0,true);
  k.box(0,1.892,-4.811,.051,.932,.034,tire);
  k.sign(banner,-.319,2.547,-4.811,1.164,.302,PI,'#182330','#ffdd7d',true);
  k.sign('서울에서 만나요',0,1.673,-4.822,1.818,.377,PI,strip,'#fffbe0');
  k.sign('01',.632,2.512,-4.771,.598,.402,PI,'#21293c','#ffda62',true);
  for(let j=-1;j<=1;j++)k.box(0,.96+j*.099,-4.805,1.372,.031,.037,tire);
  for(const s of [-1,1]){
    k.box(1.22*s,1.158,0,.02,.129,9.044,cream);
    k.box(1.22*s,.43,0,.026,.136,8.981,0x334156);
    for(let i=0;i<7;i++){
      const z=-3.891+i*1.302;
      if(s<0&&(i===3||i===6)){
        k.box(-1.227,1.479,z,.057,2.376,1.244,tire);
        for(const j of [-1,1]){
          k.box(-1.263,1.63,z+.279*j,.025,1.834,.47,glass);
          k.box(-1.28,1.281,z+.279*j,.033,.036,.432,0xffb437)
        }
        continue
      }
      k.box(s*1.221,2.031,z,.038,1.165,1.212,glass);
      k.box(s*1.245,2.532,z,.016,.045,1.176,0xffd397,0,0,0,true);
      k.box(s*1.25,2.278,z,.026,.043,1.209,tire);
      for(const j of [-1,1]){
        const v=z+j*.276;
        k.box(s*1.244,1.536,v,.041,.181,.425,0x577592);
        if((i+(j===s?0:1))%3===0)continue;
        k.box(s*1.269,1.627,v,.055,.207,.328,tire);
        k.ball(s*1.28,1.829+(i%2)*.028,v,.047,.148,.134,tire)
      }
    }
    k.sign('01  '+banner,s*1.24,.843,-2.76,2.993,.459,s*PI/2,strip,'#fff6d8');
    k.sign('서울  •  산책',s*1.24,.863,1.859,1.947,.365,s*PI/2,'#fff2d5',strip);
    k.box(s*.778,.796,4.798,.412,.198,.093,white,0,0,0,true);
    k.box(s*.862,.887,-4.798,.239,.408,.081,0xff422e,0,0,0,true);
    k.rod([s*1.011,2.736,4.34],[s*1.45,2.693,4.743],.047,tire);
    k.box(s*1.445,2.412,4.713,.233,.51,.189,tire);
    k.box(s*.587,1.184,4.816,.926,.061,.021,cream);
    k.rod([s*.407,1.34,4.832],[s*.147,1.815,4.824],.018,tire)
  }
}
function makeVehicle(scene,kind,cache){
  const bus=kind<2,w=bus?1.21:.903,d=bus?4.77:2.16;
  const k=makeKit(new T.Group(),{},cache,256,true);
  if(bus)cityBus(k,kind);else saloon(k,kind);
  const shade=contact(k,w*2.89,d*2.66);
  cache.set('shadow',shadow);
  for(const s of [-1,1]){
    k.box(0,.488,s*(d+.084),.488,.144,.031,kind<=2?0xffc641:cream);
    k.glow(s*w*.68,bus?.824:.634,d+.129,2.029,0xffdc9b);
    k.glow(s*w*.69,.722,-d-.108,1.648,0xff4529);
    k.pool(s*w*.73,d+2.258,0,3.405,8.331,0xffde9c);
    k.pool(s*w*.73,-d-.453,0,1.735,3.123,0xff4829)
  }
  const wheels=new T.Group(),axle=makeKit(wheels);
  const r=bus?.454:.326;
  for(const side of [-1,1])for(const i of [-1,1]){
    const z=bus?i*2.949-.13:i*1.394;
    k.rod([side*(w-.183),r,z],[side*(w+.069),r,z],r,tire);
    k.rod([side*(w+.063),r,z],[side*(w+.087),r,z],r*.629,silver);
    k.rod([side*(w+.084),r,z],[side*(w+.092),r,z],r*.41,glass);
    if(i===1)for(let j=0;j<3;j++)axle.box(side*(w+.098),0,0,.02,.068,r*.89,silver,0,j*PI/3)
  }
  // One rigid hubcap pair on each axle. Both use the same buffers.
  axle.finish();wheels.position.set(0,r,bus?2.819:1.394);
  const back=wheels.clone();back.position.z=bus?-3.079:-1.394;
  k.group.add(wheels,back);k.finish();scene.add(k.group);
  k.group.traverse(o=>{o.castShadow=false;o.receiveShadow=false});
  return {kind,group:k.group,dispose:k.dispose,draw(q,night){
    k.group.position.set(q.x,0,q.z);k.group.rotation.y=q.yaw;
    wheels.rotation.x=back.rotation.x=q.m/r;
    shade.material.opacity=.62-.162*night;
    k.update(q.m,night)
  }}
}

// Preserve phase at cell boundaries. Brake the stream on approach to a
// pedestrian, then accelerate gradually once the lane is clear.
export function traffic(scene,touch){
  const flows=new Map(),pool=[],cache=new Map();
  const limit=touch?9:13,radius=touch?87:106;
  let previous=0,px,pz;
  function update(t,night,position,cam,ride){
    const {x,z}=position,dt=min(.08,max(0,t-previous));previous=t;
    // Estimate the walker's velocity from the last rendered step. A camera
    // jump, a return from a shop or a long pause is not a crossing.
    const moving=dt>.001&&hypot(x-px,z-pz)<dt*16;
    const vx=moving?(x-px)/dt:0,vz=moving?(z-pz)/dt:0;
    px=x;pz=z;
    const roads=visibleRoads(x,z,radius+6),jobs=[];
    for(const road of flows.keys())if(!roads.has(road))flows.delete(road);
    for(const [road,{d,dist}] of roads){
      const id=road.id,step=road.key?44:52+id%4*4;
      const speed=road.key?14.12:9.86+id%4;
      if(!flows.has(road))flows.set(road,{m:t*speed+id*37,v:speed});
      const flow=flows.get(road);
      const slot=floor((d-flow.m)/step);
      let target=speed;
      for(let j=slot-3;j<=slot+3;j++){
        const ordinal=(id*51+j+158400)%11;
        const kind=[0,3,2,4,3,1,2,5,4,3,2][ordinal];
        const m=flow.m+j*step+sin(j*3.64+id)*7;
        if(m<6||m>road.length-6||abs(m-d)>radius+1)continue;
        const q=vehiclePose(road,m,road.offset??(road.key?-1.18:.36),kind<2?4.22:1.37);
        const dx=x-q.x,dz=z-q.z,s=sin(q.yaw),c=cos(q.yaw),gap=hypot(dx,dz);
        if(gap>radius)continue;
        const along=dx*s+dz*c,across=abs(dx*c-dz*s),half=kind<2?4.93:2.34;
        if(!ride&&dist<14&&along>0&&along<42){
          target=yieldSpeed(target,along,dx*c-dz*s,vx*s+vz*c,vx*c-vz*s,half)
        }
        const cx=cam.position.x-q.x,cz=cam.position.z-q.z;
        if((abs(along)<half+1.64&&across<1.924)||
           (abs(cx*s+cz*c)<half+1.09&&abs(cx*c-cz*s)<1.708))continue;
        if(!ride&&gap<half+10&&hidesWalker(along,dx*c-dz*s,cx*s+cz*c,cx*c-cz*s,half))continue;
        if(ride?.road===road&&abs(along)<half+4.8&&across<2.69)continue;
        jobs.push({...q,m,kind,gap,half})
      }
      flow.v=min(target,flow.v+dt*3.91);
      flow.m+=dt*flow.v
    }
    for(const a of pool)a.group.visible=false;
    const selected=[];
    for(const q of jobs.sort((a,b)=>a.gap-b.gap)){
      if(selected.length>=limit)break;
      if(selected.some(a=>hypot(a.x-q.x,a.z-q.z)<.71*(a.half+q.half)))continue;
      let actor=pool.find(v=>v.kind===q.kind&&!v.group.visible);
      if(!actor){
        if(pool.filter(v=>v.kind===q.kind).length>=3)continue;
        actor=makeVehicle(scene,q.kind,cache);pool.push(actor)
      }
      actor.group.visible=true;actor.draw(q,night);selected.push(q)
    }
  }
  return {update,dispose(){for(const a of pool)a.dispose();pool.length=0;flows.clear();cache.clear()}}
}
