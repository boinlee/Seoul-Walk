// OSM way 914963586 in tile 17-8. Keep its existing ground footprint for
// both the map and collision. Only replace the rendering of the 555 m shell.
import * as T from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';

export const towerBase=[17902.95,8597.2];
let template;
function load(){
  return template??=new GLTFLoader().loadAsync(new URL('../assets/jamsil.glb',import.meta.url).href)
    .then(result=>result.scene)
    .catch(()=>{template=null;return null})
}
function facade(uniforms,part){
  return new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,
    defines:{[part.toUpperCase()]:1},
    vertexShader:`
      varying vec2 vGrid;
      varying vec3 vPoint,vNormal;
      void main(){
        vGrid=vec2(uv.x,1.-uv.y);
        vPoint=position;
        vNormal=normal;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*eye;
        // Compress only depth after 90 m. X and Y retain their true bearing
        // and angular size, with the near foreground still hiding the tower.
        if(-eye.z>90.){
          float depth=90.+42.*(1.-90./(-eye.z));
          gl_Position.z=(-projectionMatrix[2].z+projectionMatrix[3].z/depth)*gl_Position.w;
        }
      }`,
    fragmentShader:`
      varying vec2 vGrid;
      varying vec3 vPoint,vNormal;
      uniform vec3 haze;
      uniform float night,seconds,distanceToSite,humidity;
      float hash(vec2 p){
        vec3 h=fract(vec3(p.xyx)*vec3(.1371,.2817,.3199));
        h+=dot(h,h.yzx+17.17);
        return fract((h.x+h.y)*h.z);
      }
      void main(){
        float h=vPoint.y/555.;
        vec3 n=normalize(vNormal);
        float facet=clamp(.54+.39*n.x+.21*n.z,.04,1.);
        vec3 col;
        #ifdef GLASS
          float shine=pow(max(0.,dot(n.xz,normalize(vec2(-.66,.55)))),8.);
          vec3 sun=mix(vec3(.15,.196,.318),vec3(.94,.52,.323),facet);
          sun=mix(sun,vec3(.32,.553,.776),smoothstep(.25,1.,h)*.8);
          sun+=vec3(.63,.415,.244)*shine;
          vec2 g=vec2(vGrid.x*104.,vPoint.y*.246);
          vec2 halfpane=abs(fract(g)-.5);
          vec2 aa=min(fwidth(g)*.54,vec2(.36));
          vec2 pane=1.-smoothstep(vec2(.432,.334)-aa,vec2(.466,.437)+aa,halfpane);
          float glass=pane.x*pane.y;
          float suite=hash(vec2(floor(g.x*.5),floor(g.y)));
          float lit=step(.69,suite)*(.59+.42*hash(floor(g)));
          vec3 window=mix(vec3(.98,.471,.14),vec3(.28,.675,.97),step(.923,suite));
          float skyline=smoothstep(454.,458.,vPoint.y)*(1.-smoothstep(485.,489.,vPoint.y));
          vec3 tint=mix(vec3(.008,.019,.084),vec3(.08,.147,.242),facet);
          col=mix(sun*(.78+.19*glass)+glass*.066*lit,tint*(.52+.38*glass)+window*glass*(lit+.247*skyline),night);
          float stripe=1.-smoothstep(.035,.068,abs(fract(vGrid.x*4.+.5)-.5));
          col+=vec3(.169,.174,.186)*stripe;
        #elif defined(SILVER)
          col=mix(vec3(.946,.824,.699),vec3(.482,.705,1.),night)*(.74+.28*facet);
        #else
          float pulse=.5+.5*cos(seconds*.49-h*14.6);
          col=mix(vec3(1.,.773,.506),mix(vec3(.28,.709,1.),vec3(1.,.429,.634),pulse),night);
        #endif
        float mist=clamp(.041+distanceToSite*.000128+humidity*(.23+distanceToSite*.00043),0.,.92);
        mist=mix(mist,1.,smoothstep(2380.,3110.,distanceToSite));
        gl_FragColor=vec4(mix(col,haze,mist),1.);
        #include <colorspace_fragment>
      }`
  })
}
export function skylineTower(scene){
  const group=new T.Group(),[x,z]=towerBase;
  group.name='잠실의 유리탑';group.position.set(x,0,z);
  const uniforms={night:{value:0},seconds:{value:0},haze:{value:scene.fog.color},distanceToSite:{value:0},humidity:{value:0}};
  let pending=false,disposed=false,fallback;
  async function prepare(){
    pending=true;
    const model=await load();
    if(disposed)return;
    if(model){
      const view=model.clone();
      view.traverse(o=>{
        if(!o.isMesh)return;
        o.material=facade(uniforms,o.name);o.frustumCulled=false
      });
      group.add(view)
    }else{
      fallback=new T.CylinderGeometry(15,39,555,24);
      const m=new T.Mesh(fallback,facade(uniforms,'Glass'));
      m.position.y=277.5;m.frustumCulled=false;group.add(m)
    }
    scene.add(group)
  }
  return {update(pos,night,t){
    const d=Math.hypot(pos.x-x,pos.z-z);
    group.visible=d<3110;
    if(!group.visible)return;
    if(!pending)prepare();
    uniforms.distanceToSite.value=d;uniforms.night.value=night;uniforms.seconds.value=t;
    uniforms.humidity.value=T.MathUtils.clamp((scene.fog.density-.00781-night*.00219)*64,0,1)
  },dispose(){
    disposed=true;group.removeFromParent();fallback?.dispose();
    group.traverse(m=>m.material?.dispose());group.clear()
  }}
}
