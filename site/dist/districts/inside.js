// Interiors borrow a vendor from the street, never their mesh resources.
// The original world, street route, GPS-like game position and collection
// stay independent of the four local workshops.
import * as T from 'three';
import {makeKit} from './kit.js';
import {buildRoom} from './rooms.js';
import {hits} from './city.js';
import {face,iron,ink,wood,cream,brass,planter,strand} from './streets.js';
import {lantern} from './streetlife.js';
import {bouquet,pot,riceBox,prints} from './eastmarket.js';
import {diary,collect,btn,el} from '../journey.js';

const themes={
  snack:[0x9b392a,0xdb5834,'떡볶이 담기','떡볶이  ·  어묵  ·  쫄면','주문하는 곳'],
  paper:[0x264559,0x4e87aa,'판화 찍기','작은 그림과 종이의 시간','잉크 고르기'],
  flower:[0x154e41,0x679568,'꽃다발 묶기','계절을 묶어 드립니다','꽃 고르기'],
  picnic:[0x523841,0xba7653,'도시락 싸기','김밥과 찐만두  ·  포장','도시락 주문']
};
const pale=0xf1bd84,walnut=0x603731,leaf=0x488553,rose=0xfa887f;
const css=c=>'#'+c.toString(16).padStart(6,'0');
function pendant(p,u,v,y,color){
  p.cyl(u,(4.567+y)/2,v,.022,4.567-y,iron);
  p.cyl(u,y,v,.376,.324,color,.128);p.cyl(u,y-.155,v,.386,.048,brass);
  p.ball(u,y-.193,v,.154,.144,.154,0xffdf95,true);p.glow(u,y-.224,v,2.02,0xffb05b)
}
function table(p,u,v,w,d,h,c){
  p.box(u,h-.065,v,w,.13,d,pale);
  p.box(u,h-.19,v,w-.043,.149,d-.042,c);
  for(const s of [-1,1])for(const r of [-1,1])p.box(u+s*(w/2-.096),h/2,v+r*(d/2-.095),.139,h,.139,c);
  p.wall(u,v,w,d,h)
}
function inside(k,d){
  const p=face(k,0,0),{type,title}=d,[trim,accent,,sub,verb]=themes[type];
  const garden=type==='flower',paper=type==='paper',snack=type==='snack';
  // Backlit fascia, oak counter, fluted kick-board and brass menu.
  p.box(0,2.16,-5.7,11.53,4.217,.223,trim);
  p.box(0,3.123,-5.512,5.29,1.741,.185,walnut);
  p.sign(title,0,3.386,-5.411,5.078,.933,css(trim),'#ffdd99',true);
  p.sign(sub,0,2.608,-5.406,5.079,.538,'#ffe6b5',css(trim));
  p.box(0,.514,-2.445,7.59,1.017,1.205,trim);p.wall(0,-2.445,7.587,1.267,1.047);
  p.box(0,1.041,-2.445,7.742,.118,1.36,pale);
  for(let j=-22;j<=22;j++)p.box(.163*j,.502,-1.818,.096,.935,.069,accent);
  p.box(0,.115,-1.763,7.59,.086,.114,brass);
  p.sign(verb,0,.604,-1.736,2.643,.557,css(trim),'#ffdfad',true);
  p.box(0,.63,-5.055,11.4,1.25,1.019,wood);p.wall(0,-5.055,11.4,1.019,1.27);
  p.box(0,1.294,-5.055,11.42,.111,1.05,pale);
  for(let i=-5;i<=5;i++){
    p.box(i,.636,-4.506,.96,1.17,.065,walnut);p.ball(i,.986,-4.444,.059,.059,.059,brass)
  }
  // Raised service strip and a loose display area at the front of the till.
  p.box(0,.26,-3.818,7.361,.52,1.441,wood);p.wall(0,-3.818,7.361,1.441,1.7);
  p.box(0,1.115,-2.108,1.464,.027,.528,trim);
  for(const s of [-1,1]){
    const a=s*4.114;
    pendant(p,s*2.594,-2.46,3.134,accent);
    for(let j=0;j<3;j++){
      const y=1.412+j*.883;
      p.box(a,y,-5.011,2.963,.117,.991,pale);
      p.box(a,y-.089,-4.583,2.83,.04,.064,0xffcf79,0,0,0,true);
      for(let t=-1;t<=1;t++){
        const u=a+t*.879,i=j*3+t+1;
        if(garden)bouquet(p,u,y+.061,-4.928,[cream,0xff7296,0xffaf46][i%3]);
        else if(paper)prints(p,u,y+.405,-4.797,i);
        else{
          const h=.371+(i%3)*.085;
          p.cyl(u,y+.061+h/2,-4.924,.262,h,i%2?0xad5438:0x895032,.191);
          p.cyl(u,y+.082+h,-4.924,.25,.094,ink);
          p.box(u,y+.245,-4.681,.205,.243,.026,cream)
        }
      }
    }
    planter(p,s*4.848,-2.67,.716,garden?0xff9aaa:0xf16d51);p.wall(s*4.848,-2.67,1.23,1.25,1.4);
    for(let j=0;j<2;j++){
      const z=.278+j*3.237;
      pendant(p,s*4.276,z,3.08,trim);
      table(p,s*4.439,z,2.376,1.317,.821,trim);
      if(garden){
        for(let n=-1;n<=1;n++)bouquet(p,s*4.412+n*.716,.833,z,[rose,0xffcc47,0xff95c3][n+1],true)
      }else if(paper){
        for(let i=0;i<5;i++){
          p.box(s*4.934,.881+i*.087,z,.72,.079,.82,[0x395b72,0xab4949,0x619278][i%3],.097*i);
          p.box(s*4.11,.836+i*.023,z+.019*i,.67,.022,.844,cream,-.169*i)
        }
        p.cyl(s*3.714,1.017,z-.264,.154,.381,wood);
        for(let i=0;i<7;i++)p.rod([s*3.714,1.1,z-.264],[s*3.714+.16*Math.sin(i),1.492+.12*Math.cos(i),z-.265+.16*Math.cos(i)],.023,i%2?brass:ink)
      }else{
        for(const t of [-1,1]){
          const u=s*4.437+t*.412;
          p.cyl(u,.924,z,.241,.154,cream,.29);p.cyl(u,1.009,z,.262,.017,0xd1713c);
          for(let r=0;r<2;r++)p.box(u+.321,.854,z+.04*r,.027,.033,.498,wood);
          const v=z+(j?-1.051:1.051);
          p.cyl(u,.334,v,.085,.664,iron);p.cyl(u,.607,v,.338,.125,accent);
          p.cyl(u,.057,v,.281,.099,iron);p.wall(u,v,.57,.57,.68)
        }
      }
    }
  }
  if(garden){
    for(let i=0;i<15;i++){
      const x=(i-7)*.68,y=3.58+.382*Math.sin(i*3.51),v=-1.316-.594*Math.sin(i*4.85);
      if(Math.abs(x)<1.77)continue;
      p.cyl(x,(4.57+y)/2,v,.016,4.57-y,wood);p.cyl(x,y,v,.201,.227,0xbe6648,.246);
      for(let j=0;j<9;j++){
        p.ball(x+.207*Math.cos(j*2.4),y+.122-.078*j,v+.19*Math.sin(j*2.4),.115,.194,.126,j%2?leaf:0x7ea246)
      }
    }
    for(let i=0;i<6;i++)bouquet(p,(i<3?-3.096:1.656)+.696*(i%3),1.102,-2.385,[rose,0xffc644,0xe785bf][i%3],true)
  }else if(paper){
    for(let s of [-1,1]){
      // Hand-operated relief press.
      const u=s*2.523;
      p.box(u,1.177,-2.4,1.588,.131,.962,iron);
      for(const d of [-1,1])p.cyl(u+d*.639,1.669,-2.521,.056,.95,brass);
      p.box(u,2.103,-2.513,1.447,.147,.331,iron);p.cyl(u,1.976,-2.53,.082,.723,iron);
      p.box(u,1.598,-2.41,1.228,.097,.729,wood);p.box(u,1.29,-2.41,.906,.038,.69,cream);
      p.rod([u-.484,2.337,-2.525],[u+.484,2.337,-2.525],.042,wood)
    }
    for(let i=-3;i<=3;i++){
      const x=i*1.31,h=3.513+.119*Math.abs(i);
      p.rod([x,4.595,-.862],[x,h,-.862],.014,iron);
      prints(p,x,h,-.862,i+3);p.box(x,h+.319,-.794,.115,.163,.057,wood)
    }
  }else{
    strand(k,[-5.45,4.323,-1.79],[5.45,4.323,-1.79],.634,22,[0xff9355,cream,0xffdd92]);
    for(const s of [-1,1]){
      lantern(p,s*1.63,3.104,-2.069,snack?0xff6a43:0xffcc7c);
      p.rod([s*1.63,3.55,-2.069],[s*1.63,4.651,-2.069],.023,iron)
    }
    pot(p,-2.895,1.113,-2.461,snack?0:2);
    pot(p,-1.927,1.113,-2.461,2);
    for(let j=0;j<2;j++){
      p.box(2.452,1.161+j*.383,-2.504,2.304,.081,1.042,wood);
      for(let t=0;t<2;t++)riceBox(p,1.953+.983*t,1.212+j*.383,-2.267,snack&&t===0?0:j?3:1)
    }
    for(let i=-3;i<=3;i++){
      const u=i*.686;
      p.cyl(u,1.556,-4.916,.175,.427,i%2?cream:accent,.126);
      p.cyl(u,1.816,-4.916,.067,.111,iron)
    }
  }
  for(let i=-4;i<=4;i++){
    const x=i*.918;
    p.box(x,.022,-.391,.912,.037,1.768,trim);
    p.box(x,.044,.358,.87,.009,.062,brass)
  }
}

function work(p,type,i){
  if(type==='snack'){
    pot(p,0,1.135,-2.11,0);
    if(i)for(let j=-2;j<=2;j++)p.box(j*.092,1.41,-2.121,.06,.031,.402,0xffe795,.196)
  }else if(type==='picnic')riceBox(p,0,1.133,-2.103,i?3:1);
  else if(type==='flower')bouquet(p,0,1.131,-2.119,i?0xffcc37:rose,true);
  else{
    p.box(0,1.172,-2.135,.971,.074,.391,wood);
    prints(p,0,1.55,-2.102,i)
  }
}
export function openStore(stall,actor,offer,ctx){
  const d=stall.store,{title,type,key}=d;
  const {merchant,choices}=offer;
  const scene=new T.Scene(),k=makeKit(new T.Group());
  const sun=new T.DirectionalLight(0xffdbac,1.813);sun.position.set(3,6,5);
  scene.background=new T.Color(0x54383b);
  scene.add(sun,new T.HemisphereLight(0xfff0dc,0xefad90,1.14),k.group);
  inside(k,d);buildRoom(k,'workshop');k.finish();
  const before={scene:actor.parent,position:actor.position.clone(),angle:actor.rotation.y};
  scene.add(actor);actor.position.set(-.918,.52,-3.31);actor.rotation.y=0;
  const tray=makeKit(new T.Group());
  table(face(tray,0,0),0,-.169,1.057,.618,.703,themes[type][0]);
  tray.finish();tray.group.visible=false;scene.add(tray.group);
  let display,selected,posing;
  function show(i){
    display?.dispose();display=makeKit(new T.Group());scene.add(display.group);
    work(face(display,0,0),type,i);display.finish();selected=choices[i][0]
  }
  const remembered=choices.findIndex(([name])=>name===diary.eastVisits?.[key]?.item);
  if(remembered>=0)show(remembered);
  const atCounter=()=>Math.abs(ctx.pos.x)<3.92&&ctx.pos.z<.933&&ctx.pos.z> -1.876;
  const action=themes[type][2];
  const snapshot=()=>title+' · '+merchant+(selected?' · '+selected:'');
  function order(){
    if(!atCounter()){ctx.toast('계산대로 조금 더 다가가 보세요.');return}
    const panel=ctx.modal(merchant,'dialog',title);
    panel.append(el('p',themes[type][3]));
    const row=el('div','','reply');panel.append(row);
    choices.forEach(([item,line],i)=>btn(item,()=>{
      show(i);diary.eastVisits??={};diary.eastVisits[key]={item,title};collect(item);
      const n=Object.keys(diary.eastVisits).length;
      if(n===4)collect('동쪽 네 가게 완주 엽서');
      const receipt=ctx.modal(item,'dialog',title);
      receipt.append(el('p',line),el('small','동쪽 네 가게 산책  ·  '+n+'/4'+(n===4?'  ·  완주 엽서를 수첩에 담았어요.':'')));
      btn('계산대에서 같이 찍기',()=>{
        posing={yaw:ctx.yaw(),pitch:ctx.pitch(),rotation:ctx.hero.rotation.y};
        actor.position.set(-.594,0,-.852);
        display.group.scale.setScalar(.8);
        display.group.position.set(0,-.202,1.517);tray.group.visible=true;
        ctx.close();ctx.setLook(0,.058);ctx.photo(true)
      },receipt,'main');
      btn('가게 더 둘러보기',ctx.close,receipt)
    },row,itemSelected(i)?'main':''))
  }
  function itemSelected(i){return selected?selected===choices[i][0]:i===0}
  return {scene,label:title,atCounter,action,order,reset:order,snapshot,
    blocked(x,z,cam){return !cam&&(Math.abs(x)>5.52||z< -5.51||z>5.21||hits(k.walls,x,z))},
    update(t,camera,night){
      k.update(t,night);actor.userData.animate(t,0);
      actor.rotation.y=posing ? .18 : Math.max(-1.24,Math.min(1.24,Math.atan2(ctx.pos.x+.821,ctx.pos.z+3.453)))
    },
    lens(camera){
      if(!posing)return false;
      const portrait=camera.aspect<.79,r=portrait?Math.max(4.37,2.023/camera.aspect):4.51;
      camera.fov=portrait?58:43;camera.updateProjectionMatrix();
      const a=T.MathUtils.clamp(ctx.yaw(),-.45,.45),h=T.MathUtils.clamp(ctx.pitch(),-.07,.36);
      camera.position.set(Math.sin(a)*r,1.064+r*Math.sin(h),-.846+r*Math.cos(a));
      camera.lookAt(0,1.064,-.846);camera.updateMatrixWorld();
      ctx.hero.position.set(.594,0,-.852);ctx.hero.rotation.y=-.221;
      ctx.hero.visible=!ctx.state.hide;return true
    },
    photoClosed(){
      if(!posing)return;
      actor.position.set(-.918,.52,-3.31);display.group.scale.setScalar(1);display.group.position.set(0,0,0);tray.group.visible=false;
      ctx.hero.position.copy(ctx.pos);ctx.hero.rotation.y=posing.rotation;
      ctx.setLook(posing.yaw,posing.pitch);posing=null
    },
    dispose(){
      actor.position.copy(before.position);actor.rotation.y=before.angle;before.scene.add(actor);
      display?.dispose();tray.dispose();k.dispose();scene.clear()
    }
  }
}
