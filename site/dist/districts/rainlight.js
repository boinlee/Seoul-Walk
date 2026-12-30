// Project each light's virtual image onto the wet street. The fragment depth
// is that of the paving, so shoes, kerbs and benches still cover the image.
// All sign panels share their original texture. No second camera render.
import * as T from 'three';

const vert=`
  varying vec4 surface;
  varying vec2 pavement;
  varying vec3 tint;
  varying float fade;
  #ifndef SIGN
    attribute vec3 tintIn;
    attribute vec2 size;
  #endif
  void main(){
    vec3 lamp=position;
    #ifndef SIGN
      tint=tintIn;
      if(size.x>0.){
        vec2 dir=normalize(cameraPosition.xz-position.xz+vec2(.0001));
        lamp.xz+=vec2(dir.y,-dir.x)*(uv.x-.5)*size.x;
        lamp.y+=(uv.y-.5)*size.y;
      }
    #else
      tint=vec3(1.);
    #endif
    vec3 ray=vec3(lamp.x,-max(.09,lamp.y),lamp.z)-cameraPosition;
    float s=clamp((cameraPosition.y-.006)/max(.01,-ray.y),.01,1.);
    vec3 hit=cameraPosition+ray*s;
    // Restore perspective across the trapezoid after projecting to y=0.
    surface=vec4(uv,lamp.y,1.)*s;
    pavement=hit.xz;
    fade=(1.-smoothstep(13.,29.,length(ray.xz)))*smoothstep(.11,.56,lamp.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(hit,1.);
  }`;
const frag=`
  uniform float clock;
  uniform float brightness;
  varying vec4 surface;
  varying vec2 pavement;
  varying vec3 tint;
  varying float fade;
  #ifdef SIGN
    uniform sampler2D letters;
  #endif
  float scatter(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.0973,.1099));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  void main(){
    vec2 uv=surface.xy/surface.w;
    vec2 flow=pavement*vec2(5.6,6.3);
    float n=scatter(floor(flow*2.8));
    float wave=sin(flow.x+sin(flow.y*2.1+clock)*2.4+clock*1.3);
    float broken=clamp(.52+.18*wave+.53*(n-.4)+.21*sin(flow.x*3.8+flow.y*2.7),.04,1.);
    vec3 col=tint;
    #ifdef SIGN
      vec2 wobble=dFdx(uv)*(wave+n-.55)*1.7;
      vec4 lettersHere=texture2D(letters,uv+wobble);
      col=lettersHere.rgb*lettersHere.a;
      col=mix(col,vec3(dot(col,vec3(.31,.57,.12))),.14);
    #else
      float z=abs(uv.y-.5)*2.;
      float side=abs(uv.x-.5+(n-.5)*.139+wave*.057)*2.;
      float hot=exp(-side*side*8.)*pow(1.-z,1.63);
      col*=.72*(1.-smoothstep(.21,1.,side))*(1.-z*z)+hot*.83;
    #endif
    gl_FragColor=vec4(col,fade*brightness*broken);
    #include <colorspace_fragment>
  }`;

// A single light mesh per 48 m lot combines coloured lanterns, lit windows
// and the moving streak under each lamppost. Build only on the first shower.
function lights(sources){
  const pos=[],rgb=[],uv=[],wh=[],ids=[];
  for(const [x,y,z,w,h,color,angle] of sources){
    const tint=new T.Color(color),i=pos.length/3;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      if(angle==null){
        pos.push(x,y,z);wh.push(w,h)
      }else{
        const dx=w*(u-.5);
        pos.push(x+dx*Math.cos(angle),y+h*(v-.5),z-dx*Math.sin(angle));wh.push(0,0)
      }
      uv.push(u,v);rgb.push(tint.r,tint.g,tint.b)
    }
    ids.push(i,i+1,i+2,i,i+2,i+3)
  }
  const geo=new T.BufferGeometry();
  for(const [name,a,n] of [['position',pos,3],['uv',uv,2],['size',wh,2],['tintIn',rgb,3]])
    geo.setAttribute(name,new T.Float32BufferAttribute(a,n));
  geo.setIndex(ids);return geo
}
export function wetReflections(k){
  const reflections=new T.Group(),clock={value:0},brightness={value:0};
  function add(geo,map){
    const material=new T.ShaderMaterial({
      uniforms:{clock,brightness,letters:{value:map}},defines:map?{SIGN:1}:{},
      vertexShader:vert,fragmentShader:frag,transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,side:map?T.BackSide:T.DoubleSide,forceSinglePass:true
    });
    const m=new T.Mesh(geo,material);
    // Projected vertices do not share the panel's original bounding sphere.
    m.frustumCulled=false;reflections.add(m)
  }
  if(k.rainSources.length)add(lights(k.rainSources));
  for(const panel of k.group.children)if(panel.userData.signSheet)add(panel.geometry,panel.material.map);
  k.group.add(reflections);
  return (wet,t,night)=>{
    reflections.visible=wet;clock.value=t;brightness.value=.31+.42*night
  }
}

// Use one rain clock and three recent contacts for every streamed paving
// material. A puddle or a footfall on a tile boundary must cross it intact.
export function streetRain(){
  const contacts=Array.from({length:3},()=>new T.Vector3(0,0,-10));
  const clock={value:-1},prints={value:contacts};
  let previous,index=0;
  function step(wet,t,hero,walking){
    clock.value=wet?t:-1;
    const foot=walking&&wet?hero.userData.planted:0;
    if(foot&&foot!==previous){
      const a=hero.rotation.y,x=hero.position.x,z=hero.position.z;
      contacts[index].set(x+.112*foot*Math.cos(a)+.08*Math.sin(a),
        z-.112*foot*Math.sin(a)+.08*Math.cos(a),t);
      index=(index+1)%contacts.length
    }
    previous=foot
  }
  function paint(shader,x,z,cell){
    shader.uniforms.rainTile={value:new T.Vector3(x,z,cell)};
    shader.uniforms.rainClock=clock;shader.uniforms.footmarks=prints;
    shader.fragmentShader=`
      uniform vec3 rainTile;
      uniform float rainClock;
      uniform vec3 footmarks[3];
      float wetRing(float d,float age,float radius,float width){
        float crest=abs(d-(.024+radius*age));
        return (1.-smoothstep(width*.31,width,crest))*(1.-age);
      }
    `+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      if(rainClock>=0.){
        vec2 p=rainTile.xy+vec2(vMapUv.x,1.-vMapUv.y)*rainTile.z;
        float dist=length(p-cameraPosition.xz);
        if(dist<29.){
          // Keep planted verges matte. The river is already cut out by the
          // tile's alpha mask, while roads and bridges share this surface.
          float stoneMask=1.-smoothstep(.006,.063,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
          float spread=sin(p.x*1.62+sin(p.y*1.4)*1.84)+cos(p.y*2.42+sin(p.x*2.16)*1.57);
          float pool=smoothstep(-.52,1.11,spread+(grit.r-.45)*1.92+.27*sin(p.x*7.37+p.y*6.27));
          vec2 cell=floor(p);
          vec3 n=fract(cell.xyx*vec3(.1031,.11369,.13787));
          n+=dot(n,n.yzx+19.19);
          n=fract((n.xxy+n.yzz)*n.zyx);
          float age=fract(rainClock*.74+n.z);
          float d=length(fract(p)-(.22+.56*n.xy));
          float drops=wetRing(d,age,.184,.012+dist*.0018)*smoothstep(.36,.62,n.x);
          float wake=0.;
          for(int i=0;i<3;i++){
            float f=(rainClock-footmarks[i].z)*1.58;
            if(f>=0.&&f<1.){
              float r=length(p-footmarks[i].xy);
              wake+=wetRing(r,f,.46,.024)+.42*wetRing(r,f,.235,.018);
            }
          }
          float slick=(1.-smoothstep(8.,29.,dist))*stoneMask;
          totalEmissiveRadiance+=slick*(vec3(.014,.023,.048)*pool
            +vec3(.25,.44,.58)*(drops*(.238+.57*pool)+wake*.72));
        }
      }
    `)
  }
  return {step,paint}
}
