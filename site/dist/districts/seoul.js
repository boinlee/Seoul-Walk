import {visibleRoads} from './busway.js';
import {fox} from './foxpath.js';
import {lensBlocked} from './streets.js';
import {nearbyDeck,beneath} from './northbank.js';
import {marketSpan,stageHit,tiger} from './marketwalk.js';
import {namSpan} from './namwalk.js';
import {jongSpan,atChime} from './jongno.js';
import {samilSpan,paperHit} from './samil.js';
import {arcadeSpan,chungSpan,theatreHit} from './euljiwalk.js';
import {shelfSpan} from './ginkgo.js';
import {wetReflections,streetRain} from './rainlight.js';
import {fairExit as leaveBooks} from './wordmarket.js';
import {onWordStage} from './wordwalk.js';
import {cartExit} from './sunsetmarket.js';
import {exitDisplay} from './transfer.js';
import {leaveKeys} from './bangsan.js';
import {riverPortraits} from './riverportraits.js';
import {lanternShow} from './ilgamart.js';
import {clearTram} from './historyplots.js';
import {clothSpan} from './clothwalk.js';
import {bridgeGuide} from './kitepath.js';
import {plazaSpan} from './wangwalk.js';
import {palaceSpan} from './palacelights.js';
import {footlights} from './footlights.js';
import {traffic} from './traffic.js';
import {clearCyclePath} from './cyclepath.js';
import {fairExit} from './downtown.js';
import {parkExit} from './parkplots.js';
import {floatingConcert} from './mulbit.js';
import * as T from 'three';
import {viaduct} from './viaduct.js';
import {clearPillar} from './line2.js';
import {makeKit} from './kit.js';
import {lakesideShow} from './lakeart.js';
import {skylineTower} from './laketower.js';
import {namyeong} from './namyeong.js';
import {clearStage} from './redplots.js';
import {marketLayer,shopExit} from './marketplots.js';
import {contains,size,extent,cell,decode,source,nearest,slice,obstructed,lineDistance} from './geography.js';
import {architecture,terrain} from './townscape.js';
import {lakeSurface} from './waterfront.js';
import {loadTransit} from './transit.js';
import {furnish} from './roadside.js';
import {eveningCruise} from './cruise.js';
import {summitLights} from './summit.js';
import {sogangArch} from './riverart.js';

const {floor,ceil,hypot}=Math,lot=48,frontMargin=22;
const index=(x,z,s)=>floor(x/s)+'-'+floor(z/s);
const gardenId=index(...fox.target,lot);
function around(x,z,s,r){
  const out=[];
  for(let i=Math.max(0,floor((x-r)/s));i<=Math.min(ceil(extent[0]/s)-1,floor((x+r)/s));i++)
    for(let j=Math.max(0,floor((z-r)/s));j<=Math.min(ceil(extent[1]/s)-1,floor((z+r)/s));j++){
      out.push({x:i*s,z:j*s,id:i+'-'+j,d:hypot((i+.5)*s-x,(j+.5)*s-z)})
    }
  return out.sort((a,b)=>a.d-b.d)
}

export async function createSeoul(ctx,points,origin,saved){
  const {world:w,scene:outdoor,pos,renderer}=ctx;
  const scene=new T.Scene(),sky=w.sky.clone(),horizon=w.horizon.clone();
  scene.userData.weatherRoof={near:nearbyDeck,contains:beneath,height:7.39};
  scene.fog=outdoor.fog.clone();
  horizon.traverse(m=>{if(m.material?.userData?.skyline)m.scale.set(1.84,.855,1.84)});
  const light=new T.HemisphereLight(0xffeadf,0xe5bcaf,1.68),sun=new T.DirectionalLight(0xffdfac,2.53);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:140});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.045;sun.shadow.bias=-.00022;
  scene.add(sky,horizon,light,sun,sun.target);
  const tiles=new Map(),pending=new Map(),land=new Map(),props=new Map(),retry=new Map();
  const rain=streetRain(),arch=architecture(),kit=makeKit(new T.Group(),w.models,w.cache);
  scene.add(kit.group);
  const water=lakeSurface(kit,0,0,560,560,false,true);water.position.y=-.09;
  const pools=[];
  for(let i=0;i<2;i++){
    const mark=new T.Mesh(new T.PlaneGeometry(1.1,1.98),w.contact.clone());
    mark.rotation.x=-Math.PI/2;mark.visible=false;scene.add(mark);pools.push(mark)
  }
  eveningCruise(kit,water,pos);
  const gate=w.models.gate.clone(),tower=w.models.tower.clone();
  gate.position.set(6786,0,1562);gate.rotation.y=-.028;gate.scale.setScalar(1.38);
  tower.position.set(7792,0,4296);tower.scale.setScalar(2.44);scene.add(gate,tower);
  const towerGlow=summitLights(tower),lakeTower=skylineTower(scene);
  sogangArch(kit);kit.finish();
  let [sx,sz,angle]=saved?[saved.x,saved.z,saved.yaw]:points[origin];
  if(origin===9&&!saved)angle=2.554;
  let disposed=false,dirty=true,prevX=-100,prevZ=-100,lastShadow=-1,current=origin,road='',nextStreet=0;
  let wantLand=[],wantProps=[],wantTiles=new Set();
  // The optional layer never delays the first playable frame. If it arrives
  // late, refresh each existing block in place without dropping collisions.
  let transit=()=>[];
  // The rail viaduct is longer than a single prop cell. Keep the whole
  // structure alive only near the station, including its two approaches.
  let rail,show,guide;
  const fleet=traffic(scene,navigator.maxTouchPoints||ctx.state.quality==='low');
  const river=riverPortraits(scene,water);
  const elevated=viaduct(scene),lanterns=lanternShow(scene,water),concert=floatingConcert(scene,water);
  function updateLake(x,z){
    const d=hypot(x-17826,z-8900);
    if(!show&&d<190){
      show=makeKit(new T.Group(),w.models,w.cache,384,true);
      lakesideShow(show,water,ctx.climate);
      show.finish();scene.add(show.group);dirty=true
    }else if(show&&d>215){
      show.dispose();show=null;dirty=true;
      water.material.uniforms.showCenter.value.set(-500,-500)
    }
  }
  function updateRail(x,z){
    const distance=hypot(x-6291,z-5354);
    if(!rail&&distance<156){
      rail=makeKit(new T.Group(),w.models,w.cache,512,true);
      namyeong(rail);rail.finish();scene.add(rail.group);dirty=true
    }else if(rail&&distance>179){
      rail.dispose();rail=null;dirty=true
    }
  }
  loadTransit().then(indexed=>{
    if(disposed||!indexed)return;
    transit=indexed;
    for(const k of [...land.values(),...props.values()])k.refresh=true
  });
  function fetchTile(id){
    if(tiles.has(id))return Promise.resolve();
    if(pending.has(id))return pending.get(id);
    const promise=source(id).then(rows=>{
      if(!disposed&&wantTiles.has(id)){tiles.set(id,[...decode(rows),...marketLayer(id)]);dirty=true;retry.delete(id)}
    }).finally(()=>pending.delete(id));
    pending.set(id,promise);return promise
  }
  function request(x,z){
    if(elevated.stream(x,z))dirty=true;
    prevX=x;prevZ=z;updateRail(x,z);updateLake(x,z);
    wantTiles=new Set(around(x,z,size,264).map(q=>q.id));
    wantLand=around(x,z,cell,132);wantProps=around(x,z,lot,54);
    // The moon is visible across the whole plaza. Request only its cell
    // a little earlier so it cannot pop in halfway across the first road.
    const gardenDistance=hypot(x-fox.target[0],z-fox.target[1]);
    if(gardenDistance<101&&!wantProps.some(q=>q.id===gardenId)){
      const [a,b]=fox.target.map(v=>floor(v/lot)*lot);
      wantProps.push({x:a,z:b,id:gardenId,d:gardenDistance})
    }
    // At the guitar-shop bend the path briefly leaves the fetch radius
    // by only 7 m. Keep a small fringe of decoded data (at most 2×2 tiles)
    // without requesting any more tiles or keeping their GPU meshes alive.
    const retained=new Set(around(x,z,size,328).map(q=>q.id));
    for(const id of tiles.keys())if(!retained.has(id))tiles.delete(id);
    for(const [active,needed] of [[land,wantLand],[props,wantProps]]){
      for(const [id,item] of active)if(!needed.some(q=>q.id===id)){
        item.dispose();active.delete(id);dirty=true
      }
    }
  }
  function getFeatures(x,z,width,margin=0){
    const found=new Map();
    for(const features of tiles.values())for(const f of slice(features,x-margin,z-margin,width+2*margin))found.set(f.kind+f.id,f);
    return [...found.values()]
  }
  function build(q,front){
    if(front){
      const k=makeKit(new T.Group(),w.models,w.cache,navigator.maxTouchPoints||ctx.state.quality==='low'?320:512,true);
      k.viewer=pos;k.climate=ctx.climate;k.stalls=[];k.awnings=[];k.cx=q.x+lot/2;k.cz=q.z+lot/2;
      furnish(k,getFeatures(q.x,q.z,lot,frontMargin),q.x,q.z,lot,points,transit(q.x,q.z,lot));
      k.finish();k.green=[];
      k.group.traverse(o=>{if(o.material?.userData?.foliage!==undefined)k.green.push(o.material)});
      if(k.feature&&k.feature===props.get(q.id)?.feature)k.showtime=props.get(q.id).showtime;
      props.set(q.id,k);scene.add(k.group)
    }else{
      const rows=getFeatures(q.x,q.z,cell,2);
      land.set(q.id,terrain(scene,rows,q.x,q.z,w.cache,arch,transit(q.x,q.z,cell),rain))
    }
    dirty=true
  }
  function canFurnish({x,z}){
    // Use the same road/footprint margin as getFeatures. No partial shops
    // on a seam, and no wait for distant map requests on the other side.
    const left=Math.max(0,x-frontMargin),top=Math.max(0,z-frontMargin);
    const right=Math.min(extent[0]-1,x+lot+frontMargin);
    const bottom=Math.min(extent[1]-1,z+lot+frontMargin);
    for(let i=floor(left/size);i<=floor(right/size);i++)
      for(let j=floor(top/size);j<=floor(bottom/size);j++)
        if(!tiles.has(i+'-'+j))return false;
    return true
  }
  function fill(){
    const a=wantLand.find(q=>!land.has(q.id)&&tiles.has(index(q.x,q.z,size)));
    const b=wantProps.find(q=>!props.has(q.id)&&canFurnish(q));
    if(a&&(!b||a.d<104))build(a,false);else if(b)build(b,true);
    else for(const [list,items,front] of [[wantLand,land,false],[wantProps,props,true]]){
      const q=list.find(q=>items.get(q.id)?.refresh&&(!front||canFurnish(q)));
      if(q){const old=items.get(q.id);build(q,front);old.dispose();break}
    }
  }
  function dispose(){
    guide?.dispose();fleet.dispose();river.dispose();lanterns.dispose();concert.dispose();elevated.dispose();show?.dispose();rail?.dispose();disposed=true;for(const item of [...land.values(),...props.values(),kit,arch])item.dispose();
    for(const p of pools){p.geometry.dispose();p.material.dispose()}
    horizon.traverse(m=>{if(m.isInstancedMesh)m.dispose()});
    lakeTower.dispose();towerGlow.dispose();sun.shadow.dispose();tiles.clear();land.clear();props.clear();scene.clear()
  }
  request(sx,sz);
  try{
    await Promise.all([...wantTiles].map(fetchTile));
    if(saved){
      const stage=onWordStage(sx,sz);if(stage)[sx,sz]=stage.spot;
      if(stageHit(sx,sz))[sx,sz]=tiger.at(0,2.32);
      if(atChime(sx,sz))sz+=1.086;
      if(theatreHit(sx,sz))sz=sz>2598?2600.7:2597.55;
      if(paperHit(sx,sz))sx=7767.7;
      [sx,sz]=leaveBooks(...cartExit(sx,sz));
      [sx,sz]=exitDisplay(...leaveKeys(...clearPillar(...clearTram(sx,sz))));
      [sx,sz]=clearCyclePath(...parkExit(sx,sz));
      [sx,sz]=fairExit(...clearStage(sx,sz));
      const over=getFeatures(sx-1,sz-1,2).find(f=>f.booth&&contains(f,sx,sz));
      if(over)[sx,sz]=shopExit(over);
      const pier=rail?.walls.find(w=>sx>w[0]-.19&&sx<w[2]+.19&&sz>w[1]-.19&&sz<w[3]+.19);
      if(pier)sx=pier[2]+.52
    }
    for(const q of wantLand)if(q.d<148)build(q,false);
    for(const q of wantProps)if(q.d<60)build(q,true);
    if(saved)for(const k of props.values())if(k.restoreStart)[sx,sz]=k.restoreStart(sx,sz)
  }catch(err){dispose();throw err}
  // Only test near the camera. A shop edge must not occlude a merchant or
  // count as a solid wall for a walking route, a crossing or a transit stop.
  function underAwning(x,z,near=false){
    for(let i=floor((x-4)/lot);i<=floor((x+4)/lot);i++)
      for(let j=floor((z-4)/lot);j<=floor((z+4)/lot);j++){
        const kit=props.get(i+'-'+j);
        if(!kit)continue;
        if(lensBlocked(kit.awnings,x,z,near))return true
      }
    return false
  }
  function blocked(x,z,cam=false,ignore=null){
    if(x<1||z<1||x>=extent[0]-1||z>=extent[1]-1)return !cam;
    const block=land.get(index(x,z,cell));
    if(!block)return !cam;
    if(obstructed(block.features,x,z,cam))return true;
    if(rail?.walls.some(w=>x>w[0]-.19&&x<w[2]+.19&&z>w[1]-.19&&z<w[3]+.19))return true;
    // The centre of a stall may belong to a different 48 m cell from
    // the counter edge. Test only cells within the biggest prop radius.
    let hit=false;
    for(let i=floor((x-4)/lot);i<=floor((x+4)/lot)&&!hit;i++)
      for(let j=floor((z-4)/lot);j<=floor((z+4)/lot)&&!hit;j++){
        const walls=props.get(i+'-'+j)?.walls;
        if(walls)hit=walls.some(w=>w!==ignore&&(!cam||w[4]>=2)&&x>w[0]-.19&&x<w[2]+.19&&z>w[1]-.19&&z<w[3]+.19)
      }
    if(!hit)return false;
    if(cam)return true;
    // Oblique carts have conservative box bounds. Preserve the mapped path
    // and its approach even if the corner of one of these boxes overlaps it.
    return !block.features.some(f=>f.kind==='r'&&f.lines.some(s=>lineDistance(x,z,s)<.85))
  }
  // A sidestep can leave the surveyed centreline. Use the clearance
  // applied to promenades at build time, including the live traffic lanes.
  function passingSpace(x,z){
    const block=land.get(index(x,z,cell));
    if(!block||blocked(x,z)||blocked(x,z,true)||underAwning(x,z,true))return false;
    if(block.features.some(f=>f.kind==='r'&&(f.type===0||f.type===3)&&
      f.lines.some(l=>lineDistance(x,z,l)<f.width*.5+.28)))return false;
    return !visibleRoads(x,z,3.55).size
  }
  function update(t,cam,night,leaves,sunOffset){
    const {x,z}=pos,street=ctx.extra();
    const plaza=street?.route?.foxSpan||palaceSpan(street?.route,street?.step)||marketSpan(street?.route,street?.step)||namSpan(street?.route,street?.step)||jongSpan(street?.route,street?.step)||plazaSpan(street?.route,street?.step)||bridgeGuide(street?.route,street?.step)||clothSpan(street?.route,street?.step)||shelfSpan(street?.route,street?.step)||chungSpan(street?.route,street?.step)||arcadeSpan(street?.route,street?.step)||samilSpan(street?.route,street?.step);
    if((street?.route?.local||plaza)&&!guide)guide=footlights(scene);
    guide?.update(street?.route,street?.step,pos,t,ctx.state.photo||street?.windowRide,plaza);
    if(hypot(x-prevX,z-prevZ)>5)request(x,z);
    for(const id of wantTiles)if(!tiles.has(id)&&!pending.has(id)&&!(retry.get(id)>t)){
      fetchTile(id).catch(()=>{
        if(!retry.has(id))ctx.toast('다음 지도를 다시 불러오고 있어요.');
        retry.set(id,t+3)
      })
    }
    fill();
    if(t>nextStreet){
      current=nearest(points,x,z);nextStreet=t+.3;
      let best=15;road='';
      for(const f of land.get(index(x,z,cell))?.features||[])if(f.kind==='r'&&(f.name||f.crossing)){
        for(const s of f.lines){const d=lineDistance(x,z,s);if(d<best){best=d;road=f.crossing?.name||f.name}}
      }
    }
    sky.position.copy(cam.position);horizon.position.set(x,0,z);water.position.set(x,-.09,z);
    // Raise the distant panorama with the pilot. At roof level its lower
    // edge otherwise reveals the perimeter of the streamed city below.
    horizon.scale.y=1+(street?.flightHeight||0)*.022;
    scene.fog.color.copy(outdoor.fog.color);scene.fog.density=outdoor.fog.density*.73;
    const actors=[ctx.hero(),ctx.extra()?.host?.obj];
    rain.step(ctx.climate.weather===1,t,actors[0],actors[0].visible&&!street?.windowRide&&!street?.lens);
    pools.forEach((m,i)=>{
      const actor=actors[i];m.visible=!!actor?.visible;
      if(!m.visible)return;
      const s=27/sunOffset.y;
      m.position.copy(actor.position);m.position.y=.036;m.position.x-=sunOffset.x*.021*s;m.position.z+=.54*s;
      m.scale.y=1.31*s;m.rotation.set(-Math.PI/2,Math.atan2(-sunOffset.x,28),0,'YXZ');m.material.opacity=.38-night*.16
    });
    light.intensity=1.76-night*.72;light.color.setHex(0xffe5ec).lerp(new T.Color(0x90b4ff),night);
    sun.intensity=(2.63-night*2.21)*(ctx.climate.weather===1?.57:1);
    sun.color.setHex(night>.7?0x95bafa:0xffdfaf);
    const step=floor(ctx.climate.minutes/4);
    if(dirty||sun.target.position.distanceTo(pos)>5.2||lastShadow!==step){
      sun.target.position.copy(pos);sun.position.copy(pos).add(sunOffset);
      renderer.shadowMap.needsUpdate=true;dirty=false;lastShadow=step
    }
    elevated.update(t,night,ctx.extra()?.windowRide?.lane);
    fleet.update(t,night,pos,cam,ctx.extra()?.windowRide);
    concert.update(pos,t,night);lanterns.update(pos,t,night);river.update(pos,t,night);
    show?.update(t,night);lakeTower.update(pos,night,t);
    rail?.update(t,night);towerGlow.update(night);kit.update(t,night);arch.update(night,t);
    for(const k of props.values()){
      k.group.visible=k.feature===fox.key?hypot(x-fox.target[0],z-fox.target[1])<95:hypot(k.cx-x,k.cz-z)<78;
      if(k.group.visible){
        k.season=ctx.climate.season;k.precipitation=ctx.climate.weather;
        const wet=k.precipitation===1&&hypot(k.cx-x,k.cz-z)<63;
        if(wet&&!k.reflect)k.reflect=wetReflections(k);
        k.reflect?.(wet,t,night);
        k.update(t,night);for(const m of k.green)leaves(m)
      }
    }
    for(const {floor} of land.values()){
      floor.material.color.setHex(ctx.climate.weather===1?0xb2b6c6:0xffffff);
      floor.material.emissive.setHex(0xd3ecff);
      floor.material.emissiveIntensity=(ctx.climate.season===3?.52:ctx.climate.weather===2?.24:0)*(1-night*.87)
    }
  }
  return {scene,spawn:[sx,sz,angle,Number.isFinite(saved?.pitch)?T.MathUtils.clamp(saved.pitch,-.85,.882):(origin===3&&sz<4500?-.24:origin===1?-.115:origin===9&&!saved?-.061:.048)],blocked,underAwning,passingSpace,update,dispose,
    ripple:water.material.uniforms.lantern,rippleTint:water.material.uniforms.rippleTint,
    transit:(x,z,w)=>transit(x,z,w),
    perform(key,t){
      for(const k of props.values())if(k.feature===key)k.showtime=t
    },
    stalls:()=>[...props.values()].flatMap(k=>k.stalls),
    playFireworks:concert.play,
    get railCells(){return elevated.cells},
    // The bus can skip a two-kilometre ride. Request its destination
    // without evicting the current street until the arrival tile exists.
    prepareStop(x,z){
      const id=index(x,z,size);
      wantTiles.add(id);
      return tiles.has(id)
    },
    loaded:(x,z)=>tiles.has(index(x,z,size))&&land.has(index(x,z,cell)),
    mapFeatures:(x,z,r)=>getFeatures(x-r,z-r,2*r),
    get current(){return current},get road(){return road},get counts(){return [tiles.size,land.size,props.size,pending.size]}}
}
