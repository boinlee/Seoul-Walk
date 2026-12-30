// The film is made entirely from the current 3D cast. Four new renders
// share one scratch buffer, including on a phone in portrait orientation.
import * as T from 'three';
import {makeKit} from './kit.js';
import {cameraBox} from './donuimun.js';
import {face,planter,strand,brass,wood,cream,iron,ink} from './streets.js';
import {hits} from './city.js';
import {btn,el,$,collect,save} from '../journey.js';
const {sin,cos,PI}=Math;
const red=0x8d3141,teal=0x224953;
const paper=[
  ['손채색 필름','#24454b','#ffe4ac','saturate(1.13)'],
  ['은빛 흑백','#262934','#ffefcf','grayscale(1)'],
  ['세피아','#612e29','#ffd6a2','grayscale(1) sepia(.72)']
];
function stage(k){
  const p=face(k,0,0);
  p.box(0,-.105,0,14,.2,21,wood);
  for(let i=-15;i<=15;i++)p.box(i*.439,0,0,.43,.026,20.9,i%2?0xb27951:0xbc8058);
  p.box(0,6.23,0,14,.211,21,0x3b2633);
  p.box(0,3.1,-6.39,14,6.31,.24,teal);
  p.box(0,3.1,9.68,14,6.31,.24,teal);
  for(const s of [-1,1]){
    p.box(6.72*s,3.1,0,.27,6.31,21,teal);
    for(const h of [.18,1.49,5.9])p.box(6.54*s,h,0,.11,.152,21,brass);
    for(let j=0;j<8;j++){
      const x=(2.461+j*.503)*s;
      p.box(x,3.04,-5.98,.458,6.04,.25,j%2?0x682838:red);
      p.cyl(x,3.07,-5.783,.264,6.135,j%2?red:0xba4e4b)
    }
    for(let j=0;j<4;j++){
      p.box(s*6.32,3.15,j*3.03-4.12,.472,6.3,.22,wood);
      p.ball(s*5.964,3.422,j*3.03-4.12,.218,.318,.245,0xffcd85,true);
      p.glow(s*5.79,3.422,j*3.03-4.12,3.777)
    }
  }
  // Painted paper moon and a relief of the old roofs behind the sitters.
  p.box(0,2.659,-5.93,5.28,5.33,.073,0x364664);
  for(let j=0;j<71;j++){
    const x=2.46*sin(j*111.2),y=1.744+Math.abs(sin(j*8.244))*2.65;
    p.ball(x,y,-5.852,.017+(j%3)*.013,.031,.013,0xffe3ac,true)
  }
  p.rod([1.203,2.337,-5.887],[1.203,2.337,-5.763],.371,0xffd79a,true);
  p.glow(1.203,2.337,-5.747,3.732);
  for(let j=-8;j<9;j++){
    const x=j*.31,h=.877+.48*cos(j*2.68);
    p.box(x,h/2,-5.734,.298,h,.133,j%2?0x594153:0x2d3246);
    for(let m=0;m<3;m++)p.box(x,h-.103-.177*m,-5.657,.143,.079,.032,0xffb674,0,0,0,true);
    p.box(x,h,-5.658,.318,.051,.126,ink)
  }
  for(const s of [-1,1]){
    p.cyl(s*2.221,2.256,-5.593,.112,4.49,brass);
    for(let i=0;i<10;i++){
      p.ball(s*2.221,.43+i*.404,-5.461,.081,.081,.079,0xffd98d,true);
      if(!(i%3))p.glow(s*2.221,.43+i*.404,-5.374,1.048)
    }
    planter(p,s*2.071,-4.715,.598,0xdf5065);
    // Softboxes, tripod legs and a rack of mounted proofs.
    for(let i=0;i<3;i++){
      const a=2*PI*i/3;
      p.rod([s*2.907,1.149,-2.793],[s*2.907+.391*cos(a),.066,-2.793+.391*sin(a)],.032,iron)
    }
    p.cyl(s*2.907,1.52,-2.793,.034,1.55,brass);
    p.ball(s*2.907,2.397,-2.793,.589,.589,.293,ink);
    p.ball(s*2.907,2.397,-2.647,.534,.534,.219,0xffeed1,true);
    p.glow(s*2.907,2.398,-2.391,3.014);
    p.wall(s*2.907,-2.793,1.18,.82);
    p.box(4.66*s,1.105,-3.561,1.904,2.21,1.101,wood);p.wall(4.66*s,-3.561,1.92,1.18);
    for(let i=0;i<6;i++){
      const y=.24+.334*i;
      p.box(4.66*s,y,-2.997,1.726,.301,.064,i%2?0x90543d:0xad6947);
      p.box(4.66*s,y,-2.93,.368,.067,.061,brass)
    }
    for(let j=0;j<3;j++){
      const q=4.66*s+(j-1)*.596;
      p.box(q,2.734,-3.247,.538,.771,.059,cream);
      p.box(q,2.764,-3.214,.457,.622,.021,0x513941);
      p.ball(q,2.692,-3.189,.183,.181,.023,0xf0b677);
      p.ball(q,2.895,-3.186,.102,.107,.026,cream)
    }
  }
  strand(k,p.point(-3.795,4.353,-5.136),p.point(3.795,4.353,-5.136),.638,23,[0xffc685,0xffdf9b],.067);
  p.box(0,4.522,-5.333,4.813,.902,.163,brass);
  p.sign('서 대 문   사 진 관',0,4.526,-5.234,4.626,.761,'#19434a','#ffe7ac',true);
  p.box(0,.026,-2.697,4.172,.017,4.096,red);
  for(const s of [-1,1]){
    p.box(1.939*s,.038,-2.697,.043,.009,3.887,brass);
    p.box(0,.038,-2.697+1.926*s,3.889,.009,.041,brass)
  }
  k.pool(0,-3,0,6.94,6.291,0xffb263);
  cameraBox(p,1.863,1.522,-.142,1.387);
  for(let i=0;i<3;i++)p.rod([1.863,1.36,-.142],[1.863+.46*sin(i*2.094),0,-.142+.46*cos(i*2.094)],.043,wood);
  p.wall(1.863,-.142,1.032,1.064)
}
function finishPrint(g,style,x,y,w){
  // A fixed transformation also works on browsers without canvas filters.
  const a=g.getImageData(x,y,w,w),d=a.data;
  let noise=4422;
  for(let j=0;j<d.length;j+=4){
    noise=(Math.imul(noise,1664525)+1013904223)>>>0;
    const light=(d[j]*.299+d[j+1]*.587+d[j+2]*.114),grain=(noise>>>24)*.046-5;
    if(style===0){
      for(let i=0;i<3;i++)d[j+i]=d[j+i]*1.12-light*.12+grain
    }else{
      d[j]=light*(style===1?1:1.16)+grain;
      d[j+1]=light+grain;d[j+2]=light*(style===1?1:.773)+grain
    }
  }
  g.putImageData(a,x,y)
}
function proof(style,render){
  const c=document.createElement('canvas');c.width=1260;c.height=1440;
  const g=c.getContext('2d'),[film,bg,fg]=paper[style];
  g.fillStyle=bg;g.fillRect(0,0,1260,1440);g.fillStyle=fg;
  g.textAlign='center';g.font='bold 49px serif';g.fillText('서 대 문    사 진 관',630,88);
  for(const x of [31,1229])for(let j=0;j<32;j++)g.fillRect(x-8,125+j*37,16,21);
  for(let j=0;j<4;j++){
    const x=66+j%2*573,y=132+Math.floor(j/2)*573;
    g.fillStyle=fg;g.fillRect(x-5,y-5,565,565);
    const frame=render(j);
    const w=Math.min(frame.width,frame.height);
    g.drawImage(frame,(frame.width-w)/2,(frame.height-w)/2,w,w,x,y,555,555);
    finishPrint(g,style,x,y,555)
  }
  g.font='bold 34px sans-serif';g.fillText('돈의문    ✦    '+film,630,1340);
  g.font='25px serif';g.fillText('S E O U L    W A L K      •      D O N U I M U N',630,1392);
  return c.toDataURL('image/jpeg',.965)
}
export function openStore(stall,actor,offer,ctx){
  const {hero,state,diary}=ctx,scene=new T.Scene(),k=makeKit(new T.Group());
  scene.background=new T.Color(ink);
  const key=new T.DirectionalLight(0xffe2bd,1.972);
  key.position.set(3,5,4);
  scene.add(new T.HemisphereLight(0xfff1e2,0xffbead,1.776),key,k.group);
  stage(k);k.finish();
  const outside={scene:actor.parent,pos:actor.position.clone(),angle:actor.rotation.y};
  const home=new T.Vector3(-1.08,0,-2.73);
  scene.add(actor);actor.rotation.y=0;actor.position.copy(home);
  const shadows=[hero,actor].map(()=>{
    const mesh=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({
      color:0x301625,transparent:true,opacity:.36,depthWrite:false
    }));
    mesh.rotation.x=-PI/2;mesh.scale.set(.368,.208,1);k.group.add(mesh);return mesh
  });
  function shade(){
    [hero,actor].forEach((cast,i)=>{
      shadows[i].visible=cast.visible;
      shadows[i].position.set(cast.position.x,.045,cast.position.z)
    })
  }
  let portrait,style=paper[diary.studioFilm]?diary.studioFilm:0,duo=true,clock=0;
  const atCounter=()=>ctx.pos.z<1.61&&Math.abs(ctx.pos.x)<3.24;
  function order(){
    if(!atCounter()){ctx.toast('빨간 카펫 쪽으로 다가가 보세요.');return}
    const b=ctx.modal('네 컷 사진','dialog','서대문 사진관  ·  정원');
    b.append(el('p','필름을 골라 주세요. 셔터를 한 번 누르면 네 가지 포즈를 한 장에 인화해 드려요.'));
    for(const [i,[label]] of paper.entries()){
      const button=btn(label,()=>{
        style=i;diary.studioFilm=i;save();
        portrait={yaw:ctx.yaw(),pitch:ctx.pitch(),rot:hero.rotation.y,t:clock};
        ctx.close();ctx.setLook(0,.027);ctx.photo(true);
        $('game').style.filter=paper[style][3];$('toggleHero').textContent=duo?'혼자 찍기':'같이 찍기'
      },b,style===i?'main':'');
      button.setAttribute('aria-pressed',String(style===i))
    }
  }
  function pose(camera,j,print=false){
    const delta=T.MathUtils.clamp(ctx.yaw(),-.26,.26);
    const h=T.MathUtils.clamp(ctx.pitch(),-.082,.23);
    const scale=duo?2.416:2.226;
    const target=.837+(j===2?.037:0),r=3.85,aspect=Math.min(1,camera.aspect);
    const size=scale*(j===2?.935:j===1?.973:1);
    camera.fov=2*Math.atan(size/(2*aspect*r))*180/PI;
    camera.zoom=Math.min(camera.zoom,print?1.13:1.9);
    camera.updateProjectionMatrix();
    const turn=delta+[0,-.128,.136,0][j];
    camera.position.set(r*sin(turn),target+r*sin(h),-3.376+r*cos(turn));
    camera.lookAt(0,target,-3.376);camera.updateMatrixWorld();
    for(const [cast,s] of [[hero,1],[actor,-1]]){
      cast.visible=cast===hero||duo;
      cast.position.set(duo*s*.456,0,-3.376);
      cast.rotation.y=duo?-s*.206:0;
      cast.userData.portraitPose(j,s)
    }
    shade()
  }
  function photoClosed(){
    if(!portrait)return;
    $('game').style.filter='';actor.position.copy(home);actor.visible=hero.visible=true;
    actor.rotation.y=0;hero.position.copy(ctx.pos);hero.rotation.y=portrait.rot;
    ctx.setLook(portrait.yaw,portrait.pitch);portrait=null
  }
  return {
    scene,label:stall.title,action:'네 컷 사진 찍기',hint:'빨간 카펫에 다가가 필름을 골라 보세요.',atCounter,order,reset:order,
    blocked(x,z,cam){return !cam&&(Math.abs(x)>5.81||z< -4.46||z>5.21||hits(k.walls,x,z)||Math.hypot(x-home.x,z-home.z)<.51)},
    update(t){
      clock=t;k.update(t,.43);
      if(!portrait){
        actor.userData.animate(t,0);shade();
        actor.rotation.y=T.MathUtils.clamp(Math.atan2(ctx.pos.x-home.x,ctx.pos.z-home.z),-1.34,1.34)
      }
    },
    lens(camera){
      if(!portrait)return false;
      pose(camera,Math.floor((clock-portrait.t)/1.62)%4);return true
    },
    toggleCast(){
      if(!portrait)return false;
      duo=!duo;$('toggleHero').textContent=duo?'혼자 찍기':'같이 찍기';return true
    },
    printPhoto(renderer,camera){
      if(!portrait)return;
      const lens=camera.clone(),place=stall.title+' · '+paper[style][0]+' 네 컷';
      const src=proof(style,j=>{pose(lens,j,true);renderer.render(scene,lens);return renderer.domElement});
      collect(place);return {src,place}
    },
    photoClosed,
    dispose(){
      photoClosed();actor.visible=true;actor.position.copy(outside.pos);actor.rotation.y=outside.angle;
      outside.scene.add(actor);k.dispose();scene.clear()
    }
  }
}
