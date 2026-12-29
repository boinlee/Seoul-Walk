import {Reflector} from './vendor/Reflector.js';
import * as T from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {makeSky} from './sky.js';

export const V=(...a)=>new T.Vector3(...a);
export const clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp;
const {abs,cos,sin,PI,sqrt,hypot}=Math, tau=2*PI;
let seed=8976;
function rand(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
const pick=a=>a[Math.floor(rand(0,a.length))];
const groupID=(x,z)=>Math.floor((x+12)/24)+'_'+Math.floor((z+12)/24);
const bridges=[-26,0,26];
export function land(x,z){
  let r=hypot(x-25,z+57);
  return 7*(1-T.MathUtils.smoothstep(r,6.3,21.5));
}
export function height(x,z){
  if(z<=-9.5||z>=.5)return land(x,z);
  if(abs(x+13)<1.12)return -.25;
  return .33*sin((.5-z)*PI/10);
}
const obstacles=[];
export function wall(x,z,w,d,top=1){
  obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2,top]);
}
export function blocked(x,z,cam=false){
  if(!cam&&z<.5&&z> -9.5&&abs(x+13)>.82&&!bridges.some(b=>abs(x-b)<(b?1.67:2.81)))return true;
  const r=cam?.18:.32;
  for(const [a,b,c,d,h] of obstacles)if((!cam||h>1.7)&&x>a-r&&x<c+r&&z>b-r&&z<d+r)return true;
  return false;
}
export async function world(root,progress){
  const scene=new T.Group(),horizon=new T.Group();root.add(scene,horizon);
  const texloader=new T.TextureLoader(),cache=new Map(),gltf=new GLTFLoader(),models={};
  const textures=['paving','bricks','trail',...Array.from({length:4},(_,i)=>'leaves'+i),...[0,1,2,3,4,5].flatMap(i=>['flag'+i,'sign'+i,'menu'+i])];
  const scenenames=['dabang','hanok','village','gate','tower'];
  let loaded=0;
  const done=()=>progress(++loaded/(textures.length+scenenames.length));
  const sky=makeSky();root.add(sky);
  await Promise.all([...textures.map(async n=>{
    const t=await texloader.loadAsync('./assets/'+n+'.webp');
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=n.startsWith('leaves')?1:4;t.wrapS=t.wrapT=T.RepeatWrapping;
    cache.set(n,t);done()
  }),...scenenames.map(async n=>{
    const g=await gltf.loadAsync('./assets/'+n+'.glb');models[n]=g.scene;
    g.scene.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material.side=T.DoubleSide;
      if(m.material.name.includes('hanji')){m.material.emissive.setHex(0xff9f48);m.material.emissiveIntensity=.48;}
    }});done()
  })]);
  const lod=[],twinkles=[];
  function model(n,x,y,z,ry=0,k=1,far=false){
    const m=models[n].clone();m.position.set(x,y,z);m.rotation.y=ry;m.scale.setScalar(k);scene.add(m);
    if(far)m.traverse(o=>o.castShadow=false);
    if(n==='dabang'||n==='hanok'){
      const l=models.village.clone();l.position.copy(m.position);l.rotation.y=ry;l.scale.copy(m.scale);scene.add(l);lod.push([m,l]);
    }
    return m
  }
  const paint=new T.MeshLambertMaterial(),flat=new T.MeshBasicMaterial(),double=new T.MeshBasicMaterial({side:T.DoubleSide});
  const geo={box:new T.BoxGeometry(),round:new T.CylinderGeometry(1,1,1,10),pot:new T.CylinderGeometry(1,.73,1,12),spire:new T.CylinderGeometry(.12,1,1,8),taper:new T.CylinderGeometry(.61,1,1,8),ball:new T.SphereGeometry(1,10,7),rock:new T.IcosahedronGeometry(1,0),panel:new T.PlaneGeometry()};
  const batch=new Map(), dummy=new T.Object3D(),axis=V(0,1,0);
  function inst(g,mat,c,x,y,z,w,h,d,ry=0,rx=0,rz=0,casts=true){
    if(typeof g==='string')g=geo[g];
    const key=[g.id,mat.id,casts,groupID(x,z)].join('.');
    if(!batch.has(key))batch.set(key,{g,mat,casts,arr:[]});
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
    batch.get(key).arr.push(dummy.matrix.clone(),new T.Color(c));
  }
  function box(x,y,z,w,h,d,c,ry=0,mat=paint,rx=0,rz=0){inst('box',mat,c,x,y,z,w,h,d,ry,rx,rz,mat===paint)}
  function orb(x,y,z,w,h,d,c,mat=paint,ang=0){inst('ball',mat,c,x,y,z,w,h,d,ang,0,0,mat===paint)}
  function rod(a,b,r,c,g='round',mat=paint){
    const m=a.clone().lerp(b,.5),dir=b.clone().sub(a),l=dir.length();
    const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(axis,dir.normalize()),'YXZ');
    inst(g,mat,c,m.x,m.y,m.z,r,l,r,e.y,e.x,e.z,mat===paint)
  }
  function cyl(x,y,z,r,h,c,g='round',mat=paint){inst(g,mat,c,x,y,z,r,h,r,0,0,0,mat===paint)}
  const white=0xffffff,wood=0x7c4231,ink=0x3a2d39,brass=0xe8a353,deep=0x322537,iron=0x3f3741,rock=0xb6a59a;
  const panels={};
  function sign(n,x,y,z,w,h,ry,rx=0){
    const mat=panels[n]??=new T.MeshBasicMaterial({map:cache.get(n),side:T.FrontSide});
    inst('panel',mat,white,x,y,z,w,h,1,ry,rx,0,false)
  }
  function tile(n,x,y,z,w,d,sy=7,ry=0,rx=-PI/2){
    let t=cache.get(n).clone();t.repeat.set(w/sy,d/sy);t.needsUpdate=true;
    let m=new T.Mesh(geo.panel,new T.MeshLambertMaterial({map:t,side:T.DoubleSide}));
    m.scale.set(w,d,1);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');m.receiveShadow=true;scene.add(m);return m
  }
  // Grounded shadows and pools of lamplight, in addition to the full directional shadow map.
  function radial(stops){
    let a=document.createElement('canvas');a.width=a.height=128;
    let c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
    stops.forEach(([o,k])=>g.addColorStop(o,'rgba(255,255,255,'+k+')'));c.fillStyle=g;c.fillRect(0,0,128,128);
    return new T.CanvasTexture(a);
  }
  let soft=radial([[0,1],[.37,.74],[.78,.16],[1,0]]);
  const contact=new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,opacity:.53,color:0x3a213d}),
    pool=new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,opacity:.44,color:0xff9933,blending:T.AdditiveBlending});
  function shade(x,z,w,d,y=.014,light=false){
    inst('panel',light?pool:contact,white,x,y,z,w,d,1,0,-PI/2,0,false)
  }
  const glowmap=radial([[0,1],[.075,.98],[.18,.44],[.39,.15],[.68,.052],[1,0]]);
  const glowM=new T.SpriteMaterial({map:glowmap,transparent:true,opacity:.99,depthWrite:false,blending:T.AdditiveBlending,color:0xff9e39});
  function glow(x,y,z,r,amp=.07){
    let glow=new T.Sprite(glowM);glow.position.set(x,y,z);glow.scale.set(r,r,1);scene.add(glow);twinkles.push([glow,r,rand(0,9),amp,V(x,y,z)])
  }
  tile('paving',0,0,22.25,98,43.5,8);tile('paving',0,0,-22.25,98,25.5,8.9);
  tile('trail',0,-.019,-56,98,42,9);
  // A smoothly terraced hill with a granite approach and a summit terrace.
  const hillG=new T.PlaneGeometry(98,42,156,84);hillG.rotateX(-PI/2);
  const hp=hillG.attributes.position;
  for(let i=0;i<hp.count;i++){hp.setY(i,land(hp.getX(i),hp.getZ(i)-56))}
  hillG.computeVertexNormals();
  const grass=cache.get('trail').clone();grass.repeat.set(10,5);grass.needsUpdate=true;
  const hill=new T.Mesh(hillG,new T.MeshLambertMaterial({map:grass,color:0xbabe84}));hill.position.z=-56;hill.receiveShadow=true;scene.add(hill);
  for(let i=0;i<55;i++){
    const z=-35.2-i*.39,y=land(25,z-.2)+.025;
    box(25,y-.16,z,5.1,.32,.397,i%2?0xc5ada0:0xcdb8a1);
    for(const s of [-1,1])box(25+s*2.64,y-.08,z,.25,.29,.397,rock)
  }
  cyl(25,6.94,-57,6.6,.29,0xcfbbb1);model('tower',25,7.08,-57,0,.742);wall(25,-57,3.95,3.95,32);
  model('gate',0,0,-27);for(let s of [-1,1]){
    wall(s*4,-27,3.62,6.1,6);wall(s*12.18,-27,4.2,6.1,6);
    box(s*27.1,1.5,-27,26.1,3,1.1,0xe0caba);wall(s*27.1,-27,26.1,1.2,3);
    for(let j=0;j<3;j++)box(s*27.1,2.93+j*.18,-27,26.5,.195,1.94-j*.53,[ink,0x47445d,0x716273][j]);
    for(let j=0;j<19;j++){
      const x=s*(14.5+j*1.4);box(x,.594,-27,1.36,1.188,1.2,0x998d8c);box(x,1.35,-27,1.42,.27,1.21,0xc4afa1)
    }
  }
  // Curbs, gutters and two pale stone strips running down the lane.
  for(let s of [-1,1]){
    for(let side of [3.26,4.68]){
      box(s*side,.009,20,.17,.025,32,0xa29393)
      for(let i=0;i<34;i++)box(s*side,.026,4+i*.955,.125,.022,.933,0xcbbbaf);
    }
    for(let z=5;z<36;z+=5){
      box(s*3.04,.02,z,.22,.029,.67,0x5e5260);
      for(let j=-4;j<=4;j++)box(s*3.04,.039,z+j*.069,.224,.013,.024,0xa49088)
    }
  }
  function streetlight(x,z,y=0,k=1){
    const Y=v=>y+v*k;
    shade(x,z,k*1.23,k*.79,y+.038); if(!y)shade(x,z,4.4,4.2,.046,true);
    for(let [a,r,h,c,g] of [[.15,.247,.3,iron],[.36,.17,.16,brass],[.58,.145,.34,ink],[1.71,.085,2.32,iron],[2.74,.169,.085,brass],[2.89,.2,.2,iron],[3.08,.374,.12,ink],[3.52,.293,.78,0xffebaa],[3.94,.425,.108,ink],[4.094,.459,.274,ink,'spire'],[4.25,.073,.16,brass]]){
      cyl(x,Y(a),z,r*k,h*k,c,g||'round',a===3.52?flat:paint)
    }
    for(let j=0;j<6;j++){
      let a=j*PI/3;
      cyl(x+.3*k*cos(a),Y(3.52),z+.3*k*sin(a),.023*k,.796*k,iron)
    }
    for(let yy of [3.24,3.8])cyl(x,Y(yy),z,.315*k,.038*k,brass);
    orb(x,Y(4.36),z,.09*k,.124*k,.09*k,brass);glow(x,Y(3.5),z+.074,4.18*k,.15);
    wall(x,z,.34,.34);
  }
  for(let s of [-1,1]){
    for(let z of [5.2,15.5,25.9,34.65])streetlight(s*3.57,z+(s===1?.3:0),0,.89);
    for(let i=-3;i<=3;i++)if(i!==0)streetlight(i*10.5,s===1?1.59:-10.65,0,.79)
    for(let i=0;i<6;i++){const z=-36-i*3.2;streetlight(25+s*3.04,z,land(25+s*3.04,z),.75)}
    for(let x of [6,16,26,36])streetlight(s*x,-19.6,0,.88);
  }
  function lantern(x,y,z,red=true){
    const r=.255;
    orb(x,y,z,r,.336,r,red?0xff6436:0xffc15c,flat);
    for(let j=-3;j<=3;j++)cyl(x,y+j*.073,z,r*sqrt(1-(j*.073/.34)**2)+.006,.015,red?0xc24931:0xc37535);
    for(let s of [-1,1])cyl(x,y+.31*s,z,.146,.082,ink);
    cyl(x,y+.47,z,.015,.27,iron);cyl(x,y-.427,z,.045,.16,0xbf3225);
    glow(x,y,z,1.82)
  }
  function planter(x,z,r=.36,pickColor=0xffb836){
    shade(x,z,1.45*r*2,r*2);
    const clay=pick([0x8c493a,0xbd674a,0x4b665e,0x855644,0x645166]);
    cyl(x,r*.53,z,r,r*1.04,clay,'pot');cyl(x,r,z,r*1.07,r*.19,clay);cyl(x,r*1.1,z,r*.92,.025,0x49342d);
    for(let i=0;i<13;i++){
      let a=rand(0,tau),b=rand(.28,1.06)*r,yy=rand(1.28,2.18)*r;
      let tx=x+b*cos(a),tz=z+b*sin(a);
      rod(V(x,r,z),V(tx,yy,tz),r*.105,pick([0x5e7534,0x728439,0x435f40]),'taper');
      if(i%2===1)orb(tx,yy,tz,.105,.082,.105,i%3?pickColor:0xffecbc);
    }
  }
  function storefront(side,z,i){
    let x=side*7.98,ry=-side*PI/2,front=side*5.07;
    model(i%2?'hanok':'dabang',x,0,z,ry);wall(x,z,5.69,8.41,3.8);
    shade(side*5.37,z,3.5,11);
    // Hand painted facade plaque, projecting shop flag, and pavement easel.
    let m=z+side*(i%2?1:-1);
    box(front,2.7,m,2.56,.58,.104,wood,ry);sign('sign'+i,front-side*.056,2.7,m,2.48,.53,ry);
    let q=z+2.41;
    box(4.56*side,2.89,q,1.48,.09,.105,ink);
    for(let a of [3.86,4.38])cyl(a*side,2.76,q,.023,.24,brass);
    box(4.12*side,2.04,q,.79,1.44,.146,ink);
    for(let s of [-1,1])sign('flag'+i,4.12*side,2.04,q+s*.076,.74,1.383,s===1?0:PI);
    for(let j of [-1,1])lantern(4.52*side,2.415,z+j*3.53,i%2===0);
    const mx=side*3.97,mz=z-(i===1?2.18:1.16),rot=-side*.54;
    box(mx,.613,mz,.87,1.112,.108,wood,rot, -.12);
    sign('menu'+i,mx+sin(rot)*.061,.613+.008,mz+cos(rot)*.061,.767,1.01,rot,-.12);
    for(let s of [-1,1])box(mx-sin(rot)*.21+cos(rot)*s*.35,.536,mz-cos(rot)*.21-sin(rot)*s*.35,.082,1.139,.082,wood,rot,.3);
    shade(mx,mz,1.4,1);wall(mx,mz,.8,.34);
    for(let j of [-3.43,1,3.42])planter(side*rand(4.47,4.73),z+j,rand(.255,.404),pick([0xffc335,0xdb4365,0xe88135,0xff9f82]));
    if(i%2===0){
      for(let j=-5;j<=5;j++)box(side*4.67,2.42,z+1.96*side+j*.292,.91,.053,.296,j%2?0xffe5b9:0xa44437,ry,paint,-.26);
      for(let j=-5;j<=5;j++)box(side*4.24,2.227,z+1.96*side+j*.292,.07,.176,.288,j%2?0xffe5b9:0xa44437);
    }
  }
  for(let s of [-1,1]){
    for(let i=0;i<3;i++)storefront(s,9.86+10.46*i,(s===-1?[3,0,4]:[2,1,5])[i]);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      let x=s*(17.58+j*10.81),z=9.7+i*10.5;
      model('village',x,0,z,s*PI/2,1,true);wall(x,z,5.66,8.33,3.6)
    }
    for(let x of [9.8,20.9,31.83]){
      model('village',s*x,0,40.25,PI,1,true);wall(x*s,40,8.33,5.5,3.6)
    }
    for(let z of [-15.9,10.1,22.2,31.54]){
      model('village',s*39.55,0,z,-s*PI/2,1,true);wall(39.55*s,z,5.6,8.33,3.6)
    }
  }

  for(let z of [13.16,23.68,33.57]){
    const at=u=>V((u-.5)*10,(z>19?4.945:3.88)-2.8*u*(1-u)+.23*u,z+.6*u);
    for(let j=0;j<26;j++){
      let a=at(j/26),b=at((j+1)/26);
      rod(a,b,.013,deep);
      if(j%2===1)continue;
      cyl(a.x,a.y-.065,a.z,.044,.134,iron);orb(a.x,a.y-.161,a.z,.059,.075,.059,0xfffac7,flat);
      glow(a.x,a.y-.16,a.z,1.38,.19)
    }
  }
  // Cheonggyecheon. A mirrored camera captures buildings and the sky. Local
  // wave trains distort its projection, preserving the direction of the stream.
  const water=new Reflector(new T.PlaneGeometry(109,10.12),{textureWidth:640,textureHeight:384,multisample:0,shader:{
    uniforms:{...Reflector.ReflectorShader.uniforms,time:{value:0}},
    vertexShader:`uniform mat4 textureMatrix;varying vec4 vUv;varying vec2 pt;
    void main(){pt=position.xy;vUv=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 color;uniform float time;uniform sampler2D tDiffuse;varying vec4 vUv;varying vec2 pt;
    float wave(vec2 p,float t){
      return sin(p.y*14.+sin(p.x*4.-t*1.1)+t)*.41+sin(p.y*26.+cos(p.x*3.+p.y*2.-t*.83)*2.+t*1.31)*.27+sin(p.x*5.-t*1.6+sin(p.y*11.+t*.7)*3.)*.23+cos(p.y*52.+p.x*1.3-t*.93)*.14;
    }
    void main(){
      float t=time,a=wave(pt,t),b=wave(pt+vec2(3.,2.),t*.83);
      vec2 p=vUv.xy/vUv.w + vec2(.007*b,.022*a);
      vec3 col=texture2D(tDiffuse,p).rgb;
      float edge=abs(pt.y)/5.;
      col=mix(vec3(.045,.244,.293),col,.59+.12*b)+vec3(.019,.042,.05)*a;
      col=mix(col,vec3(.063,.163,.192),smoothstep(.71,1.,edge)*.53);
      col+=vec3(1.,.88,.61)*smoothstep(.7,.97,a)*smoothstep(.06,.58,b);
      col+=vec3(.5,.8,1.)*smoothstep(.89,1.,b)*.57;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  }});
  water.rotation.x=-PI/2;water.position.set(0,-.72,-4.5);scene.add(water);
  let reflect=water.onBeforeRender,prev=new T.Matrix4();
  water.onBeforeRender=function(r,s,c){
    if(abs(c.position.z+4.5)<25&&!prev.equals(c.matrixWorld)){prev.copy(c.matrixWorld);reflect.call(this,r,s,c)}
  };
  for(let side of [-1,1]){
    const z=side*5-4.5;
    tile('bricks',0,-.65,z,100,1.4,4,side===1?PI:0,0);
    for(let j=-39;j<=39;j++){
      let x=j*1.18;
      box(x,-.097,z,.987*1.18,.215,.29,rock);
      if(bridges.some(k=>abs(k-x)<(k?2.24:3.7))||abs(x+13)<1.38)continue;
      for(let k=0;k<3;k++){
        let zz=z-side*rand(.16,.94),xx=x+rand(-.63,.63),r=rand(.19,.53);
        inst('rock',paint,pick([0x877678,0x756572,0x928485]),xx,-.626,zz,r,r*.56,r*.76,rand(0,6));
        for(let l=0;l<4;l++){
          let curr=V(xx,-.615,zz+side*rand(.05,.32));
          rod(curr,curr.clone().add(V(rand(-.27,.27),rand(.23,.7),rand(-.18,.18))),.041,pick([0x888741,0xb79f46,0x7e9449]),'spire')
        }
      }
    }
    for(let i=-12;i<13;i++){
      const x=i*3.2;
      if(bridges.some(k=>abs(k-x)<(k?2.56:4.5))||abs(x+13)<2.42)continue;
      box(x,.171,z+side*.165,3.19,.315,.41,0xaaa09b);
      box(x,.36,z+side*.165,3.19,.101,.48,0xcbbaa5);wall(x,z+side*.165,3.19,.42);
      box(x,.66,z+side*.165,.29,.59,.29,iron);box(x,1,z+side*.165,.37,.32,.37,0xffeaad,0,flat);
      box(x,1.185,z+side*.165,.44,.09,.44,ink);glow(x,1,z+side*.165,1.79)
    }
  }
  for(let x of bridges){
    const w=x?4.08:6.41;
    for(let j=0;j<20;j++){
      const z=.25-j*.5,y=height(x,z);
      box(x,y-.216,z,w,.435,.505,j%2?0xaea1a1:0xbeb0ad,0,paint,.103*cos(j*PI/20));
      for(let side of [-1,1]){
        const q=x+side*w*.48;
        box(q,y+.083,z,.315,.222,.517,0xdbbda3);
        if(j%3===0){
          box(q,y+.564,z,.254,1.054,.254,rock);
          box(q,y+1.105,z,.351,.11,.351,0xcdbbae);
          orb(q,y+1.234,z,.14,.159,.14,0xbfb1aa)
        }
        for(let h of [.455,.935])box(q,y+h,z,.143,.14,.537,h===.455?0x93614c:0x763927,0,paint,.107*cos(j*PI/20))
      }
    }
    for(let side of [-1,1])for(let s of [-1,1])box(x+side*(w*.46),-.52,-4.5+s*3,.4,1.13,.76,rock)
  }
  for(let i=0;i<10;i++)cyl(-13+sin(i*2)*.069,-.588,-i,.688,.696,0x958789);
  function bench(x,z,ry=0,y=0){
    const p=(a,h,b,w,l,d,c)=>box(x+cos(ry)*a+sin(ry)*b,y+h,z-sin(ry)*a+cos(ry)*b,w,l,d,c,ry);
    for(let s of [-1,1]){p(.78*s,.241,0,.085,.482,.545,ink);p(.78*s,.73,-.23,.085,.64,.065,ink)}
    for(let j=0;j<4;j++)p(0,.5,(j-1.5)*.151,2.18,.09,.126,wood);
    for(let j=0;j<3;j++)p(0,.731+j*.137,-.194,2.18,.119,.07,0xae6143);
    if(!y)shade(x,z,2.91,1.2);wall(x,z,2.13,.636)
  }
  for(let x of [-32,-17,-7,7,17,32])for(let s of [-1,1])bench(x,-4.5+s*7.2,s===1?PI:0)
  for(let x of [-5,4])bench(25+x,-57,0,7.09);
  // The crown of each tree is built of clusters of thousands of individually
  // drawn ginkgo fans. Clusters turn in different planes around real branches.
  const blades=[0,1,2,3].map(i=>new T.MeshBasicMaterial({side:T.DoubleSide,map:cache.get('leaves'+i),alphaTest:.42}));
  // Orient clusters to the eye in the vertex shader. Local rolls stay distinct
  // as the camera turns. No paper-thin side views, including from the stairs.
  for(const m of blades){
    m.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
        vec4 mvPosition = modelViewMatrix * instanceMatrix[3];
        float roll=atan(instanceMatrix[0].y,length(instanceMatrix[0].xz));
        mat2 rot=mat2(cos(roll),sin(roll),-sin(roll),cos(roll));
        mvPosition.xy += rot*(position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz)));
        gl_Position=projectionMatrix*mvPosition;
      `);
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        diffuseColor.rgb*=mix(vec3(.73,.62,.73),vec3(1.17,1.05,1.02),vMapUv.y);
      `);
    };
  }
  const treeSpots=[];
  function tree(x,z,k,idx,near=true){
    let y=land(x,z),a=rand(0,6.28);
    if(!near && abs(x)<46 && z> -73 && z<37)wall(x,z,.36*k,.36*k,3.6);
    if(near){wall(x,z,.488*k,.488*k,3.8);treeSpots.push({x,z,idx});if(y===0)shade(x,z,3*k,2*k)}
    let p=V(x,y-.1,z), mid=V(x+cos(a)*.22*k,y+2.4*k,z+sin(a)*.25*k),top=mid.clone().add(V(.42*k*cos(a+1),1.92*k,.33*k*sin(a+1)));
    rod(p,mid,.271*k,0x5f403b,'taper');rod(mid,top,.17*k,0x674236,'taper');
    if(near)for(let i=0;i<6;i++){
      let t=i*1.047;
      rod(V(x+.145*k*cos(t),y+.55*k,z+.145*k*sin(t)),V(x+.441*k*cos(t),y,z+.441*k*sin(t)),.123*k,0x503839,'taper')
    }
    function cluster(x,y,z,u,i){
      const turn=rand(0,PI);
      {
        let b=turn;
        inst('panel',blades[idx],new T.Color().setScalar(i),x,y,z,u*rand(1.02,1.24),u*rand(.81,1.18),1,b,rand(-.465,.465),rand(-.55,.55),near);
      }
    }
    for(let j=0;j<(near?10:5);j++){
      let theta=a+j*2.39996,m=(j%3)*.55,reach=(j===0?.33:rand(1.273,2.32)-m*.39)*k;
      let base=mid.clone().lerp(top,j*.086),elbow=base.clone().add(V(cos(theta)*reach*.69,k*rand(.55,1.23),sin(theta)*reach*.69));
      let b=V(mid.x+cos(theta)*reach,y+(4.09+m+rand(-.39,.43)+j*.145)*k,mid.z+sin(theta)*reach);
      if(near){
        rod(base,elbow,.104*k,0x5b413d,'taper');rod(elbow,b,.07*k,0x754b37,'taper');
        const extra=elbow.clone().add(V(cos(theta+1.4)*.811*k,.8*k,sin(theta+1.4)*.828*k));
        rod(elbow,extra,.041*k,0x6b4138,'taper');
        cluster(extra.x,extra.y+.24*k,extra.z,k*rand(1.72,2.49),.66+rand(.02,.16));
      }else rod(base,b,.093*k,0x694939,'taper');
      cluster(b.x,b.y,b.z,rand(2.1,3.28)*k,rand(.82,1.18));
    }
    cluster(top.x,y+6.53*k,top.z,3.24*k,1.12)
  }
  for(const [x,z,k,i] of [[-3.91,25.11,1.25,0],[3.91,25.17,1.05,1],[-4.39,15.02,1.14,0],[4.26,21.21,1.245,0],[-6.1,4.2,.94,1],[9.4,4.1,.81,0],[-6.5,34.46,1.31,3],[4.41,34.58,.97,0]])tree(x,z,k,i);
  for(let s of [-1,1]){
    for(let x of [7.16,12.3,18.7,22.47,30.19,34.77,39.7]){
      tree(s*x,-11.97,rand(.72,1.14),pick([0,1,3]),x<20);if(x>9)tree(s*x,3.76,rand(.83,1.23),pick([0,0,1,2]),x<21);
    }
    for(let x of [15.8,22.5,29.6,36.3])tree(s*x,-22,rand(1,1.32),pick([0,1,3]),x<24);
    for(let j=0;j<4;j++)tree(25+s*rand(4.4,6.9),-37.5-j*4.82,rand(.77,1.03),pick([0,1,2]),true)
  }
  for(let i=0;i<140;i++){
    let x=rand(-44,44),z=rand(-78,-33);
    if((abs(x-25)<6.5&&z>-61)||hypot(x-25,z+57)<7.5||abs(x)<4)continue;
    tree(x,z,rand(.65,1.39),pick([0,2,2,1,3,2]),false)
  }
  for(let s of [-1,1])for(let j=0;j<16;j++){
    tree(s*rand(12,35),rand(5,33.52),rand(.77,1.38),pick([0,1,2,3]),false);
    tree(s*rand(41,46),rand(-20,41),rand(1,1.53),pick([1,2,3,0]),false)
  }
  for(let s of [-1,1])for(let j=0;j<5;j++)tree(s*(6+8*j),39.43,rand(.84,1.11),pick([0,3,1]),false)
  // Small fan-shaped leaves, collected around the curbs and drifting in air.
  const fan=new T.Shape();fan.moveTo(0,-.52);fan.lineTo(-.036,-.29);
  fan.quadraticCurveTo(-.32,-.098,-.55,.26);fan.quadraticCurveTo(-.29,.513,-.06,.48);
  fan.lineTo(0,.295);fan.lineTo(.08,.491);fan.quadraticCurveTo(.37,.46,.522,.268);fan.lineTo(.032,-.29);fan.lineTo(.045,-.52);fan.closePath();
  const fanG=new T.ShapeGeometry(fan,3),leafColor=[0xffbd21,0xffda3e,0xf48425,0xffaf13,0xd67e22,0xffdf72];
  for(const {x,z,idx} of treeSpots){
    for(let j=0;j<112;j++){
      const angle=rand(0,tau),r=rand(.14,5.6),tx=x+r*cos(angle),tz=z+r*sin(angle);
      if(tz> -9.47&&tz<.5||tz< -35||abs(tx)>40)continue;
      let k=rand(.059,.161);
      inst(fanG,double,pick(idx===1?[0xe54515,0xfc7522,0xf99821,0xea6626]:leafColor),tx,.032+rand(0,.009),tz,k,k,1,rand(0,tau),-PI/2+rand(-.12,.12),0,false)
    }
  }
  const air=new T.InstancedMesh(fanG,double,170),falls=[];
  for(let i=0;i<air.count;i++){
    const {x,z,idx}=pick(treeSpots);
    falls.push([x+rand(-3.8,3.8),land(x,z),z+rand(-3.7,3.7),rand(4.3,8.6),rand(0,8),rand(.6,1.4),rand(.063,.158)]);
    air.setColorAt(i,new T.Color(idx===1?0xff8226:pick(leafColor)))
  }
  air.frustumCulled=false;scene.add(air);
  // Layered mountain silhouettes and a soft, windowed skyline around the walk.
  for(let ring=0;ring<3;ring++){
    let v=[],c=[],inds=[],radius=135+ring*31;
    const baseCol=new T.Color([0xc78f93,0xe8a793,0xf2ba9c][ring]),tip=new T.Color([0x977a96,0xc0848e,0xe59f8d][ring]);
    for(let i=0;i<=840;i++){
      const a=i/840*tau;
      const h=14+ring*6+6*sin(5*a+ring)+3.3*cos(a*11+ring*2.2)+2.9*cos(a*21)+.82*sin(77*a)+rand(-.5,.5);
      for(let j=0;j<=1;j++){
        const col=j?tip:baseCol;v.push(cos(a)*radius,j?h:-6,sin(a)*radius-12);c.push(col.r,col.g,col.b)
      }
      if(i)inds.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(inds);
    horizon.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})))
  }
  const cityLights={value:0};
  function skyline(){
    const windows=document.createElement('canvas');windows.width=256;windows.height=512;
    const ctx=windows.getContext('2d');ctx.fillStyle='#997f89';ctx.fillRect(0,0,256,512);
    for(let j=0;j<19;j++)for(let i=0;i<8;i++){
      ctx.fillStyle=pick(['#7c6a80','#615873','#72657e','#746476','#ffe39e','#f5ba86']);
      ctx.fillRect(8+i*31,11+j*26,rand(19,26),18);
    }
    const map=new T.CanvasTexture(windows);map.colorSpace=T.SRGBColorSpace;
    const facade=new T.MeshBasicMaterial({map});
    facade.userData.skyline=true;
    facade.onBeforeCompile=shader=>{
      shader.uniforms.cityLights=cityLights;
      shader.fragmentShader='uniform float cityLights;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
        #include <fog_fragment>
        vec3 glass=texture2D(map,vMapUv).rgb;
        float lamp=smoothstep(.30,.86,glass.r);
        vec3 glow=mix(vec3(1.,.59,.33),vec3(1.,.91,.74),smoothstep(.43,.83,glass.g));
        gl_FragColor.rgb=mix(gl_FragColor.rgb,glow,cityLights*lamp*.96);
      `)
    };
    for(let i=0;i<195;i++){
      const a=rand(0,tau),r=rand(68,105),x=sin(a)*r,z=-cos(a)*r-9;
      if(z<-10&&abs(x)<38)continue;
      const h=rand(8,26);
      inst('box',facade,pick([0xeedeeb,0xe2d4ff,0xffeeda,0xd3d9ed]),x,h/2-3,z,rand(4,10),h,rand(4,11),a*.8,0,0,false)
    }
  }skyline();
  glow(25,33.735,-57,2.8,.39);
  // Seeded golden motes give the sun shafts a moving foreground, even away
  // from the trees. The points fade into the air before they wrap around.
  const dustN=540,dustG=new T.BufferGeometry(),dustPos=[],dustRand=[];
  for(let i=0;i<dustN;i++){
    const f=i<280;
    dustPos.push(f?sin(i*1.73)*4.52:sin(i*12.37)*32,.3+4.66*(i*67%149)/149,f?5+28*(i*157%277)/277:-52+67*(i*17%279)/279);
    dustRand.push(i*13.11)
  }
  dustG.setAttribute('position',new T.Float32BufferAttribute(dustPos,3));
  dustG.setAttribute('phase',new T.Float32BufferAttribute(dustRand,1));
  const dustM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:{value:0}},
    vertexShader:`attribute float phase; uniform float time; varying float bright;
      void main(){
        float a=time*.66+phase;vec3 p=position+vec3(cos(a*.81),sin(a)*.46,sin(a*.75));
        vec4 v=modelViewMatrix*vec4(p,1.);
        bright=(.25+.75*pow(.5+.5*sin(phase+time*2.),3.))*(1.-smoothstep(11.,27.,-v.z));
        gl_PointSize=clamp(42./max(1.,-v.z),1.,8.);
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`varying float bright;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.87,.49,bright*(1.-smoothstep(.05,.48,r)));}`});
  scene.add(new T.Points(dustG,dustM));
  // Pocket gardens frame the stairs. The paths continue through the arches
  // to the ridge, so there is always a sight line to the next landmark.
  function shrub(x,z,w,h,kind,y=land(x,z)){
    inst('panel',blades[kind],new T.Color().setScalar(rand(.63,.99)),x,y+h*.34,z,w,h,1,0,0,rand(-.28,.28),false);
  }
  for(let i=0;i<420;i++){
    const x=rand(-43,43),z=rand(-78,-36);
    if(abs(x)<3.6||hypot(x-25,z+57)<7.35||abs(x-25)<3.45&&z>-58)continue;
    const k=rand(.52,1.4),kind=pick([1,2,2,2,3]);
    for(let j=0;j<4;j++)shrub(x+rand(-.72,.72),z+rand(-.64,.64),k*rand(.89,1.88),k*rand(.51,.89),kind);
    if(i%3===1)inst('rock',paint,0x91716a,x,land(x,z)+.14,z,k,.55*k,k*.72,rand(0,PI),0,0,false)
  }
  for(let s of [-1,1]){
    for(let i=0;i<62;i++){
      const z=-35.5-i*.298,x=25+s*rand(3.31,4.63),y=land(x,z);
      shrub(x,z,rand(1.13,1.96),rand(.58,1.41),pick([0,1,2,2,3]));
      if(i%2===1)inst('rock',paint,pick([0x8b716a,0x877e83,0x936c53]),x,y+.04,z,.399,.33,.49,rand(0,PI));
    }
    for(let j=0;j<12;j++){
      const x=25+s*2.44,z=-35.7-j*1.36,y=land(25,z),z2=z-1.36,y2=land(25,z2);
      cyl(x,y+.562,z,.062,1.18,0x5b3831);
      cyl(x,y+1.154,z,.095,.089,brass);cyl(x,y+.212,z,.125,.31,ink);
      if(j<11)for(const h of [.51,1.069])rod(V(x,y+h,z),V(x,y2+h,z2),h>1?.082:.039,h>1?0x994b2b:0x5b3732)
    }
    for(let j=0;j<22;j++){
      let x=25+s*rand(1.95,2.36),z=-35.15-rand(.1,15.54);
      inst(fanG,double,pick(leafColor),x,land(25,z-.22)+.182,z,.161,.16,1,rand(0,PI),-PI/2,0,false)
    }
    for(let j=0;j<11;j++){
      let z=-38.1-j*3.57;
      if(j%3===0)streetlight(3.24*s,z,0,.765);
      for(let i=0;i<5;i++)shrub(s*rand(3.45,5.1),z+rand(-1.75,1.75),rand(1.2,2.26),rand(.5,1.3),pick([0,2,2,3]))
    }
    for(let x of [11.6,14.49,17.4]){
      // Ceremonial poles and embroidered swallowtail tabs.
      const X=s*x,z=-21.6;
      box(X,.18,z,.68,.36,.68,0xc7b4a7);box(X,.442,z,.458,.185,.458,rock);
      cyl(X,2.761,z,.056,4.86,0x783b2b);cyl(X,5.16,z,.115,.183,brass);
      orb(X,5.347,z,.118,.167,.118,0xf4bd57);
      rod(V(X-s*.2,4.889,z),V(X+s*1.16,4.889,z),.042,brass);
      const col=x===14.49?0x2e6e83:0xc33e2d;
      for(let k=0;k<12;k++){
        const u=(k+.5)/12,xx=X+s*(.115+u*.911),yy=4.802,zz=z+.064*sin(u*PI*2+.45),len=2.31+.28*abs(u*2-1);
        box(xx,yy-len/2,zz,.081,len,.039,k===0||k===11?brass:col);
        for(let h of [.14,.224,1.84,1.95])box(xx,yy-h,zz+.024,.08,.033,.016,0xf4be63)
      }
      for(let j=0;j<8;j++){
        const a=j*PI/4;orb(X+s*.575+.191*sin(a),3.84+.191*cos(a),z+.078,.076,.081,.038,0xefbb55)
      }
      orb(X+s*.575,3.84,z+.094,.093,.093,.041,0xffdc87);wall(X,z,.64,.64)
    }
    for(let z of [-22.13,-13.9])for(let x of [10.19,18.88,24.28,32.72]){
      const X=s*x;
      box(X,.203,z,2.37,.372,.832,0x93817b);box(X,.393,z,2.509,.125,.958,0xc3a991);wall(X,z,2.41,.83);
      for(let i=0;i<10;i++)shrub(X+rand(-1,1),z+rand(-.233,.233),rand(.61,.97),rand(.49,.91),i%4===0?1:2,.458)
    }
    for(let j=0;j<9;j++){
      const x=s*rand(5.53,8.36),z=rand(-69,-44);
      tree(x,z,rand(.79,1.19),pick([0,1,3]),false);
    }
  }
  tile('paving',0,.008,-55.88,5.68,41.7,8.84);
  // Royal hall. Reuse the carved brackets and tile courses of the gate asset.
  const royal=models.gate.clone();
  royal.traverse(o=>{if(o.isMesh)o.visible=/^0[3456]/.test(o.name)});
  royal.scale.set(.632,.78,.81);royal.position.set(0,-4.08,-72.98);scene.add(royal);
  box(0,.28,-72.98,14.23,.58,6.83,0xbbad9e);
  for(let j=0;j<4;j++)box(0,.078+j*.133,-68.89-j*.184,4.69,.149,.41,0xe3cdb1);
  wall(0,-72.98,14.24,6.84,9);
  for(let x of [-5.98,-3.7,-1.88,0,1.88,3.7,5.98]){
    box(x,1.59,-70.254,1.66,2.08,.143,0x823d31);
    for(let j=0;j<7;j++)box(x-.69+.23*j,1.84,-70.132,.139,1.23,.059,0xffc576,0,flat);
    for(let j=0;j<4;j++)box(x,1.377+.305*j,-70.087,1.64,.043,.062,0x804233)
  }
  // Flanking pavilions.
  for(let i=-1;i<=1;i++){
    if(i===0)continue;
    const x=i*13.4;model('village',x,0,-72.54,0,1.16,true);wall(x,-72.54,6.64,6.4,4);
    for(let s of [-1,1])lantern(x+s*3.54,2.93,-68.64,false)
  }
  for(let j=-5;j<=5;j++){
    if(j!==0&&Math.abs(j)<5){model('village',j*9.78,-.06,49,PI,1,true);wall(j*9.78,49,8.25,5.6,3.6)}
    if(j!==0)tree(j*9.6,44,1.32,j%2?0:1,false)
  }
  // Direction boards near the two ends of the main path.
  function guide(x,z,lines){
    cyl(x,1.32,z,.079,2.64,wood);box(x,2.69,z,.232,.135,.185,iron);
    for(const [j,name] of lines.entries()){
      const img=document.createElement('canvas');img.width=512;img.height=106;const c=img.getContext('2d');
      c.fillStyle=j===0?'#493233':'#325453';c.fillRect(0,0,512,106);c.strokeStyle='#ddb77a';c.lineWidth=4;c.strokeRect(7,7,498,92);
      c.fillStyle='#ffeac2';c.font='bold 55px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(name,255,57);
      const tex=new T.CanvasTexture(img);tex.colorSpace=T.SRGBColorSpace;
      let mat=new T.MeshBasicMaterial({map:tex});const y=2.32-j*.47;
      box(x,y,z+.068,1.99,.43,.121,wood);
      for(let s of [-1,1])inst('panel',mat,white,x,y,z+.068+s*.063,1.942,.401,1,s<0?PI:0,0,0,false)
    }
    wall(x,z,.26,.27)
  }
  guide(-3.56,2.52,['청계천   ·   광화문','북촌 한옥마을']);
  guide(3.34,-32.12,['남산서울타워   →','↑   경복궁']);
  // Small glimmers picked up by the lens. Cull them whenever a solid surface
  // occludes their light source, as with the lamp glows.
  const starCanvas=document.createElement('canvas');starCanvas.width=starCanvas.height=128;
  const pen=starCanvas.getContext('2d');pen.fillStyle='#fff7ca';pen.beginPath();
  pen.moveTo(64,0);pen.quadraticCurveTo(68,60,121,64);pen.quadraticCurveTo(68,68,64,128);pen.quadraticCurveTo(60,68,7,64);pen.quadraticCurveTo(60,60,64,0);pen.fill();
  const sparkMat=new T.SpriteMaterial({map:new T.CanvasTexture(starCanvas),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.85});
  for(const q of twinkles){
    if(q[1]<2.12||q[4].y>9)continue;
    const s=q[5]=new T.Sprite(sparkMat);s.center.set(.33,.28);scene.add(s);
  }
  for(let s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(12.77+i*10.7);
      for(let z of [7.37,17.52,27.96,33.2]){
        const side=s*(z>30?-1:1);
        const q=x+side*1.41;
        streetlight(q,z,0,.74);
        for(let j of [-1,1]){
          const zz=z+j*.72;
          box(q,.2,zz,.78,.4,.79,0x8b7061);shrub(q,zz,1.09,.86,pick([0,1,2]),.379);wall(q,zz,.79,.79)
        }
      }
      for(let z of [12.1,22.62,31.6]){
        for(let j of [-1,1]){
          const q=x+s*1.4;
          lantern(q,2.36,z+j*1.072,j===-1)
        }
      }
    }
    for(let j=0;j<29;j++){
      const z=5+j*1.07;
      for(let x of [11.33,14.18,21.93,24.67,32.28,35.33]){
        box(s*x,.026,z,.179,.049,1.047,0xc4ada2)
      }
    }
    for(let j=0;j<18;j++)shrub(s*rand(39.87,42.11),-31.8-j*2.6,3.7,2.24,pick([0,1,2,3]));
  }
  for(const {g,mat,casts,arr} of batch.values()){
    const m=new T.InstancedMesh(g,mat,arr.length/2);
    for(let j=0;j<arr.length;j+=2){m.setMatrixAt(j/2,arr[j]);m.setColorAt(j/2,arr[j+1])}
    m.receiveShadow=mat===paint;m.castShadow=casts;(mat.userData?.skyline?horizon:scene).add(m);
  }
  
  blades.forEach((m,i)=>m.userData.foliage=i);
  return {contact,models,cache,sky,cityLights,blades,air,fanG,flat,glowM,horizon,scene,water,grass,hill,update(t,camera){
    horizon.position.set(camera.position.x,0,camera.position.z);
    scene.visible=camera.position.x>-98&&camera.position.x<98&&camera.position.z<100;
    if(!scene.visible)return;

    for(const [m,l] of lod){m.visible=camera.position.distanceToSquared(m.position)<19**2;l.visible=!m.visible}
    water.material.uniforms.time.value=t;dustM.uniforms.time.value=t;
    for(const [s,r,a,b,o,star] of twinkles){
      s.visible=s.position.distanceToSquared(camera.position)<48**2;
      if(s.visible){s.position.copy(o).lerp(camera.position,Math.min(.23,r*.137/Math.max(.1,o.distanceTo(camera.position))));s.scale.setScalar(r*(1+b*(sin(t*3.4+a)+.5*sin(5.8*t-a))))}
      if(star){
        const strength=Math.max(0,sin(t*1.68+a*7))**7;
        star.visible=s.visible&&strength>.035;
        if(star.visible){star.position.copy(s.position);star.scale.setScalar(.042+strength*r*.171)}
      }
    }
    for(let i=0;i<falls.length;i++){
      const [x,y,z,h,a,s,k]=falls[i],u=(a+t*s*.112)%1;
      dummy.position.set(x+1.3*sin(a+t*.92)+u*1.6,y+(1-u)*h,z+1.62*cos(a*3+t*.72));
      dummy.rotation.set(t*s+a,sin(a+t)*2,t*s*.67);dummy.scale.setScalar(k);dummy.updateMatrix();air.setMatrixAt(i,dummy.matrix)
    }
    air.instanceMatrix.needsUpdate=true
  }}
}
