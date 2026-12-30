import {northGrass} from './northgreen.js';
import {marketPaving} from './marketart.js';
import {namPaving} from './namfront.js';
import {jongPaving} from './jongfront.js';
import {cornerPaint} from './paperstand.js';
import {arcadePaint} from './euljilights.js';
import {windowRow} from './shopwindows.js';
import {windowMap,windowUV} from './windowatlas.js';
import {isGate} from './historyplots.js';
import {palaceGate} from './history.js';
import {divided} from './busway.js';
import {bikePaint} from './riverside.js';
import {stageFloor} from './yeouido.js';
// Ground layers are drawn north-up in metres. Cut the river out of the paving
// before drawing the bridges, so water animation and walking share one shore.
import * as T from 'three';
import {islandPaint} from './songpa.js';
import {stationPaint} from './songpastreet.js';
import {paperHouse,eaves,roofMap} from './hanok.js';
import {designPlaza} from './designplaza.js';
import {forestFloor,isHill} from './forest.js';
import {pavilion} from './summit.js';
import {markings} from './transit.js';
import {cell,segments} from './geography.js';

function texture(canvas){
  const t=new T.CanvasTexture(canvas);
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  t.wrapS=t.wrapT=T.RepeatWrapping;
  return t
}
function ground(features,x,z,cache,transit,rain){
  const c=document.createElement('canvas');c.width=c.height=768;
  const g=c.getContext('2d'),r=c.width/cell;
  g.setTransform(r,0,0,r,-x*r,-z*r);
  const pattern=g.createPattern(cache.get('paving').image,'repeat');
  const unit=8/cache.get('paving').image.width;
  pattern.setTransform(new DOMMatrix().scale(unit));
  g.fillStyle=pattern;g.fillRect(x,z,cell,cell);
  function path(f){
    g.beginPath();
    for(const ring of [f.p,...(f.holes||[])]){
      g.moveTo(...ring[0]);for(let i=1;i<ring.length;i++)g.lineTo(...ring[i]);
      if(f.holes)g.closePath()
    }
  }
  function stroke(w,col,dash=[]){
    g.lineWidth=w;g.strokeStyle=col;g.setLineDash(dash);g.stroke()
  }
  g.lineCap=g.lineJoin='round';
  for(const f of features)if(f.kind==='p'){
    path(f);g.fillStyle=['#a2af68','#a4ac68','#b4ad74','#94a06b'][f.id%4];g.fill('evenodd')
  }
  northGrass(g,x,z,cell);
  const textured=f=>isHill(f)||f.id===23001102||f.id===23001249;
  if(features.some(textured)){
    // Union of the visible park rings. Adjacent 128 m cells share a world
    // origin for the fine trail texture.
    for(const f of features)if(textured(f)){
      g.save();path(f);g.clip('evenodd');forestFloor(g,x,z,cell,cache);g.restore()
    }
  }
  const roads=features.filter(f=>f.kind==='r').sort((a,b)=>a.type-b.type);
  const plaza=roads.find(f=>f.id===157147);
  if(plaza){
    path(plaza);g.fillStyle='#bf5146';g.fill();
    g.save();g.clip();
    for(let j=0;j<8;j++){
      g.beginPath();g.arc(2338.8,3718,4+j*1.08,0,Math.PI*2);
      stroke(j===6?.36:.158,j%2?'#fda972':'#ffd798')
    }
    g.restore()
  }
  function paint(bridge){
    for(const f of roads)if(f.bridge===bridge){
      path(f);stroke(f.width+.72,bridge?'#665262':'#c7ae99');
      stroke(f.width+.36,bridge?'#efc586':'#f0d2a6')
    }
    for(const f of roads)if(f.bridge===bridge){
      path(f);const w=f.width,t=f.type;
      stroke(w,['#716976','#a38b87','#e4c197','#b46856','#baa296'][t]);
      if(t===1||t===2){g.globalAlpha=t===2?.55:.25;stroke(w,pattern);g.globalAlpha=1}
      g.lineCap='butt';
      if(t===0){
        if(f.lines.length&&divided(f)){
          const lanes=Math.max(2,Math.round(w/3.22));
          g.save();g.lineWidth=.154;g.setLineDash([3.31,4.5]);
          for(let j=1;j<lanes;j++){
            const offset=w*(j/lanes-.5);
            g.strokeStyle=lanes>2&&j===1?'#a2d7e6':'#fbefdd';
            g.beginPath();
            for(const s of f.lines){
              const u=s.x-offset*s.dz/s.l,v=s.z+offset*s.dx/s.l;
              if(s===f.lines[0])g.moveTo(u,v);else g.lineTo(u,v);
              g.lineTo(u+s.dx,v+s.dz)
            }
            g.stroke()
          }
          g.restore()
        }else{
          stroke(.146,'#ffce83');
          if(w>8)stroke(.083,'#ffedbe',[3,4])
        }
      }else if(t===1&&w>=5)stroke(.1,'#f2d7a6',[1.96,3.54]);
      else if(t===3)stroke(.094,'#ffedbf',[1.3,1.9]);
      else if(t===4)stroke(w,'#efd5ad',[.122,.27]);
      g.lineCap='round'
    }
  }
  paint(0);marketPaving(g,x,z,cell,pattern);namPaving(g,x,z,cell,pattern);jongPaving(g,x,z,cell,pattern);cornerPaint(g,x,z,cell,pattern);arcadePaint(g,x,z,cell,pattern);stationPaint(g,x,z,cell,pattern);islandPaint(g,x,z,cell);stageFloor(g,x,z,cell);
  if(plaza)for(const f of roads)if(f===plaza||f.id===12334){
    path(f);stroke(f.width,'#bc4444');stroke(.167,'#ffcf93',[.66,.58])
  }
  for(const f of features)if(f.kind==='a'){
    path(f);stroke(1.16,'#b18a74');stroke(.58,'#f2d9ae');
    g.globalCompositeOperation='destination-out';g.fill('evenodd');g.globalCompositeOperation='source-over'
  }
  paint(1);bikePaint(g,x,z,cell);markings(g,transit);
  const map=texture(c);map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
  const mesh=new T.Mesh(new T.PlaneGeometry(cell,cell),new T.MeshLambertMaterial({map,alphaTest:.47}));
  mesh.rotation.x=-Math.PI/2;mesh.position.set(x+cell/2,-.018,z+cell/2);
  // A second, high-frequency material supplies paving joints and aggregate
  // even on a phone where the whole 128 m road mask is only 768 pixels wide.
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.stone={value:cache.get('paving')};
    shader.fragmentShader='uniform sampler2D stone;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 grit=texture2D(stone,fract(vMapUv*16.)).rgb;
      diffuseColor.rgb*=clamp(.65+grit*.79,.66,1.26);
    `)
    rain.paint(shader,x,z,cell);
  };
  mesh.receiveShadow=true;return mesh
}

// Curtain walls use eight storeys per repeat. The evening offices are grouped
// in suites, so distant towers do not turn into a bright checkerboard.
function curtainWall(){
  const c=document.createElement('canvas'),lit=document.createElement('canvas');
  c.width=c.height=lit.width=lit.height=512;
  const g=c.getContext('2d'),e=lit.getContext('2d');
  g.fillStyle='#55495e';g.fillRect(0,0,512,512);
  for(let j=0;j<8;j++){
    const y=j*64;
    for(let i=0;i<8;i++){
      const x=i*64,q=(i*47+j*123+i*j*19)%29;
      const occupied=((j*3+Math.floor((i+j%2)/2)*11+j*j*7)%17)<6;
      const grad=g.createLinearGradient(x,y,x+12,y+56);
      grad.addColorStop(0,['#738099','#94899e','#767c94','#6a708e'][q%4]);
      grad.addColorStop(1,['#e9bcac','#cec2be','#e5b5a2','#b9adbb'][q%4]);
      g.fillStyle=grad;g.fillRect(x+2,y+4,60,55);
      if(occupied){
        e.fillStyle=q%3?'#ffbb73':'#ffd7a0';e.fillRect(x+3,y+5,58,52);
        e.clearRect(x+3,y+5,58,q%4*6);
        e.clearRect(x+32,y+4,2,56)
      }
      g.fillStyle='rgba(255,232,207,.44)';g.fillRect(x+2,y+5,60,2);
      g.fillStyle='#635b6b';g.fillRect(x+31,y+4,2,55);
      if(q%3===1){
        g.fillStyle='#8d8592';g.fillRect(x+2,y+13,60,2);
        e.clearRect(x+2,y+13,60,2)
      }
      if(q%5===0){
        g.fillStyle='#68596a';g.fillRect(x+2,y+51,60,8);e.clearRect(x+2,y+51,60,8)
      }
      if(i%4===0){g.fillStyle='#e5c4ac';g.fillRect(x,y,5,64)}
    }
    g.fillStyle=j%4===0?'#e2b697':'#84758a';g.fillRect(0,y+60,512,j%4===0?4:2)
  }
  const glass=new T.MeshLambertMaterial({side:T.DoubleSide,map:texture(c),vertexColors:true,emissive:0xffffff,emissiveMap:texture(lit)});
  // Very long mapped blocks can extend behind the mountain backdrop. Keep
  // a hint of their windows instead of a solid rectangle of sunset fog.
  // The foreground, low-rise streets and all weather densities stay intact.
  glass.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <fog_vertex>',`
      #include <fog_vertex>
      #ifdef USE_FOG
        vFogDepth = min(vFogDepth, 102. + max(0., vFogDepth - 102.) * .23);
      #endif
    `)
  };
  return glass
}

// A repeating two-storey shop-house elevation. Only the amber panes emit light.
function facade(style){
  if(style===1)return curtainWall();
  const walls=document.createElement('canvas'),lights=document.createElement('canvas');
  walls.width=walls.height=lights.width=lights.height=256;
  const g=walls.getContext('2d'),e=lights.getContext('2d');
  function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
  const brick=style===2;
  rect(0,0,256,256,brick?'#d98968':'#f8dfce');
  if(brick)for(let j=0;j<32;j++)for(let i=-1;i<10;i++)rect(i*28+14*(j%2),8*j,27,7,['#c56950','#bb6148','#cf7358','#c36953'][(i*3+j*7+4)%4]);
  if(style===3)paperHouse(walls,lights);
  else for(let j=0;j<2;j++){
    const y=j*128;
    rect(0,y,256,8,'#927468');
    rect(0,y+8,256,4,'#ffdfbf');
    for(let i=0;i<2;i++){
      const x=i*128,lit=i!==j;
      const w=85,h=69,a=x+(128-w)/2,b=y+17;
      rect(a-4,b-4,w+8,h+10,'#4a3641');rect(a-1,b-1,w+2,h+2,'#a08980');
      const gradient=g.createLinearGradient(a,b,a,b+h);
      gradient.addColorStop(0,lit?'#bc7867':'#4a5067');gradient.addColorStop(1,lit?'#ffd89d':'#8ca3ae');
      rect(a,b,w,h,gradient);
      if(lit){e.fillStyle='#fdad5b';e.fillRect(a,b,w,h)}
      const u=a+w/2;
      rect(u-1.6,b,3.2,h,'#533941');e.clearRect(u-2,b,4,h);
      rect(a,b+h*.26,w,3.4,'#523e43');e.clearRect(a,b+h*.26,w,3.4);
      rect(a-5,b+h+4,w+10,3.6,'#ffdfbe');
      if(i===j){
        rect(a+w-29,b+h+11,30,18,'#827c83');rect(a+w-28,b+h+11,27,15,'#ddc8bb');
        for(let h1=0;h1<4;h1++)rect(a+w-23,b+h+14+3*h1,16,1.4,'#795e5b')
      }
    }
  }
  return new T.MeshLambertMaterial({side:T.DoubleSide,map:texture(walls),vertexColors:true,emissive:0xffffff,emissiveMap:texture(lights)})
}
export function architecture(){
  const materials=Array.from({length:4},(_,i)=>facade(i));
  materials.push(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
  materials.push(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map:texture(roofMap())}));
  materials.push(new T.MeshBasicMaterial({side:T.DoubleSide}));
  // A large building can cover the walker while the cell containing its
  // centre is out of range. Give every intersecting cell a reference to the
  // same mesh. Release it only after the last such cell leaves the scene.
  const shared=new Map();
  function retain(scene,f){
    let item=shared.get(f.id);
    if(!item){
      if(isGate(f))item=palaceGate(f);
      else if(f.summit==='pavilion')item=pavilion();
      else if(f.name==='동대문디자인플라자')item=designPlaza(f);
      else{
        const group=buildings([f],materials);
        item={group,dispose(){group.removeFromParent();group.traverse(o=>o.geometry?.dispose())}}
      }
      scene.add(item.group);item.refs=0;shared.set(f.id,item)
    }
    item.refs++;
    return ()=>{
      if(!--item.refs){item.dispose();shared.delete(f.id)}
    }
  }
  return {materials,retain,update(night,t){
    for(const item of shared.values())item.update?.(night,t)
    for(const mat of materials)mat.emissiveIntensity=.17+.96*night
  },dispose(){for(const m of materials){m.map?.dispose();m.emissiveMap?.dispose();m.dispose()}}}
}
export function buildings(features,materials){
  const group=new T.Group(),batches=materials.map(()=>({v:[],uv:[],rgb:[]}));
  const colors=[0xffdfc8,0xe4dacb,0xffede0,0xf7c5ad,0xccbdb5,0xd8cebd,0xebe3dc,0xe9c5b6];
  const slate=new T.Color(0x494154);
  function tri(batch,c,a,b,d,u,v,w){
    batch.v.push(...a,...b,...d);batch.uv.push(...u,...v,...w);
    for(let i=0;i<3;i++)batch.rgb.push(c.r,c.g,c.b)
  }
  for(const f of features){
    if(f.kind!=='b'||f.lakeTower||f.summit||f.name==='광화문'||f.name==='남산서울타워')continue;
    const x=f.cx,z=f.cz,h=f.h;
    const old=h<8.5&&((x-7484)**2+(z-793)**2<470**2||(x-7908)**2+(z-1806)**2<156**2||x>6500&&x<7090&&z<1562);
    const style=old?3:h>28?1:x>13000&&x<14500&&h<24?2:f.style;
    const c=new T.Color(colors[Math.floor(f.id/100)%colors.length]),batch=batches[style],roof=batches[4];
    const repeat=style===1?8:2;
    const rings=[f.p,...f.holes],levels=Math.max(1,Math.round(h/3.48))/repeat;
    for(const [i,ring] of rings.entries()){
      const lines=segments(ring,true);
      if(style===3)eaves(lines,h,i>0,batches[5],tri);
      for(const s of lines){
        const x=s.x,z=s.z,X=x+s.dx,Z=z+s.dz,w=Math.max(1,Math.round(s.l/3.18))/repeat;
        const row=i===0&&windowRow(f.id,x,z),base=row?Math.min(3.31,h):0;
        if(row){
          materials[6].map??=texture(windowMap());
          const reverse=lines.reduce((n,r)=>n+r.x*r.dz-r.z*r.dx,0)>0;
          const count=row.bays.length;
          for(let j=0;j<count;j++){
            const vertex=(q,y)=>[x+s.dx*q/count,y,z+s.dz*q/count];
            const a=vertex(j,0),b=vertex(j+1,0),d=vertex(j+1,base),e=vertex(j,base);
            const [l,r,t,u]=windowUV(row.first+j,reverse);
            tri(batches[6],c,a,b,d,[l,t],[r,t],[r,u]);tri(batches[6],c,d,e,a,[r,u],[l,u],[l,t])
          }
        }
        const a=[x,base,z],b=[X,base,Z],d=[X,h,Z],e=[x,h,z],v=levels*base/h;
        tri(batch,c,a,b,d,[0,v],[w,v],[w,levels]);tri(batch,c,d,e,a,[w,levels],[0,levels],[0,v])
      }
    }
    const [outer,...holes]=rings.map(p=>p.map(([x,z])=>new T.Vector2(x,z)));
    const verts=[outer,...holes].flat().map(v=>[v.x,style===3?h+.52:h,v.y]);
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(outer,holes))tri(roof,slate,verts[i],verts[j],verts[k],[0,0],[0,0],[0,0])
  }
  batches.forEach(({v,uv,rgb},i)=>{
    if(!v.length)return;
    const g=new T.BufferGeometry();
    for(const [name,arr,n] of [['position',v,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n));
    g.computeVertexNormals();
    const m=new T.Mesh(g,materials[i]);m.castShadow=m.receiveShadow=true;group.add(m)
  });
  return group
}
export function terrain(scene,features,x,z,cache,arch,transit,rain){
  const floor=ground(features,x,z,cache,transit,rain);
  const owned=[],release=[];
  for(const f of features){
    if(f.kind!=='b')continue;
    if(isGate(f)||f.summit==='pavilion'||Math.max(f.x2-f.x1,f.z2-f.z1)>=88)release.push(arch.retain(scene,f));
    else if(f.cx>=x&&f.cx<x+cell&&f.cz>=z&&f.cz<z+cell)owned.push(f)
  }
  const blocks=buildings(owned,arch.materials);
  scene.add(floor,blocks);
  return {features,floor,dispose(){
    for(const drop of release)drop();
    floor.material.map.dispose();floor.material.dispose();floor.geometry.dispose();floor.removeFromParent();
    blocks.traverse(m=>m.geometry?.dispose());blocks.removeFromParent()
  }}
}
