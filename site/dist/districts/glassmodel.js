import * as T from 'three';
import {paintedModel,TAU,rng} from './waterfront.js';

const ink=0x252340,wall=0xffdea2,brass=0xe99442,milk=0xfff6e2,ice=0xdbeaff,red=0xe14345,teal=0x269797,lantern=0xffcc6d;
function base(p,blue,full){
  const {tube:t,ring:r,oval:o}=p;
  for(const [y,h,a,b,c] of [[-1.94,.13,1.66,1.73,ink],[-1.81,.095,1.737,1.66,brass],[-1.715,.435,1.62,1.55,blue?0x29456b:0x973d40],[-1.28,.112,1.614,1.73,brass],[-1.17,.103,1.74,1.59,ink],[-1.067,.144,1.6,1.504,ice]]){
    t([0,y,0],[0,y+h+.005,0],a,c,false,b,full?64:24)
  }
  r(0,-1.31,0,1.589,.024,lantern,true,Math.PI/2,full?62:24);
  for(let i=0;i<(full?32:12);i++){
    const a=i*TAU/(full?32:12),s=i%2 ? .04 : .08;
    o(Math.sin(a)*1.598,-1.516,Math.cos(a)*1.598,s,s*1.45,s,lantern,true)
  }
}
function tree(p,x,y,z,scale,gold,complex){
  const {tube:t,oval:o}=p,rand=rng(961);
  const branch=(a,b,h,r,l)=>t([x,y,z],[x+a*scale,y+b*scale,z+h*scale],r*scale,0x874446,false,l*scale);
  branch(0,1.48,0,.101,.047);
  const colors=gold?[0xffac26,0xffcc55,0xffdf67,0xfb7c32]:[0xff879e,0xffbac3,0xff91b7,0xf36591];
  for(let i=0;i<(complex?22:10);i++){
    const a=i*2.39,f=rand(.12,.493),u=Math.sin(a)*f,v=Math.cos(a)*f,h=1.92-f*.97+rand(-.18,.21);
    if(i%3===0)branch(u,h,v,.054,.027);
    o(x+u*scale,y+h*scale,z+v*scale,.327*scale,.348*scale,.306*scale,colors[i%4]);
    if(complex)o(x+u*scale*1.46,y+(h+.15)*scale,z+v*scale*1.46,.059,.064,.059,milk,true)
  }
}
function clock(p,x,y,z,s,brick){
  const {box:b,tube:t,oval:o}=p;
  const box=(u,h,v,w,a,d,c,lit=false,tilt=0)=>b(x+s*u,y+s*h,z+s*v,w*s,a*s,d*s,c,lit,0,tilt);
  const W=brick?1.09:1.55,H=brick?1.74:1.32;
  box(0,H/2,0,W,H,.792,brick?0xbf6745:wall);
  for(const side of [-1,1]){
    box(side*(W*.5-.04),H*.5,.418,.09,H,.091,0x6f3741);
    const u=side*W*.336;
    box(u,.507,.426,.229,.51,.074,ink);
    box(u,.507,.47,.163,.41,.031,lantern,true);
    box(u,.507,.49,.023,.41,.011,ink);
    box(u,.507,.49,.17,.035,.011,ink)
  }
  box(0,.43,.44,.405,.866,.064,0x643037);
  box(0,.389,.481,.278,.739,.044,0xf99748,true);
  box(0,.355,.506,.042,.706,.018,ink);
  box(0,.879,.513,W+.071,.069,.12,brass);
  const r=(brick ? .355 : .256)*s,h=y+(H-.377)*s;
  t([x,h,z+.437*s],[x,h,z+.566*s],r,ink,false,r,22);
  t([x,h,z+.559*s],[x,h,z+.59*s],r*.831,milk,true,r*.831,22);
  for(const a of [-1.19,.512])t([x,h,z+.605*s],[x+r*.708*Math.sin(a),h+r*.708*Math.cos(a),z+.605*s],s*.022,ink);
  if(brick){
    for(const side of [-1,1])for(let i=0;i<5;i++)box(side*.448,.28+i*.28,.429,.122,.06,.038,0xffa960);
    box(0,H,0,1.35,.14,1.04,ink);
    t([x,y+H*s,z],[x,y+(H+.707)*s,z],.751*s,teal,false,.113*s,4);
    o(x,y+(H+.786)*s,z,.107*s,.149*s,.107*s,lantern,true)
  }else{
    for(let i=-6;i<=6;i++){
      const u=i*.16,lift=u*u*.16;
      t([x+u*s,y+(H+.39+lift)*s,z-.36*s],[x+u*s,y+(H+.034+lift)*s,z+.701*s],.102*s,ink,false,.099*s,8);
      o(x+u*s,y+(H+.036+lift)*s,z+.706*s,.06*s,.059*s,.039*s,brass)
    }
    box(0,H+.427,-.349,2.2,.115,.147,ice);
    box(0,H+.05,0,2.01,.115,1.15,ink)
  }
}
function friend(p,x,y,z,s,bunny){
  const {tube:t,oval:o}=p;
  const oval=(u,h,v,w,a,d,c)=>o(x+u*s,y+h*s,z+v*s,s*w,s*a,s*d,c);
  const scarf=bunny?0x3385c2:red;
  oval(0,.413,0,.442,.422,.409,milk);oval(0,1.039,0,.436,.396,.393,milk);
  oval(0,.728,0,.431,.097,.424,scarf);oval(.193,.493,.371,.111,.267,.072,scarf);
  for(const d of [-1,1]){
    if(bunny){
      oval(d*.201,1.455,0,.117,.388,.104,milk);
      oval(d*.201,1.522,.081,.067,.236,.035,0xffa29d)
    }
    oval(d*.153,1.05,.365,.046,.061,.031,ink);
    oval(d*.247,.964,.315,.068,.039,.044,0xff9293);
    oval(d*.421,.503,.095,.124,.148,.113,milk)
  }
  if(bunny)oval(0,.988,.412,.054,.045,.037,0x803950);
  else{
    t([x,y+.973*s,z+.368*s],[x+.059*s,y+.967*s,z+.655*s],.089*s,0xff7c23,false,.002);
    oval(0,1.374,0,.36,.167,.344,red);oval(0,1.573,0,.119,.117,.117,milk)
  }
  for(let i=0;i<2;i++)oval(-.059,.315+i*.177,.411,.049,.051,.034,ink)
}
function train(p,x,y,z,s,blue,coach=false){
  const {box:b,tube:t,oval:o}=p,col=blue?teal:red;
  const box=(u,h,v,w,a,d,c,lit=false)=>b(x+u*s,y+h*s,z+v*s,w*s,a*s,d*s,c,lit);
  box(0,.172,0,1.34,.153,.55,ink);
  const u=coach?0:-.346,w=coach?1.235:.569;
  box(u,.567,0,w,.68,.548,col);
  box(u,.942,0,w+.123,.098,.655,ink);
  box(u,1.018,0,w+.092,.059,.596,ice);
  if(!coach){
    t([x-.11*s,y+.475*s,z],[x+.641*s,y+.475*s,z],.265*s,col,false,.269*s,14);
    t([x+.643*s,y+.475*s,z],[x+.706*s,y+.475*s,z],.222*s,brass,false,.208*s,15);
    t([x+.463*s,y+.673*s,z],[x+.463*s,y+.996*s,z],.092*s,ink,false,.157*s);
    box(.465,.956,0,.321,.063,.32,brass);
    o(x+.716*s,y+.48*s,z,.078*s,.131*s,.131*s,milk,true)
  }
  for(const side of [-1,1]){
    for(let j=0;j<(coach?3:1);j++){
      const a=u+(coach?(j-1)*.386:0);
      box(a,.643,side*.285,.324,.314,.03,ink);box(a,.644,side*.309,.244,.224,.026,lantern,true)
    }
    box(0,.273,side*.289,1.296,.046,.041,wall,true);
    for(let i=-1;i<=1;i++){
      const a=x+i*.45*s,h=y+.155*s;
      t([a,h,z+.19*s*side],[a,h,z+.322*s*side],.168*s,ink,false,.168*s,11);
      t([a,h,z+.325*s*side],[a,h,z+.346*s*side],.096*s,brass,false,.096*s,11)
    }
  }
}
function flares(p,stars,count){
  const rand=rng(441);
  for(let i=0;i<count;i++){
    const x=rand(-1.47,1.47),y=rand(-.583,1.771);
    if(Math.hypot(x,y-.23)>1.61)continue;
    const r=rand(.024,.059);
    if(stars)for(const a of [-.785,.785])p.box(x,y,1.06,r*.8,r*3.6,r*.8,lantern,true,0,a);
    else p.oval(x,y,1.036,r,r,r,milk,true)
  }
}
function shell(full){
  const sphere=new T.SphereGeometry(1.97,full?64:24,full?42:16,0,TAU,0,2.33);
  const glass=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 n;
      void main(){
        vec3 v=normalize(n);
        float rim=pow(1.-abs(v.z),3.);
        float a=distance(v.xy,vec2(-.08,-.04));
        float gleam=(smoothstep(.59,.69,a)-smoothstep(.69,.749,a))*smoothstep(.23,.61,v.y-v.x)*smoothstep(.13,.41,-v.x);
        float spark=1.-smoothstep(.036,.072,length((v.xy-vec2(-.737,.203))*vec2(1.,.76)));
        vec3 tint=mix(vec3(.37,.72,.96),vec3(1.,.996,.94),min(1.,gleam+spark+rim));
        gl_FragColor=vec4(tint,min(.99,.063+.96*rim+.62*gleam+.78*spark));
      }`});
  const dome=new T.Mesh(sphere,glass);dome.position.y=.215;dome.renderOrder=5;return dome
}
// Compact versions of the same miniatures for signs, shop windows and photos.
export function glassModel(index,other,showcase=false){
  const object=paintedModel(p=>{
    base(p,index%2,false);
    p.oval(0,.209,-.187,1.851,1.844,.287,index===1&&other===0?0xf08559:0x273860,true);
    if(index===0)tree(p,0,-.922,.32,1.137,other,false);
    if(index===1){
      p.oval(.362,.89,.257,.605,.613,.081,other?milk:0xffdc73,true);
      if(other)p.oval(.62,1.087,.361,.529,.536,.076,0x273860,true);
      clock(p,-.249,-.92,.349,.729,true)
    }
    if(index===2)train(p,0,-.614,.399,1.777,other);
    if(index===3)clock(p,0,-.93,.184,other?1.043:1.237,other);
    if(index===4)friend(p,0,-.93,.383,1.383,other);
    if(index===5)train(p,.076,-.724,.497,1.1,other);
    flares(p,index===5?other:1,index===5?35:12)
  });
  // Soft fill from the display case, even after sundown.
  if(showcase)for(const m of object.children){
    if(m.material.isMeshLambertMaterial)m.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight += .38 * diffuseColor.rgb;\n#include <opaque_fragment>')
    }
  }
  object.add(shell(false));
  return object
}

function flakes(stars){
  const n=stars?97:181,coords=new Float32Array(n*3),rand=rng(724);
  const seeds=Array.from({length:n},()=>[rand(.094,1.705),rand(0,TAU),rand(0,1),rand(.1,.246)]);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(coords,3));
  const material=new T.ShaderMaterial({
    uniforms:{color:{value:new T.Color(stars?0xffc45e:0xfff8ec)},factor:{value:1}},
    vertexShader:`uniform float factor;void main(){
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_PointSize=clamp(factor*projectionMatrix[1][1]*${stars?2.62:1.26}*(.008+.007*(.5+sin(position.z*28.)*.5)),1.1,21.);
    }`,
    fragmentShader:`uniform vec3 color;void main(){
      vec2 p=abs(gl_PointCoord*2.-1.);
      float r=${stars?'pow(p.x,.55)+pow(p.y,.55)':'length(p)'};
      gl_FragColor=vec4(color,1.-smoothstep(.44,1.,r));
      #include <colorspace_fragment>
    }`,transparent:true,depthWrite:false
  });
  const snow=new T.Points(geo,material);snow.frustumCulled=false;snow.renderOrder=2;
  snow.onBeforeRender=renderer=>{material.uniforms.factor.value=renderer.getRenderTarget()?.height??renderer.domElement.height};
  snow.userData.move=(t,burst)=>{
    for(let i=0;i<n;i++){
      const [r,phase,offset,speed]=seeds[i],span=Math.sqrt(3.495-r*r);
      const a=phase+t*speed+burst*.83,low=Math.max(-.854,.207-span);
      const y=low+(.19+span-low)*(1-(offset+t*speed*.539)%1);
      coords[3*i]=r*Math.cos(a);coords[3*i+1]=y;coords[3*i+2]=r*Math.sin(a)
    }
    geo.attributes.position.needsUpdate=true
  };
  return snow
}
export function miniature(parts){
  const [gold,night,blue,brick,bunny,stars]=parts;
  const globe=paintedModel(p=>{
    base(p,night,true);
    p.oval(0,-.926,0,1.541,.126,1.541,milk);
    // Two rails, brass sleepers and a pair of platform lights.
    for(const r of [1.202,1.402])p.ring(0,-.837,0,r,.024,ink,false,Math.PI/2,68);
    for(let i=0;i<38;i++){
      const a=i*TAU/38;
      p.box(1.296*Math.sin(a),-.862,1.296*Math.cos(a),.081,.04,.317,brass,false,a)
    }
    for(const d of [-1,1]){
      const x=d*.944;
      p.tube([x,-.849,.436],[x,-.097,.436],.023,ink);
      p.box(x,-.036,.436,.164,.209,.164,lantern,true);
      p.tube([x,.063,.436],[x,.173,.436],.164,ink,false,.031,4);
      p.oval(x,.194,.436,.038,.054,.038,brass)
    }
    for(let j=0;j<10;j++){
      const a=1.9+j*.247;
      p.oval(Math.sin(a)*1.085,-.742,Math.cos(a)*1.085,.24,.197,.227,ice)
    }
    tree(p,-.735,-.788,-.201,.836,gold,true);
    tree(p,.894,-.793,-.344,.587,gold,false);
    clock(p,.33,-.796,-.369,brick ? .916 : .934,brick);
    friend(p,-.245,-.781,.677,bunny ? .604 : .698,bunny);
    const star=night?milk:0xffb65e;
    p.add(new T.SphereGeometry(.312,28,18).scale(1,1,.42),star,-.505,1.311,-.714,true);
    if(night)for(const [x,y,r] of [[-.649,1.28,.06],[-.55,1.165,.04],[-.366,1.453,.054]]){
      p.oval(x,y,-.603,r,r,.021,0xffdfab,true)
    }
    for(let j=0;j<9;j++){
      const a=j*.37-1.46;
      p.oval(.992*Math.sin(a),1.266+.278*Math.cos(a),-.771,.033,.031,.03,j%2?milk:lantern,true)
    }
  });
  const coaches=new T.Group();
  for(let j=0;j<3;j++){
    const segment=paintedModel(p=>train(p,0,-.812,1.302,.531,blue,j!==0));
    segment.rotation.y=-.61*j;coaches.add(segment)
  }
  const snow=flakes(stars);
  globe.add(coaches,snow,shell(true));
  globe.userData.advance=(elapsed,phase,burst)=>{
    coaches.rotation.y=phase;snow.userData.move(elapsed,burst)
  };
  return globe
}
export function clearGlobe(obj){
  obj.removeFromParent();
  obj.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()})
}
