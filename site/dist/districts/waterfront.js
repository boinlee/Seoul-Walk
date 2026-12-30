// Shared by the two waterside walks. All dimensions are in metres.
import * as T from 'three';
import {mergeGeometries} from '../utils/BufferGeometryUtils.js';

export const TAU=Math.PI*2;
export function rng(seed){
  return (a=0,b=1)=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0,a+(b-a)*seed/4294967296);
}

// Build a moving object with one opaque batch and one light batch. Vertices,
// not per-part materials, hold the paint so a cabin can be cloned cheaply.
export function paintedModel(draw){
  const root=new T.Group(), parts=[[],[]];
  const up=new T.Vector3(0,1,0);
  function add(g,c,x,y,z,lit=false,q=null){
    if(q)g.applyQuaternion(q);
    g.translate(x,y,z);
    g.deleteAttribute('uv');
    const rgb=new T.Color(c),arr=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<arr.length;i+=3)rgb.toArray(arr,i);
    g.setAttribute('color',new T.BufferAttribute(arr,3));
    parts[+lit].push(g.index?g.toNonIndexed():g);
  }
  const primitives={
    box(x,y,z,w,h,d,c,lit=false,ry=0,rz=0){
      add(new T.BoxGeometry(w,h,d).rotateZ(rz).rotateY(ry),c,x,y,z,lit);
    },
    tube(a,b,r,c,lit=false,tip=r,n=7){
      const v=new T.Vector3(...a),u=new T.Vector3(...b).sub(v);v.addScaledVector(u,.5);
      const l=u.length();
      if(l>.00001)add(new T.CylinderGeometry(tip,r,l,n),c,v.x,v.y,v.z,lit,new T.Quaternion().setFromUnitVectors(up,u.normalize()));
    },
    ring(x,y,z,r,th,c,lit=false,rx=0,segments=48){
      add(new T.TorusGeometry(r,th,5,segments).rotateX(rx),c,x,y,z,lit);
    },
    oval(x,y,z,w,h,d,c,lit=false){
      add(new T.SphereGeometry(1,10,6).scale(w,h,d),c,x,y,z,lit);
    },
    add
  };
  draw(primitives);
  parts.forEach((set,i)=>{
    if(!set.length)return;
    const material=i?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshLambertMaterial({vertexColors:true});
    const mesh=new T.Mesh(mergeGeometries(set),material);
    mesh.castShadow=!i; mesh.receiveShadow=!i;
    root.add(mesh);
    for(const geo of set)geo.dispose();
  });
  return root;
}

export function lakeSurface(k,x,z,width,depth,round=false,river=false){
  // Analytic streaks change with view direction. This avoids recursively
  // rendering the game's other reflection surface on the mobile GPU.
  const geometry=round?new T.CircleGeometry(1,96).scale(width/2,depth/2,1):new T.PlaneGeometry(width,depth);
  geometry.rotateX(-Math.PI/2);
  const material=new T.ShaderMaterial({
    defines:river?{HAN_RIVER:1}:{},
    uniforms:{showStrength:{value:1},showCenter:{value:new T.Vector2(-500,-500)},showLight:{value:new T.Color()},showAccent:{value:new T.Color()},
      lantern:{value:new T.Vector4()},rippleTint:{value:new T.Color()},ferry:{value:new T.Vector4(-1000,-1000,1,0)},time:{value:0},dusk:{value:0},farEdge:{value:depth/2*(round?-1:1)},mw:{value:width},md:{value:depth}},
    vertexShader:`
      varying vec3 worldPoint;
      varying vec2 local;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        local=position.xz;
        worldPoint=w.xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      varying vec3 worldPoint;
      varying vec2 local;
      uniform float time,dusk,farEdge,mw,md;
      uniform vec4 ferry,lantern;
      uniform vec3 rippleTint,showLight,showAccent;
      uniform float showStrength;
      uniform vec2 showCenter;
      float hash(vec2 a){
        vec3 q=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),u=fract(p);
        u=u*u*(3.-2.*u);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),
                   mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);
      }
      void main(){
        vec3 toEye=normalize(cameraPosition-worldPoint);
        float t=time*.62;
        #ifdef HAN_RIVER
          vec2 p=worldPoint.xz;
        #else
          vec2 p=local;
        #endif
        float dis=length(worldPoint-cameraPosition);
        float longWave=noise(vec2(p.x*.8+t*.45,p.y*3.3+t*.9));
        float ripple=noise(vec2(p.x*1.3-t*.61,p.y*7.9+t*.91)+longWave*.65);
        float glint=noise(vec2(p.x*2.46+t*.57,p.y*19.-t*1.36)+longWave);
        float turbulence=(ripple-.5)*.79+(longWave-.5)*.88+(glint-.5)*.38;
        #ifdef HAN_RIVER
          float dist=abs(local.y);
        #else
          float dist=abs(farEdge-p.y);
        #endif
        float hz=1.-smoothstep(0.,md,dist);
        vec3 water=mix(vec3(.039,.199,.245),vec3(.492,.351,.401),.26+hz*.61+turbulence*.42);
        float slope=1.-clamp(abs(toEye.y),0.,1.);
        water+=vec3(.115,.107,.056)*slope*hz;
        float x=local.x-toEye.x*dist/max(.29,abs(toEye.z))+turbulence*(.68+dist*.17);
        float band=exp(-abs(x-2.2)*.21);
        water=mix(water,vec3(.005,.028,.085)+vec3(.019,.042,.059)*(.5+turbulence),dusk);
        water+=mix(vec3(.86,.354,.109),vec3(.27,.12,.277),dusk)*band*(.38+smoothstep(-.13,.5,turbulence));
        float line=abs(fract(x/3.5+.5)-.5);
        float lights=(1.-smoothstep(.008,.12,line))*smoothstep(.21,.74,ripple);
        water+=mix(vec3(.925,.337,.104),vec3(.163,.5,.8),smoothstep(.48,.86,noise(vec2(floor(x/3.5),5.))))*
          lights*(.38+dusk*.39)*(.43+hz*.67);
        water+=vec3(.298,.296,.25)*turbulence*(.38-.27*dusk);
        water+=vec3(1.,.79,.47)*smoothstep(.72,.95,glint)*smoothstep(.57,.86,longWave)*(.67+band)*(.96-.44*dusk);
        water+=vec3(.15,.22,.22)*smoothstep(.92,.997,glint);
        water=mix(water,mix(vec3(.722,.416,.353),vec3(.051,.045,.109),dusk),smoothstep(35.,145.,dis)*.57);
        #ifdef HAN_RIVER
          vec2 toShow=showCenter-worldPoint.xz;
          if(dot(toShow,toShow)<4900.){
            // Reflect each coloured column towards the observer. A wave
            // changes the apparent direction and breaks up the light.
            vec2 lateral=normalize(vec2(toEye.z,-toEye.x)+.00001);
            float along=dot(toShow,-toEye.xz);
            float rx=dot(toShow,lateral)+turbulence*(.78+.063*abs(along));
            float fade=showStrength*(1.-smoothstep(16.,65.,along))*smoothstep(-4.,.0,along);
            float stripe=abs(fract(rx/1.267+.5)-.5);
            float mixColor=.5+.5*cos(floor(abs(rx)/1.267)*.49-time*1.06);
            vec3 jet=mix(showLight,showAccent,mixColor);
            float beam=1.-smoothstep(.02,.39,stripe);
            float flicker=smoothstep(.13,.76,ripple*.66+glint*.34);
            water+=fade*jet*(.27+.77*beam)*flicker*(1.-smoothstep(16.,23.,abs(rx)));
            water+=fade*vec3(1.,.62,.187)*(.37+flicker)*exp(-abs(rx)*.34);
          }
          if(lantern.z>.5){
            vec2 d=worldPoint.xz-lantern.xy;
            float r=length(d);
            if(r<6.){
              float crest=sin(14.5*r-lantern.w*4.9+longWave)*.5+.5;
              float spread=1.-smoothstep(.54,5.68,r);
              float ray=abs(dot(d,normalize(vec2(toEye.z,-toEye.x)+.00001))+turbulence*.48);
              float flicker=smoothstep(.31,.86,glint*.6+ripple*.4);
              water+=rippleTint*spread*(.13+.248*pow(crest,6.)+1.45*flicker*(1.-smoothstep(.08,1.29,ray)));
            }
          }
          vec2 offset=worldPoint.xz-ferry.xy;
          if(dot(offset,offset)<2200.){
            float aft=-dot(offset,ferry.zw);
            float side=abs(dot(offset,vec2(-ferry.w,ferry.z)))+turbulence*.63;
            float foam=(1.-smoothstep(.15,1.42,abs(side-(3.4+.18*aft))))
              *smoothstep(-11.,2.,aft)*(1.-smoothstep(8.,41.,aft));
            float churn=(1.-smoothstep(.3,3.4,side))*smoothstep(8.,12.,aft)*(1.-smoothstep(13.,33.,aft));
            water+=vec3(.61,.752,.697)*(foam+churn)*(.28+.58*ripple)*(1.-dusk*.65);
            float shine=(1.-smoothstep(4.,12.,abs(aft+turbulence*4.)))*(1.-smoothstep(2.,14.,side));
            water+=vec3(1.,.51,.11)*shine*glint*(.09+.87*dusk);
          }
        #endif
        gl_FragColor=vec4(water,1.);
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,.042,z);mesh.receiveShadow=false;mesh.name=round?'석촌호수 물결':'한강 윤슬';
  k.group.add(mesh);
  k.tick((t,night)=>{material.uniforms.time.value=t;material.uniforms.dusk.value=night});
  return mesh;
}

export function fence(k,a,b,n=8){
  const x=a[0],z=a[1],dx=(b[0]-x)/n,dz=(b[1]-z)/n;
  for(let i=0;i<=n;i++){
    const u=x+dx*i,v=z+dz*i;
    k.cyl(u,.485,v,.047,.94,0x343441);
    k.cyl(u,.85,v,.058,.096,0xd59954);
    k.cyl(u,.116,v,.089,.223,0x4d4651);
  }
  for(const y of [.35,.63,.952])k.rod([x,y,z],[b[0],y,b[1]],y>.92?.048:.019,y>.92?0x804a3c:0x59505c);
}

export function bench(k,x,z,ry=0){
  const seat=(u,y,v,w,h,d,col)=>k.box(x+u*Math.cos(ry)+v*Math.sin(ry),y,z-u*Math.sin(ry)+v*Math.cos(ry),w,h,d,col,ry);
  for(const u of [-.818,.818]){
    seat(u,.251,0,.089,.489,.541,0x3e3241);
    seat(u,.717,-.275,.067,.619,.074,0x3e3241);
  }
  for(let j=-2;j<=2;j++)seat(0,.49,.128*j,2.116,.071,.112,0x985136);
  for(let j=0;j<3;j++)seat(0,.68+.149*j,-.235,2.116,.125,.062,0xaf6a43);
  const w=Math.abs(Math.cos(ry)),d=Math.abs(Math.sin(ry));
  k.wall(x,z,2.06*w+.6*d,2.06*d+.6*w,1);
}

// A compact generated window atlas gives the skyline individually lit rooms
// without adding one box (or draw call) per window.
export function skyline(k,slots,seed=13){
  const r=rng(seed), canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#685d72';ctx.fillRect(0,0,512,512);
  for(let j=0;j<20;j++)for(let i=0;i<12;i++){
    const color=['#ffbd84','#6f7890','#f8d19b','#6e627a','#736676','#9b889a','#8b8199'];
    ctx.fillStyle=color[Math.floor(r(0,7))];ctx.fillRect(i*42+8,j*25+5,31,16);
    if(r()>.69){ctx.fillStyle='#66596a';ctx.fillRect(i*42+14,j*25+5,1.75,16)}
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
  const mat=new T.MeshBasicMaterial({map:tex});
  const shape=new T.BoxGeometry(), city=new T.InstancedMesh(shape,mat,slots.length);
  const dummy=new T.Object3D();
  slots.forEach(([x,z,w,h,d],i)=>{
    dummy.position.set(x,h/2,z);dummy.scale.set(w,h,d);dummy.rotation.y=r(-.13,.14);dummy.updateMatrix();
    city.setMatrixAt(i,dummy.matrix);city.setColorAt(i,new T.Color([0xe5dfed,0xf9cdba,0xddd5ff,0xf3e0dc][i%4]));
    k.box(x,h+.09,z,w*.83,.22,d*.86,0x6e647a);
    if(r()>.54){
      k.box(x+.16,h+.319,z,w*.53,.59,d*.47,0x796579);
      k.cyl(x+.17,h+.92,z,.026,1.22,0x635467);
      k.ball(x+.17,h+1.56,z,.061,.07,.061,0xff4a36,true);
    }
  });
  k.group.add(city);
  k.tick((t,night)=>mat.color.setScalar(1-.32*night));
}
