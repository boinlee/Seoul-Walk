// The preview is an actual pair on a turntable in the room. Reuse the game
// camera and the player's boot pattern, including laces, welt and heel tabs.
import * as T from 'three';
import {makeKit} from './kit.js';
import {face,brass,wood,ink,cream,iron,planter,strand} from './streets.js';
import {room} from './culture.js';
import {hits} from './city.js';
import {sampleShoe} from './shoestreet.js';
import {leather,laces,pairs,shoeName,worn} from '../shoes.js';
import {bootMesh} from '../people.js';
import {collect,btn,el,$} from '../journey.js';

const walnut=0x5a3131,blue=0x1e4950,vermilion=0x993a33;
function shoebox(p,x,y,z,i){
  const c=[vermilion,blue,0xd18543,0x634e66][i%4];
  p.box(x,y+.14,z,.757,.268,.462,c);
  p.box(x,y+.286,z,.779,.063,.494,cream);
  p.box(x,y+.161,z+.237,.326,.103,.011,cream);
  p.box(x,y+.168,z+.245,.178,.026,.009,wood)
}
function shelving(p,x,z,w){
  p.box(x,2.737,z,w,5.47,.282,walnut);
  const n=Math.floor(w/.864);
  for(let j=0;j<7;j++){
    const y=.336+j*.718;
    p.box(x,y,z+.159,w,.086,.608,wood);
    p.box(x,y-.054,z+.266,w-.078,.04,.166,0xffcf85,0,0,0,true);
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)/2)*(w-.196)/n;
      if((j+i)%5===0||j===6||j===0){
        shoebox(p,u,y+.047,z+.272,j+i);
        if(i%2===0)shoebox(p,u,y+.366,z+.272,j+i+1)
      }else sampleShoe(p,u,y+.054,z+.304,leather[(i+j*2)%5][1])
    }
  }
  for(const s of [-1,1])p.box(x+s*(w/2-.05),2.74,z+.16,.122,5.43,.526,wood);
  p.wall(x,z+.217,w,.713,5.34)
}
function workbench(p,u,v){
  // Cast-iron sewing machine with a belt wheel, needle and spool.
  p.box(u,1.17,v,1.292,.093,.634,blue);
  p.box(u+.429,1.584,v,.326,.751,.381,blue);
  p.box(u,1.883,v,1.227,.297,.352,blue);
  p.box(u,1.883,v+.183,1.164,.059,.019,brass);
  p.box(u-.467,1.748,v,.263,.362,.396,blue);
  p.cyl(u-.466,1.42,v,.018,.419,brass);
  p.cyl(u+.243,2.196,v,.092,.314,vermilion);
  for(const y of [2.05,2.342])p.cyl(u+.243,y,v,.125,.043,brass);
  p.rod([u+.246,2.308,v],[u-.471,2.093,v],.006,cream);
  p.rod([u+.601,1.828,v],[u+.691,1.828,v],.213,iron);
  p.rod([u+.692,1.828,v],[u+.72,1.828,v],.111,brass)
}
function studio(k){
  room(k,false);
  const p=face(k,0,0);
  p.box(0,2.936,-6.458,6.408,5.84,.165,walnut);
  p.sign('성수 한 켤레',0,4.533,-6.307,5.642,1.147,'#772f30','#ffe3a5',true);
  p.sign('가죽을 고르고  ·  끈을 매고',0,3.518,-6.293,5.184,.651,'#21494b','#ffe5af');
  for(let i=-5;i<=5;i++){
    const x=.471*i;
    p.cyl(x,2.193,-6.067,.196,1.305+.074*Math.sin(i*2),leather[(5+i)%5][1]);
    p.cyl(x,2.93,-6.064,.097,.194,wood)
  }
  strand(k,[-6.457,5.98,-2.835],[6.457,5.98,-2.835],.921,30,[cream,0xffac60,0xff856a],.093);
  p.box(0,.246,-3.907,6.32,.492,1.523,wood);p.wall(0,-3.907,6.32,1.529,1.131);
  p.box(0,.533,-2.499,6.731,1.066,1.527,blue);
  p.wall(0,-2.487,6.771,1.607,1.201);
  for(let j=-16;j<=16;j++)p.box(j*.191,.537,-1.722,.115,.94,.081,0x326461);
  p.box(0,1.096,-2.499,6.892,.132,1.649,wood);
  p.sign('수 제 화  공 방',0,.587,-1.666,3.19,.594,'#773637','#ffdda1',true);
  for(const y of [.168,1.017])p.box(0,y,-1.67,6.721,.041,.05,brass);
  for(const s of [-1,1]){
    shelving(p,s*4.894,-6.217,3.258);
    const q=face(k,s*6.526,0,-s*Math.PI/2);
    for(let j=-1;j<=1;j++)shelving(q,j*3.243,0,3.216);
    planter(p,s*4.752,-2.416,.712,0xffb176);
    p.wall(s*4.752,-2.416,1.159,1.14,1.45);
    for(const v of [-2.257,2.228]){
      const u=2.376*s;
      p.cyl(u,5.037,v,.024,2.69,iron);
      p.cyl(u,3.624,v,.471,.417,vermilion,.133);
      p.cyl(u,3.407,v,.493,.055,brass);
      p.ball(u,3.326,v,.249,.203,.249,0xffe5a6,true);
      p.glow(u,3.176,v,2.379,0xffac64);k.pool(u,v,0,6.44,6.174)
    }
    const a=s*4.376;
    p.box(a,.395,1.321,2.396,.795,1.421,walnut);
    p.box(a,.811,1.321,2.514,.099,1.544,wood);
    p.wall(a,1.321,2.52,1.553,.916);
    for(let j=-1;j<=1;j++){
      shoebox(p,a+j*.77,.857,1.429,j+2);
      sampleShoe(p,a+j*.77,1.186,1.429,leather[j+2][1])
    }
  }
  workbench(p,-2.21,-2.463);
  for(let i=0;i<5;i++){
    const u=1.32+i*.362;
    p.cyl(u,1.376,-2.022,.135,.421,leather[i][1]);
    for(const y of [1.199,1.576])p.cyl(u,y,-2.022,.162,.056,cream)
  }
  p.cyl(0,1.209,-2.479,.692,.081,walnut);
  p.cyl(0,1.259,-2.479,.662,.057,brass);
  p.cyl(0,1.311,-2.479,.642,.066,blue)
}
export function openStore(stall,actor,offer,ctx){
  const {diary}=ctx,scene=new T.Scene(),k=makeKit(new T.Group());
  const sun=new T.DirectionalLight(0xffdebb,1.946);sun.position.set(3,6,5);
  const fill=new T.DirectionalLight(0xffebc8,1.157);fill.position.set(-1,5,-3);
  scene.background=new T.Color(ink);
  scene.add(k.group,sun,fill,new T.HemisphereLight(0xfff5f0,0xe6c6ce,1.368));
  studio(k);k.finish();
  const before={parent:actor.parent,position:actor.position.clone(),angle:actor.rotation.y};
  scene.add(actor);actor.position.set(-.94,.514,-3.636);
  const tray=new T.Group();scene.add(tray);tray.position.set(0,1.345,-2.479);
  const saved=()=>worn(diary)??pairs(diary).at(-1)??1;
  let sample,turn=.726,posing=false;
  function clear(){
    for(const shoe of tray.children)shoe.geometry.dispose();
    tray.clear()
  }
  function show(id){
    if(sample===id)return;
    sample=id;clear();
    for(const s of [-1,1]){
      const shoe=bootMesh(shoeName(id));
      shoe.scale.setScalar(.027);
      shoe.position.set(.242*s,.648,-.059+s*.068);shoe.rotation.y=s*.092;
      tray.add(shoe)
    }
  }
  show(saved());
  const atCounter=()=>Math.abs(ctx.pos.x)<3.387&&ctx.pos.z<.852&&ctx.pos.z> -1.98;
  function order(){
    if(!atCounter()){ctx.toast('진열대 앞으로 다가가 보세요.');return}
    let upper=Math.floor(saved()/laces.length),lace=saved()%laces.length;
    const panel=ctx.modal('나의 수제화','shoeFit'),caption=el('small');
    panel.append(caption);
    const options=[];
    function select(){
      show(upper*laces.length+lace);
      caption.textContent=shoeName(sample).title;
      for(const [button,i,leatherRow] of options)button.setAttribute('aria-pressed',String(i===(leatherRow?upper:lace)))
    }
    for(const list of [leather,laces]){
      const row=el('div','','shoeColors'),body=list===leather;
      row.append(el('strong',body?'가죽':'끈'));panel.append(row);
      for(const [i,[name,c]] of list.entries()){
        const b=btn('',()=>{if(body)upper=i;else lace=i;select()},row);
        const title=name+(body?' 가죽':' 끈');b.setAttribute('aria-label',title);b.title=title;
        b.style.setProperty('--swatch','#'+c.toString(16).padStart(6,'0'));
        options.push([b,i,body])
      }
    }
    const spin=el('input'),spinRow=el('label','','turnShoe');spin.type='range';spin.min=-180;spin.max=180;spin.value=Math.round(turn*180/Math.PI);
    spin.oninput=()=>{turn=Number(spin.value)*Math.PI/180};
    spinRow.append(el('strong','돌려 보기'),spin);panel.append(spinRow);
    btn('완성해서 신기',()=>{
      const id=sample,title=shoeName(id).title;
      diary.shoes=[...new Set([...pairs(diary),id])];ctx.wearShoes(id);
      collect('성수 한 켤레 · '+title);
      const done=ctx.modal('새 구두를 신었어요','shoeFit',title+'  ·  메뉴의 내 신발장에서 다시 신을 수 있어요.');
      btn('구두 사진 찍기',()=>{
        posing=true;ctx.close();ctx.photo(true);$('toggleHero').hidden=true
      },done,'main');
      btn('한 켤레 더 만들기',order,done);
      btn('공방 둘러보기',ctx.close,done)
    },panel,'main');select()
  }
  let framed=false,initialYaw;
  return {scene,atCounter,order,reset:order,label:stall.title,action:'구두 만들기',hint:'가운데 작업대 앞으로 다가가 보세요.',
    blocked(x,z,cam){return !cam&&(Math.abs(x)>6.359||z< -5.513||z>5.311||hits(k.walls,x,z))},
    lens(camera){
      const editing=ctx.state.tab==='shoeFit';
      if(!editing&&!posing){
        if(framed){framed=false;actor.visible=true;camera.updateProjectionMatrix();show(saved())}
        return false
      }
      framed=true;ctx.hero.visible=false;actor.visible=false;
      const bounds=editing?$('modal').getBoundingClientRect():null;
      const right=editing&&matchMedia('(min-aspect-ratio: 6/5)').matches;
      const w=right?bounds.left:innerWidth,h=editing&&!right?bounds.top:innerHeight;
      // Frame the sample in the unobscured part of the canvas, including
      // short landscape phones, without creating a second WebGL renderer.
      const view=Math.max(.984*innerHeight/h,1.476*innerHeight/w);
      camera.fov=2*Math.atan(view/3.66)*180/Math.PI;
      camera.position.set(0,2.243,-.774);camera.lookAt(0,1.56,-2.48);
      camera.updateProjectionMatrix();
      if(editing){
        camera.projectionMatrix.elements[8]=1-w/innerWidth;
        camera.projectionMatrix.elements[9]=h/innerHeight-1;
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
      }
      camera.updateMatrixWorld();return true
    },
    snapshot:()=>posing?'성수 한 켤레 · '+shoeName(sample).title:'성수 한 켤레 · 수제화 공방',
    photoClosed(){posing=false;initialYaw=undefined},
    update(t){
      k.update(t,.457);actor.userData.animate(t,0);
      actor.rotation.y=Math.atan2(ctx.pos.x+.94,ctx.pos.z+3.636);
      if(posing)initialYaw??=ctx.yaw();
      tray.rotation.y=turn+(posing?initialYaw-ctx.yaw():0)
    },
    dispose(){
      clear();actor.visible=true;actor.position.copy(before.position);actor.rotation.y=before.angle;before.parent.add(actor);
      k.dispose();scene.clear()
    }
  }
}
