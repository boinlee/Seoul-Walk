import * as T from 'three';
import {lanes} from './lanes.js';
import {makeKit} from './kit.js';

export const places=['북촌 한옥마을','광화문·경복궁','청계천','남산서울타워','익선동','을지로','한강공원','홍대','성수동','잠실'];
export const routes=[[0,21.85,-.026,.022],[0,-10.17,0,-.218],[3.92,1.68,-.92,.13],[25,-32.18,0,-.405],
 [78,31,0,.035],[143,31,0,-.042],[0,69,Math.PI,.035],[-78,31,0,.032],[78,84,0,-.035],[143,84,.055,-.175]];
export const chunks=[
  [4,78,23,()=>import('./ikseon.js')],[5,143,23,()=>import('./euljiro.js')],
  [6,0,79,()=>import('./hangang.js')],[7,-78,23,()=>import('./hongdae.js')],
  [8,78,76,()=>import('./seongsu.js')],[9,143,76,()=>import('./jamsil.js')]
];
export function district(x,z){
  if(z>=48)return x<49?6:x<110?8:9;
  if(x< -45)return 7;
  if(x>45)return x<110?4:5;
  if((z<-35&&x>11)||(x>15&&z<-30))return 3;
  if(z<-9.58)return 1;
  if(z<3.65)return 2;
  return 0;
}
export function outside(x,z){
  if(z<.5)return Math.abs(x)>40||z< -74;
  if(x< -111||x>176||z>101)return true;
  if(z<48)return false;
  return x< -48||(x<49&&z>=78.85)
}
export const stations=[[2.5,32],[-5,-16],[-9,2.06],[17,-32],[81,38],[146,38],[3,61],[-75,38],[81,91],[146,91]];
export const doors=[
 ['cafe','달빛다방',-4.28,21.32],['books','소담책방',4.26,21.32],['home','나의 자취방',-4.32,31.77],
 ['palace','경복궁 근정전',0,-67.88],['gift','온점 소품실',74.7,28.6],
 ['print','세운인쇄',139.7,28.6],['roof','옥상사진관',146.3,26.2],['gallery','성수 전시관',83.3,79.8],
 ['deck','남산 전망대',25,-53.9],['cable','남산 케이블카',21.25,-34.03],['cableDown','하행 케이블카',20.86,-52.3],
 ['popup','팝업스토어',73.5,79.8],['flea','토요일 장터',-80.8,28.7],['busk','거리 공연',-75.6,21.2],
 ['bike','자전거 대여',-4.2,69],['picnic','피크닉',4.4,73],['fireworks','한강 불꽃놀이',0,77.4],
 ['wheel','호수 대관람차',130.5,78.2],['carousel','회전목마',156,81.5],['lake','석촌호수',143,78],
 ...stations.map(([x,z],i)=>['station',places[i]+'역',x,z])
];
export const roomNames={cafe:'달빛다방',books:'소담책방',home:'나의 자취방',station:'지하철 승강장',print:'세운인쇄',gift:'온점 소품실',palace:'근정전',gallery:'성수 전시관',roof:'옥상사진관',deck:'남산 전망대',memory:'기억의 골목',real:'실제 서울 산책'};
export const spots=[['달빛다방의 창',-1,22],['홍예문의 빛',0,-25.9],['징검다리의 오후',-13,-4.5],['서울의 불빛',25,-52],['익선동 등불',78,20],['을지로 옥상',152.46,25.35],['강물에 핀 꽃',0,77.3],['작은 무대',-76,21.2],['벽돌과 그림자',78,69],['하늘의 바퀴',147,82]];
export const souvenirs=['밤 라테','단청 조각','물빛 사진','전망대 엽서','가을 책갈피'];
export function hits(walls,x,z,cam=false){
  const r=cam?.16:.307;
  for(const [x1,z1,x2,z2,h] of walls)if((!cam||h>1.7)&&x>x1-r&&x<x2+r&&z>z1-r&&z<z2+r)return true;
  return false;
}
function subway(k,x,z,name){
  k.cyl(x,1.18,z,.069,2.36,0x273c51);k.cyl(x,.106,z,.23,.212,0x323c56);
  k.box(x,2.4,z,2.49,.64,.13,0x24475b);
  for(const s of [-1,1])k.sign('Ⓜ   '+name.replace(' 한옥마을','').replace('·경복궁','')+'역',x,2.4,z+s*.071,2.45,.593,s<0?Math.PI:0,'#14516b','#fff2c5',true);
  k.box(x,2.71,z,2.52,.053,.18,0x72d7c7,0,0,0,true);k.wall(x,z,.148,.148,1);
}
export function city(scene,core,invalid,onError){
  const {models,cache}=core,active=new Map(),pending=new Map();
  const walks=lanes(scene,models,cache);
  const links=new T.Group();scene.add(links);
  const k=makeKit(links,models,cache);
  for(let i=0;i<4;i++)subway(k,...stations[i],places[i]);
  for(const [x,z,label] of [[-3.1,35.15,'한강공원'],[41,16.8,'익선동 · 을지로'],[-41,16.8,'홍대 걷고싶은길'],[-2.74,-39.8,'경복궁 근정전'],[3.68,-66.8,'근정전'],[-4.35,30.4,'우리 집']]){
    k.cyl(x,1.14,z,.066,2.28,0x6b4131);k.box(x,2.16,z,2.39,.55,.13,0x743e32);
    for(let s of [-1,1])k.sign(label,x,2.16,z+s*.074,2.34,.52,s===1?0:Math.PI,'#385856','#fff1ce')
  }
  k.box(0,5.22,-70.096,3.52,1.23,.17,0x472e2b);
  k.sign('勤 政 殿',0,5.222,-69.994,3.29,1.03,0,'#292327','#ffda88',true);
  // A traditional palace courtyard on the rear approach.
  for(let s of [-1,1]){
    for(let i=0;i<10;i++){
      const x=s*3.85,z=-44-i*2.43;
      k.box(x,.36,z,.39,.74,.4,0xb3a59d);k.ball(x,.799,z,.25,.17,.25,0xe0c5a9);
      if(i<9)k.box(x,.552,z-1.215,.13,.16,2.43,0xbdac9e);
    }
    k.wall(s*3.85,-54.9,.46,22.5,1);
    k.cyl(21.25+s*1.3,2.08,-34.7,.114,4.16,0x5b3b37);
    k.cyl(20.86+s*1.3,8.96,-52.95,.114,4.55,0x5b3b37);
    k.rod([21.25+s*.19,4.18,-34.7],[20.86+s*.19,11.26,-52.95],.034,0x483449);
  }
  for(let [x,y,z] of [[21.25,3.72,-34.7],[20.86,10.81,-52.95]]){
    k.box(x,y,z,3.04,.79,.44,0x7c3630);k.sign('남산 케이블카',x,y,z+.23,2.89,.68,0,'#943e37','#ffebbb');
  }
  // Walkable observation ring around the upper tower.
  k.cyl(25,21.994,-57,4.54,.238,0x4e4650);
  for(let i=0;i<48;i++){
    const p=(u,y)=>[25+4.4*Math.sin(u*Math.PI/24),y,-57+4.4*Math.cos(u*Math.PI/24)];
    k.rod(p(i,22.1),p(i,23.14),.032,0x594851);
    k.rod(p(i,23.14),p(i+1,23.14),.042,0xe3ad79);
    if(i%4===0)k.ball(...p(i,23.19),.064,.07,.064,0xffc26c,true)
  }
  // Side streets join at the public crosswalks, including the river approach.
  for(let x of [-45,45,110])for(let j=0;j<8;j++)
    k.box(x-2.36+j*.68,.024,38,.35,.024,4,0xe1d7c8);
  for(let i=0;i<8;i++)k.box(0,.025,45.6+i*.61,4,.021,.29,0xe9dfd4);
  k.finish();
  const ground=cache.get('paving').clone();ground.repeat.set(38,16);ground.needsUpdate=true;
  const g=new T.Mesh(new T.PlaneGeometry(322,130),new T.MeshLambertMaterial({map:ground,color:0xe4e0e7}));g.position.set(32,-.025,65.5);g.rotation.x=-Math.PI/2;g.receiveShadow=true;scene.add(g);
  const border=new T.Group();scene.add(border);
  const a=makeKit(border,models,cache);
  function edge(x,z,w,d){a.box(x,.41,z,w,.82,d,0x937c73);a.box(x,.879,z,w+.12,.13,d+.12,0xe1c59e)}
  edge(-112,24,.4,48);edge(-80,48.5,64,.4);edge(-49,63,.4,30);edge(177,50,.4,101);edge(113,102,128,.4);edge(-79,.34,69,.4);edge(110,.34,136,.4);
  for(let i=0;i<66;i++){
    const x=-117+i*4.57;
    if(Math.abs(x)>49)a.tree(x,-1.3,.94+.22*Math.sin(i),i%4);
    if(x>50)a.tree(x,104,1.06,i%4);
  }
  for(let i=0;i<7;i++)a.tree(-107+i*8,51,1.05,i%3);
  a.finish();
  // The ordinary blocks use distance-based culling. Only active districts own
  // collision shapes, signs and animation loops. Dispose distant kits on exit.
  async function load(i){
    if(i<4||active.has(i))return;
    if(pending.has(i))return pending.get(i);
    const [,x,z,importer]=chunks.find(c=>c[0]===i);
    const p=importer().then(mod=>{
      const group=new T.Group();group.name=places[i];group.position.set(x,0,z);
      const kit=makeKit(group,models,cache);
      mod.build(kit);subway(kit,stations[i][0]-x,stations[i][1]-z,places[i]);kit.finish();
      scene.add(group);active.set(i,kit);invalid();
    }).finally(()=>pending.delete(i));
    pending.set(i,p);return p
  }
  let timer=-1;const failed=new Set();
  function update(t,camera,night,pos){
    if(t>timer){
      timer=t+.28;
      for(const [i,x,z] of chunks){
        const d=Math.hypot(pos.x-x,pos.z-z),kit=active.get(i);
        if(!kit&&d<(i===6?74:59)&&!failed.has(i))load(i).catch(e=>{failed.add(i);onError(e)});
        if(kit&&d>(i===6?97:83)){kit.dispose();active.delete(i);invalid()}
      }
    }
    k.update(t,night);a.update(t,night);walks.update(t,camera,night);
    for(const [i,kit] of active){
      const d=kit.group.position.distanceTo(camera.position);
      kit.group.visible=d<(i===6?85:74);
      if(kit.group.visible)kit.update(t,night)
    }
  }
  return {active,load,update,blocked(x,z,cam=false){
    if(!cam&&(outside(x,z)||district(x,z)>=4&&!active.has(district(x,z))))return true;
    if(hits(k.walls,x,z,cam))return true;
    for(const b of walks.blocks)if(Math.abs(x-b.x)<48&&Math.abs(z-b.z)<43&&hits(b.k.walls,x,z,cam))return true;
    for(const v of active.values())if(hits(v.walls,x-v.group.position.x,z-v.group.position.z,cam))return true;
    return false
  }}
}
