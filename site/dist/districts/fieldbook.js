import {el,btn,$,diary,collect,save,albumFrame} from '../journey.js';
import {wildlife,behavior} from './wildpath.js';

const actions={
  squirrel:['도토리 보기','꼬리를 흔들며 도토리를 오물오물'],
  duck:['물결 따라가기','두 원앙이 나란히 헤엄쳤다'],
  fawn:['꽃향기 기다리기','코끝에 내려앉은 꽃잎'],
  owl:['눈 맞추기','고개를 갸웃하는 부엉이']
};
export function observe(ctx,space,e,remember){
  const hero=ctx.hero(),pose=hero.rotation.clone(),before=[ctx.yaw(),ctx.pitch()];
  const show={start:null},bar=el('div','','filmBar wildlifeBar');
  const [action,caption]=actions[e.key],watch=el('button',action,'glass'),angle=el('button','함께 찍기','glass');
  let wide=false;
  ctx.photo(true);ctx.setLook(e.angle,0);space.perform(e.key,show);
  $('toggleHero').hidden=true;
  bar.append(watch,angle);$('photo').append(bar);
  watch.onclick=()=>{
    $('toast').hidden=true;
    show.start=ctx.now();watch.textContent='한 번 더';
    collect(e.short+' 관찰 · '+caption)
  };
  angle.onclick=()=>{
    $('toast').hidden=true;
    wide=!wide;$('toggleHero').hidden=!wide;angle.textContent=wide?'가까이':'함께 찍기';ctx.setLook(e.angle,0)
  };
  space.wildCaption=()=>show.start===null?e.view:caption;
  space.lens=camera=>{
    const {x:u,z:v}=behavior(e,ctx.now(),show);
    const a=ctx.yaw(),r=wide?(e.key==='duck'?15.2:13.61):5.58;
    const [x,z]=wide?e.at(0,.81):e.at(u,v),y=wide?(e.key==='owl'?2.35:e.key==='duck'?1.5:1.76):e.focus;
    const half=wide?Math.max(e.key==='duck'?4.41:e.key==='owl'?4.26:3.42,(e.key==='duck'?5.23:3.66)/camera.aspect):
      Math.max(e.key==='fawn'?2.05:1.623,(e.key==='duck'?2.04:1.496)/camera.aspect);
    const [hx,hz]=e.at(e.key==='duck'?-3.7:1.811,e.key==='duck'?5.25:3.437);
    hero.position.set(hx,0,hz);hero.rotation.y=e.angle+(e.key==='duck'?.319:-.335);
    hero.visible=wide&&!ctx.state.hide;
    camera.position.set(x+r*Math.sin(a),Math.max(.483,y+ctx.pitch()*r+(wide?1.481:e.key==='duck'?1.13:.57)),z+r*Math.cos(a));
    camera.fov=Math.min(107,Math.atan(half/r)*360/Math.PI);
    camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    bar.remove();space.perform(e.key,null);space.wildCaption=null;space.lens=null;space.photoClosed=null;
    hero.position.copy(ctx.pos);hero.rotation.copy(pose);ctx.setLook(...before);remember()
  }
}
const flavors=[
  ['매화차','#c05469','첫 모금에는 달콤한 향, 끝에는 자그마한 봄기운이 남아요.'],
  ['유자차','#d88624','노란 껍질 사이로 따뜻한 햇살이 올라와요.'],
  ['오미자차','#a43150','새콤한 한 모금 뒤로 뒤늦게 단맛이 따라와요.']
];
function oval(g,x,y,w,h,c,a=0){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill()
}
function petal(g,x,y,r,c){
  for(let i=0;i<5;i++){
    const a=i*Math.PI*.4;
    oval(g,x+Math.cos(a)*r,y+Math.sin(a)*r,r*.934,r*.71,c,a)
  }
  oval(g,x,y,r*.496,r*.496,'#ffe6a2')
}
export function brewTea(ctx,panel,intro){
  panel.append(el('p',intro));
  for(const [i,[label,tint,words]] of flavors.entries())btn(label,()=>{
    const b=ctx.modal('솔바람 찻집','card steeping','하람  ·  '+label);
    const cv=el('canvas');cv.width=820;cv.height=326;
    b.append(cv);const hint=el('p','물을 붓고 찻잔에 꽃이 피는 걸 기다려 보세요.','hint');b.append(hint);
    const g=cv.getContext('2d');
    function draw(f){
      g.fillStyle='#1b4039';g.fillRect(0,0,820,326);
      for(let j=0;j<22;j++)oval(g,49+j*36,182+84*Math.sin(j*2.5),52,11,'#315e47',j*.395);
      oval(g,405,216,224,73,'#152f2a');oval(g,405,207,206,72,'#efc48a');oval(g,405,198,196,65,'#fcedc6');
      oval(g,405,158,154,97,'#85b4a6');oval(g,405,129,154,73,'#fff6d9');
      oval(g,405,129,141,62,'#ddb78b');oval(g,405,142-f*12,119+18*f,41+18*f,'#fce5bc');
      if(f){
        g.globalAlpha=.29+.71*f;oval(g,405,142-f*12,119+18*f,41+18*f,tint);g.globalAlpha=1;
        for(let j=0;j<3;j++)petal(g,325+73*j+13*Math.sin(4*f+j),138+23*Math.sin(6*f+2*j),f*12+2,'#fff6cc');
        for(let j=0;j<3;j++){
          g.beginPath();g.moveTo(326+j*79,91);
          g.bezierCurveTo(275+j*79+34*f,60,392+j*79,49,338+j*79,7);
          g.strokeStyle='#fff1cb66';g.lineWidth=6;g.stroke()
        }
      }
      for(const d of [-1,1])petal(g,405+d*312,146+d*52,24,tint)
    }
    draw(0);
    const brew=btn('물 붓기',()=>{
      brew.disabled=true;brew.textContent='차를 우리는 중…';
      const start=performance.now();
      const steep=now=>{
        if(!cv.isConnected)return;
        const f=Math.min(1,(now-start)/1760);draw(f);
        if(f<1){requestAnimationFrame(steep);return}
        hint.textContent=words;
        brew.disabled=false;brew.textContent='마시고 도감에 꽃 붙이기';
        brew.onclick=()=>{
          diary.herbalTea=i+1;collect('솔바람 찻집 · '+label);
          ctx.close();ctx.toast('남산 숲 도감에 '+label+' 꽃을 붙였어요.')
        }
      };
      requestAnimationFrame(steep)
    },b,'main')
  },panel)
}

const paper='#fff1ce',pine='#173f35';
function medallion(g,x,y,i,seen){
  const face=seen?['#b96237','#15615a','#d59652','#94553d'][i]:'#9a907a';
  oval(g,x,y,102,102,'#e2c091');oval(g,x,y,96,96,paper);
  for(const d of [-1,1])if(i!==1)oval(g,x+d*45,y-40,i===2?15:21,i===2?41:28,face,d*(i===2?1:.57));
  oval(g,x,y,66,58,face);
  for(const d of [-1,1]){
    if(i===3)oval(g,x+d*28,y-5,28,26,paper);
    oval(g,x+d*28,y-4,i===3?14:8,i===3?15:10,pine);
    oval(g,x+d*28-3,y-8,3,3,paper)
  }
  oval(g,x,y+21,i===1?36:14,i===1?14:9,i===1||i===3?'#fb9b39':'#50282e')
}
function title(g,text,x,y,size,w,color=pine){
  g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
  g.font='bold '+size+'px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';g.fillText(text,x,y,w)
}
async function illustration(e){
  const id=diary.wildFrames?.[e.key];
  if(!id)return null;
  try{
    const photo=await albumFrame(id);
    if(!photo||!photo.place.startsWith(e.name+' · '))return null;
    const img=new Image();img.src=photo.src;await img.decode();return img
  }catch{return null}
}
export async function fieldbook(ctx,back){
  const b=ctx.modal('남산 숲 도감','card natureBook','사진이 없는 자리에는 동물 그림을 넣어요.');
  const marker=b.querySelector('small');
  const photos=await Promise.all(wildlife.map(illustration));
  if(!marker.isConnected)return;
  const cv=el('canvas');cv.width=1120;cv.height=1120;
  const g=cv.getContext('2d'),flavor=flavors[diary.herbalTea-1];
  g.fillStyle=pine;g.fillRect(0,0,1120,1120);
  g.strokeStyle='#dab57b';g.lineWidth=3;g.strokeRect(23,23,1074,1074);
  title(g,'남산 숲 도감',560,92,60,649,paper);
  title(g,'필동에서 팔각정까지  ·  서울 산책',560,161,25,630,'#c0cea0');
  for(const s of [-1,1]){
    for(let j=0;j<6;j++)oval(g,560+s*(318+j*24),125-j*7,32,11,'#7d9c68',s*(j%2?.49:-.89));
    petal(g,560+s*409,91,15,flavor?.[1]||'#d79245')
  }
  for(const [i,e] of wildlife.entries()){
    const x=56+i%2*513,y=204+Math.floor(i/2)*382,img=photos[i];
    const seen=diary.landmarkPhotos.includes(e.name);
    g.fillStyle=paper;g.fillRect(x,y,494,359);
    g.fillStyle=img?'#2e4a3d':'#e5d8b6';g.fillRect(x+12,y+12,470,248);
    if(img){
      const ratio=Math.min(470/img.width,248/img.height);
      const w=img.width*ratio,h=img.height*ratio;
      g.drawImage(img,x+247-w/2,y+136-h/2,w,h)
    }else medallion(g,x+247,y+136,i,seen);
    title(g,e.name,x+247,y+294,30,449);
    title(g,seen?e.view:'아직 만나지 못한 친구',x+247,y+332,21,445,'#885939')
  }
  if(flavor)petal(g,255,1023,19,flavor[1]);
  title(g,flavor?'솔바람 찻집에서 마신 '+flavor[0]:'솔바람 고개에서 차 한 잔 쉬어 가요',560,1022,30,534,paper);
  const link=el('a','도감 저장','main');link.download='서울산책-남산숲도감.jpg';link.href=cv.toDataURL('image/jpeg',.965);
  const row=el('div','','row');b.append(cv,row);row.append(link);btn('돌아가기',back,row)
}
