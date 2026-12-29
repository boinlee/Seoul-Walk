import * as T from 'three';
import {btn,el,collect} from './journey.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';

// The library is private to this browser origin. Blobs never leave the device.
let db;
function library(action,value){
  if(!db)db=new Promise((ok,bad)=>{
    const r=indexedDB.open('wander-local-worlds',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('worlds');
    r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)
  });
  return db.then(d=>new Promise((ok,bad)=>{
    const tx=d.transaction('worlds',action==='get'||action==='getAllKeys'?'readonly':'readwrite');
    const store=tx.objectStore('worlds'),req=action==='put'?store.put(value,value.name):action==='getAllKeys'?store.getAllKeys():store[action](value);
    tx.oncomplete=()=>ok(req.result);tx.onabort=()=>bad(tx.error)
  }))
}
async function parse(files){
  const find=rx=>files.find(f=>rx.test(f.webkitRelativePath||f.name));
  const file=find(/(?:^|\/)scene\/scene\.ply$/i)||find(/(?:^|\/)scene\.ply$/i)||find(/\.(?:ply|splat|spz|glb)$/i);
  if(!file||file.size>256*1024*1024)throw Error('256MB 이하의 PLY, SPLAT, SPZ 또는 GLB를 선택하세요.');
  async function json(f){return f&&f.size<2e6?JSON.parse(await f.text()):{}}
  const config=await json(find(/(?:^|\/)world\.json$/i)),camera=await json(find(/(?:^|\/)camera\.json$/i));
  const name=(config.title||file.webkitRelativePath.split('/').shift()||file.name).toString().slice(0,70);
  return {file,config,camera,name}
}
const number=(x,d,lo,hi)=>Number.isFinite(x)?T.MathUtils.clamp(x,lo,hi):d;
async function openScene(data,renderer){
  const {file,config,camera}=data,scene=new T.Scene();
  scene.background=new T.Color(0x241d32);
  const frame={scene,speed:1.38,eye:number(config.eye,1.6,.4,4),firstPerson:true,spawn:[0,0,0,0]};
  let radius=6;
  frame.blocked=(x,z)=>Math.hypot(x,z)>radius;
  if(/\.glb$/i.test(file.name)){
    const manager=new T.LoadingManager();
    manager.setURLModifier(url=>{if(!/^(blob:|data:)/.test(url))throw Error('외부 파일이 없는 GLB를 사용하세요.');return url});
    const gltf=await new GLTFLoader(manager).parseAsync(await file.arrayBuffer(),'');
    const box=new T.Box3().setFromObject(gltf.scene),v=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());
    if(!Number.isFinite(v.length())||v.length()<.001)throw Error('빈 모델입니다.');
    const f=10/Math.max(v.x,v.z,v.y);gltf.scene.scale.multiplyScalar(f);
    gltf.scene.position.sub(new T.Vector3(c.x,box.min.y,c.z).multiplyScalar(f));
    const ground=new T.Mesh(new T.CircleGeometry(35,64),new T.MeshLambertMaterial({color:0xb59282}));
    ground.rotation.x=-Math.PI/2;ground.position.y=-.015;
    const sun=new T.DirectionalLight(0xffdba6,2.4);sun.position.set(6,9,4);
    scene.add(ground,gltf.scene,new T.HemisphereLight(0xfff1dc,0x986579,1.7),sun);
    scene.background.setHex(0xffc696);scene.fog=new T.FogExp2(0xffc696,.048);
    radius=17;frame.firstPerson=false;frame.spawn=[0,8,0,-.13];frame.speed=3.1;
    frame.dispose=()=>scene.traverse(o=>{
      o.geometry?.dispose();for(const m of [o.material].flat())if(m){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose()}
    })
  }else{
    const {SplatMesh,SparkRenderer}=await import('./vendor/spark.js');
    const mesh=new SplatMesh({fileBytes:new Uint8Array(await file.arrayBuffer()),fileName:file.name});
    try{
      await mesh.initialized;
      const spark=new SparkRenderer({renderer,minSortIntervalMs:55});
      scene.add(spark,mesh);
      const cv=camera.coordinate_system==='OpenCV'||!!config.eye||/scene\.ply$/i.test(file.name);
      if(cv){
        mesh.rotation.x=Math.PI;mesh.position.y=frame.eye;mesh.scale.setScalar(number(config.grow,1,.05,30));
        frame.fov=number(config.fov??camera.fov_y,47,20,100);
        radius=number((camera.median_depth??config.median_depth)*.34,2.6,.6,12);frame.speed=Math.min(1.3,radius*.45)
      }else{
        mesh.rotation.x=Math.PI;frame.spawn=[0,3,0,0];mesh.position.y=frame.eye
      }
      frame.dispose=()=>{mesh.dispose();spark.dispose?.();scene.clear()}
    }catch(e){mesh.dispose?.();throw e}
  }
  return frame
}
export function memories(ctx){
  const {modal,toast,enter,renderer,travel}=ctx;
  async function open(){
    const b=modal('내가 기억하는 서울','memory','실제 거리의 배치를 살펴보거나 직접 만든 3D 장면으로 걸어 들어가세요.');
    btn('광화문 실제 거리 걷기',async e=>{
      e.currentTarget.disabled=true;
      try{
        const {gwanghwamun}=await import('./districts/gwanghwamun.js');
        const r=await gwanghwamun(ctx);
        if(!b.contains(e.target)){r.dispose();return}
        r.reset=()=>travel(...r.spawn);await enter('real',r);collect('광화문 거리 지도')
      }catch(err){console.error(err);open();toast('광화문 지도를 열 수 없어요.')}
    },b,'main');
    b.append(el('small','OpenStreetMap 기반 도로·건물  ·  외관과 일부 높이는 상상해서 그렸어요.'));
    b.append(el('h3','나의 3D 공간'),el('p','직조공의 계곡이나 SHARP에서 내보낸 장면 폴더 또는 3D 파일을 선택하세요. 내 기기에서만 열립니다.'));
    const keep=el('input');keep.type='checkbox';
    const label=el('label',' 이 브라우저에 저장');label.prepend(keep);b.append(label);
    const row=el('div','','row');b.append(row);
    async function visit(data,store){
      const panel=modal('공간을 불러오는 중','memory',data.name),status=el('p','준비가 끝나면 기억의 골목으로 이동합니다.');panel.append(status);
      try{
        const r=await openScene(data,renderer);
        if(!panel.contains(status)){r.dispose();return}
        if(store)try{await library('put',data)}catch{toast('저장 용량이 부족해 이번만 열었어요.')}
        if(!panel.contains(status)){r.dispose();return}
        r.reset=()=>travel(...r.spawn);await enter('memory',r)
      }catch(err){console.warn(err);open();toast('3D 파일을 열지 못했어요. 파일 형식 또는 메모리를 확인해 주세요.',5000)}
    }
    function picker(dir){
      const f=el('input');f.type='file';f.hidden=true;f.multiple=true;
      if(dir)f.webkitdirectory=true;else f.accept='.glb,.ply,.spz,.splat,.json';
      f.onchange=async()=>{try{await visit(await parse([...f.files]),keep.checked)}catch(err){toast(err.message,4500)}};
      b.append(f);btn(dir?'장면 폴더':'3D 파일',()=>f.click(),row)
    }
    picker(false);picker(true);
    if(['localhost','127.0.0.1'].includes(location.hostname)){
      fetch('/walk/features').then(r=>r.json()).then(options=>{
        if(!options.photos||!row.isConnected)return;
        const f=el('input');f.type='file';f.accept='image/jpeg,image/png,image/webp';f.hidden=true;row.append(f);
        btn('내 PC에서 사진을 3D로 변환',()=>f.click(),row,'main');
        f.onchange=async()=>{
          const input=f.files[0];if(!input)return;
          if(input.size>16*1024*1024)return toast('16MB 이하의 사진을 선택해 주세요.');
          const b=modal('기억의 골목 만들기','memory','이 PC의 SHARP 모델이 한 장의 사진을 3D로 변환하고 있어요.');
          const status=el('p','장면이 준비되면 자동으로 입장해요. 사진은 이 PC 밖으로 전송되지 않아요.');b.append(status);
          try{
            const r=await fetch('/walk/reconstruct',{method:'POST',body:input});
            if(!r.ok)throw Error('SHARP');
            const file=new File([await r.blob()],'scene.ply');
            if(status.isConnected)await visit({name:input.name.slice(0,70),file,camera:JSON.parse(r.headers.get('X-Scene-Camera')),config:{}},keep.checked)
          }catch{if(status.isConnected){open();toast('사진 변환에 실패했어요. PC의 SHARP 설정과 사진 형식을 확인하세요.',5000)}}
        }
      }).catch(()=>{})
    }
    b.append(el('small','GLB · PLY · SPLAT · SPZ   /   최대 256MB. 휴대폰에서는 작은 파일을 권장해요. 같은 이름으로 저장하면 이전 장면을 교체합니다.'));
    try{
      const keys=await library('getAllKeys');
      if(!b.contains(keep))return;
      for(const key of keys){
        const line=el('div','','row');b.append(line);
        btn(key,async()=>visit(await library('get',key),false),line);
        btn('삭제',e=>{e.target.textContent='삭제 확인';e.target.onclick=async()=>{await library('delete',key);open()}},line,'mini')
      }
    }catch{b.append(el('small','이 브라우저에서는 장면을 저장할 수 없어요.'))}
  }
  return {open}
}
