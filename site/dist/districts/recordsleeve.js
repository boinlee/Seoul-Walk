import {$,el,diary,save} from '../journey.js';
import {booth,pressSleeve,sleeves} from './moonrecord.js';

const css=n=>'#'+n.toString(16).padStart(6,'0');
const side=i=>'ABC'[i];

// Print only the square traced by the viewfinder. No device chrome, no
// extra animation tick, and the photograph never leaves this browser.
function sleeve(image,index){
  const paper=el('canvas');paper.width=1584;paper.height=1080;
  const g=paper.getContext('2d'),[title,color,light,ink]=sleeves[index];
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  const print=(s,x,y,pt,fill,w)=>{
    g.font='bold '+pt+'px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
    g.fillStyle=fill;g.fillText(s,x,y,w)
  };
  const sky=g.createLinearGradient(0,0,1400,980);
  sky.addColorStop(0,css(light));sky.addColorStop(1,css(color));g.fillStyle=sky;g.fillRect(0,0,1584,1080);
  g.save();g.shadowBlur=42;g.shadowOffsetY=21;g.shadowColor='#20092477';
  dot(1068,537,473,'#191328');g.restore();
  for(let j=0;j<45;j++){
    g.strokeStyle=j%6?'#4e374a':'#75596e';g.lineWidth=2;g.beginPath();
    g.arc(1068,537,457-j*6,0,Math.PI*2);g.stroke()
  }
  for(let j=0;j<2;j++){
    g.beginPath();g.lineWidth=254;g.strokeStyle='#f2cbfe23';
    g.arc(1068,537,320,j?-.885:.33,j?-.54:.551);g.stroke()
  }
  dot(1068,537,174,css(color));dot(1068,537,157,ink);dot(1068,537,147,css(light));
  dot(1068,537,13,'#281833');
  print(side(index),1127,564,69,ink,62);
  g.save();g.shadowColor='#1b0d3180';g.shadowBlur=42;g.shadowOffsetX=17;g.shadowOffsetY=18;
  g.fillStyle='#ffefd2';g.fillRect(56,54,972,972);g.restore();
  const d=Math.min(image.width,image.height);
  // Keep the photograph square under the pasted title strip.
  g.drawImage(image,(image.width-d)/2,(image.height-d)/2,d,d,82,80,920,920);
  g.fillStyle=ink;g.fillRect(82,879,920,121);
  print(title,115,964,66,'#fff5df',545);
  print('달토끼 음반사',743,938,31,css(light),252);
  print('SINCHON   /   33 ⅓',743,977,23,'#fff4d6',244);
  print('© OpenStreetMap contributors · ODbL',77,1057,19,ink,720);
  print('SEOUL WALK   •   0'+(index+1),1274,1054,21,ink,251);
  return paper.toDataURL('image/jpeg',.95)
}

export function recordPhoto(ctx,space,remember){
  const hero=ctx.hero(),before=[ctx.yaw(),ctx.pitch()],rotation=hero.rotation.y;
  const {angle,at,key}=booth,choice={index:0};
  const framing=el('div','','recordFinder'),pick=el('button','','glass recordPick');
  const badge=el('b'),label=el('span');
  pick.append(badge,label,el('span','↻'));pick.setAttribute('aria-live','polite');
  const refresh=()=>{
    const [title,tone]=sleeves[choice.index];
    pick.style.setProperty('--vinyl',css(tone));
    badge.textContent=side(choice.index);label.textContent=title;
    pick.setAttribute('aria-label',title+' · 다음 재킷')
  };
  pick.onclick=()=>{choice.index=(choice.index+1)%sleeves.length;refresh()};
  refresh();ctx.photo(true);ctx.setLook(angle,0);space.perform(key,choice);
  $('photo').append(framing,pick);
  space.lens=camera=>{
    const yaw=Math.max(-.29,Math.min(.29,ctx.yaw()-angle));
    const r=10.67,[x,z]=at(r*Math.sin(yaw),r*Math.cos(yaw)),[a,b]=at(0,.997);
    const [u,v]=at(-1.599,2.346);
    hero.position.set(u,0,v);hero.rotation.y=angle+yaw;hero.visible=!ctx.state.hide;
    hero.userData.portraitPose(choice.index,1);
    camera.position.set(x,Math.max(1.33,Math.min(5.35,2.46+ctx.pitch()*r)),z);
    camera.fov=Math.atan(4.604/((r-.997)*Math.min(1,camera.aspect)))*360/Math.PI;
    camera.lookAt(a,2.774,b);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.printPhoto=(renderer,camera)=>{
    renderer.render(space.scene,camera);
    const src=sleeve(renderer.domElement,choice.index);
    if(!pressSleeve(diary,choice.index,save))ctx.toast('수첩을 저장할 공간이 부족해요. 재킷은 기기에 저장할 수 있어요.');
    return {src,place:booth.name+' · '+sleeves[choice.index][0]}
  };
  space.photoClosed=()=>{
    framing.remove();pick.remove();space.perform(key,null);
    hero.position.copy(ctx.pos);hero.rotation.y=rotation;hero.userData.portraitPose(0,0);
    ctx.setLook(...before);space.lens=null;space.printPhoto=null;space.photoClosed=null;remember()
  }
}
