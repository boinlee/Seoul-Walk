import {addSignSheets,dimensions} from './signatlas.js';
// Coordinates are local to the district. Geometry is instanced once per material.
// A kit owns its transient materials and text maps, never the shared GLB resources.
import * as T from 'three';
const V=(...p)=>new T.Vector3(...p);
const geo={box:new T.BoxGeometry(),ball:new T.SphereGeometry(1,12,8),panel:new T.PlaneGeometry()};
const up=V(0,1,0);
let halo;
function radial(){
  if(halo)return halo;
  const c=document.createElement('canvas');c.width=c.height=96;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
  for(const [f,a] of [[0,1],[.1,.72],[.22,.32],[.44,.12],[1,0]])g.addColorStop(f,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
  return halo=new T.CanvasTexture(c);
}
export function makeKit(group,models={},cache=new Map(),signSize=512,street=false){
  const batches=new Map(),walls=[],updates=[],signs=new Map(),trees=[],own=new Set();
  const solid=new T.MeshLambertMaterial(),light=new T.MeshBasicMaterial();
  const object=new T.Object3D();
  function add(g,x,y,z,w,h,d,color,ry=0,rx=0,rz=0,lit=false){
    const m=lit?.isMaterial?lit:lit?light:solid;
    const key=g.id+'/'+m.id;
    if(!batches.has(key))batches.set(key,{g,m,arr:[]});
    object.position.set(x,y,z);object.rotation.set(rx,ry,rz,'YXZ');object.scale.set(w,h,d);object.updateMatrix();
    batches.get(key).arr.push([object.matrix.clone(),new T.Color(color)]);
  }
  function box(...a){add(geo.box,...a)}
  function ball(x,y,z,w,h,d,c,lit=false){add(geo.ball,x,y,z,w,h,d,c,0,0,0,lit)}
  // Small petals are often just 1–3 pixels across on the phone. Reuse
  // a twenty-face bud instead of a full sphere for every one of them.
  function bud(x,y,z,r,h,d,c,lit=false){
    add(geo.bud??=new T.IcosahedronGeometry(1,0),x,y,z,r,h,d,c,0,0,0,lit)
  }
  function cylinder(rt=1){
    const k='c'+Math.round(rt*20);
    return geo[k]??=new T.CylinderGeometry(Math.round(rt*20)/20,1,1,12)
  }
  function cyl(x,y,z,r,h,c,rt=r,lit=false){add(cylinder(rt/r),x,y,z,r,h,r,c,0,0,0,lit)}
  function rod(a,b,r,c,lit=false){
    const p=V(...a),q=V(...b),m=p.clone().lerp(q,.5),d=q.sub(p),l=d.length();
    if(!l)return;
    const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()),'YXZ');
    add(cylinder(),m.x,m.y,m.z,r,l,r,c,e.y,e.x,e.z,lit)
  }
  function sign(text,x,y,z,w,h,ry=0,bg='#633444',fg='#fff3d4',neon=false,paint=null){
    const [W,H]=dimensions(w,h,signSize,street);
    const key=[text,bg,fg,W,H,neon].join('|');
    let entry=signs.get(key);
    if(!entry){
      const draw=(b,W,H)=>{
        const tint=c=>typeof c==='number'?'#'+c.toString(16).padStart(6,'0'):c;
        if(bg&&bg!=='transparent'){
          b.fillStyle=tint(bg);b.fillRect(0,0,W,H);b.strokeStyle=tint(fg);b.globalAlpha=.62;
          b.lineWidth=Math.max(1,Math.min(W,H)*.014);b.strokeRect(5,5,W-10,H-10);b.globalAlpha=1
        }
        if(paint)paint(b,W,H);
        else{
          b.fillStyle=tint(fg);b.textAlign='center';b.textBaseline='middle';
          if(neon){b.shadowBlur=10;b.shadowColor=tint(fg)}
          const rows=String(text).split('\n'),step=H*.82/rows.length;
          for(const [i,s] of rows.entries()){
            b.font='bold '+Math.min(150,step*.81)+'px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
            b.fillText(s,W/2,H/2+step*(i-(rows.length-1)/2)-step*.025,W*.906);
          }
        }
      };
      if(street)entry={w:W,h:H,paint:draw,faces:[]};
      else{
        const c=document.createElement('canvas');c.width=W;c.height=H;
        draw(c.getContext('2d'),W,H);
        const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;own.add(map);
        entry=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.19})
      }
      signs.set(key,entry)
    }
    if(street)entry.faces.push([x,y,z,w,h,ry]);
    else add(geo.panel,x,y,z,w,h,1,0xffffff,ry,0,0,entry)
  }
  // Static lights in a street block can share one billboard draw. Keep
  // individually animated sprites in the original world and its interiors.
  const glowMats=new Map(),rainSources=street?[]:null;
  function billboard(shader){
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
      vec4 mvPosition=modelViewMatrix*instanceMatrix[3];
      mvPosition.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
      gl_Position=projectionMatrix*mvPosition;
    `)
  }
  function glow(x,y,z,r,c=0xffa344){
    if(street){
      if(r>=.79&&y>.64&&y<6.5)rainSources.push([x,y,z,Math.min(1.82,r*.81),Math.min(y*1.91,r*1.94),c]);
      if(!glowMats.size){
        const mat=new T.MeshBasicMaterial({map:radial(),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
        mat.onBeforeCompile=billboard;glowMats.set('street',mat)
      }
      add(geo.panel,x,y,z,r,r,1,c,0,0,0,glowMats.get('street'));return
    }
    if(!glowMats.has(c))glowMats.set(c,new T.SpriteMaterial({map:radial(),color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    const s=new T.Sprite(glowMats.get(c));s.position.set(x,y,z);s.scale.setScalar(r);group.add(s);return s
  }
  let spill;
  function pool(x,z,angle,w,d,color=0xffac4f){
    if(!spill){
      spill=new T.MeshBasicMaterial({map:radial(),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
      updates.push((t,night)=>{spill.opacity=.073+night*.48})
    }
    add(geo.panel,x,.021,z,w,d,1,color,angle,-Math.PI/2,0,spill)
  }
  function wall(x,z,w,d,h=3){walls.push([x-w/2,z-d/2,x+w/2,z+d/2,h])}
  // Shrubs and layered pine boughs share each season's canopy draw.
  function crown(x,y,z,w,h,kind,tint=0xffffff){
    let m=trees[kind];
    if(!m){
      m=trees[kind]=new T.MeshBasicMaterial({map:cache.get('leaves'+kind),alphaTest:.43,side:T.DoubleSide});
      m.userData.foliage=kind;
      m.onBeforeCompile=billboard
    }
    add(geo.panel,x,y,z,w,h,1,tint,0,0,0,m)
  }
  let shade;
  function shadow(x,y,z,w,d,angle=0){
    shade??=new T.MeshBasicMaterial({map:radial(),transparent:true,depthWrite:false,opacity:.86});
    add(geo.panel,x,y,z,w,d,1,0x251320,angle,-Math.PI/2,0,shade)
  }
  function tree(x,z,size=1,kind=0){
    const v=V(x,2.16*size,z);
    cyl(x,size*1.28,z,.24*size,2.56*size,0x593a38,.13*size);
    for(let i=0;i<7;i++){
      const a=2.4*i+x*2.97,r=i===0?0:size*(1+.47*Math.cos(i*1.287)),Y=size*(i===0?5.85:4.39+.7*Math.sin(i*6.8));
      const xx=x+r*Math.cos(a),zz=z+r*Math.sin(a);
      rod(v.toArray(),[xx,Y-.41*size,zz],.084*size,0x66433e);
      crown(xx,Y,zz,3.24*size,2.86*size,kind)
    }
    wall(x,z,size*.45,size*.45,3.2)
  }
  const lampPoints=[];
  function lamp(x,z){
    if(street){
      // Waterfront and pavement sampling can nominate the same lamppost.
      if(lampPoints.some(([a,b])=>(a-x)**2+(b-z)**2<2.6**2))return;
      lampPoints.push([x,z])
    }
    cyl(x,1.52,z,.077,3,0x3d3342);cyl(x,.163,z,.224,.33,0x443038,.17);
    cyl(x,3.18,z,.25,.614,0xffe9a6,.28,true);
    cyl(x,3.615,z,.421,.26,0x443242,.05);cyl(x,2.86,z,.333,.11,0x43373a);
    for(let s of [-1,1])for(let f of [-1,1])box(x+s*.182,3.16,z+f*.182,.036,.631,.036,0x543a32);
    pool(x,z,0,7.91,7.91);glow(x,3.18,z+.245,3.64);wall(x,z,.38,.38,1.5)
  }
  function hanok(x,z,ry=0,scale=1){
    const m=models.village.clone();m.position.set(x,0,z);m.rotation.y=ry;m.scale.setScalar(scale);group.add(m);
    const w=Math.abs(Math.cos(ry)),d=Math.abs(Math.sin(ry));wall(x,z,(8.28*w+5.55*d)*scale,(8.28*d+5.55*w)*scale,4.2);
    return m
  }
  function finish(){
    if(street)addSignSheets(T,group,signs,signSize);
    for(const {g,m,arr} of batches.values()){
      const mesh=new T.InstancedMesh(g,m,arr.length);
      arr.forEach(([mat,color],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,color)});
      mesh.castShadow=mesh.receiveShadow=m===solid||m.userData.foliage!==undefined;group.add(mesh)
    }
    batches.clear()
  }
  const shared=new Set();
  for(const m of Object.values(models))m.traverse?.(o=>{if(o.geometry)shared.add(o.geometry);if(o.material)shared.add(o.material)});
  function dispose(){
    group.removeFromParent();
    // Streamed scenery can reference a shared, lazily loaded GLB template.
    for(const child of [...group.children])if(child.userData.sharedTemplate)child.removeFromParent();
    const keep=new Set([...shared,...Object.values(geo),...cache.values(),halo]);
    group.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry&&!o.isSprite&&!keep.has(o.geometry))own.add(o.geometry);
      for(const m of [o.material].flat())if(m&&!keep.has(m)){own.add(m);if(m.map&&m.userData.foliage===undefined&&!keep.has(m.map))own.add(m.map)}
    });
    own.forEach(a=>a.dispose());group.clear()
  }
  return {group,rainSources,shape:add,box,cyl,ball,bud,rod,sign,glow,pool,crown,shadow,tree,lamp,wall,hanok,walls,tick:f=>updates.push(f),finish,dispose,
    update(t,night){for(const m of glowMats.values())m.opacity=.64+night*.36;for(const f of updates)f(t,night)}}
}
