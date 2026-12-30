import * as T from 'three';
import {diary,el,btn,save,textInput} from '../journey.js';
import {sealShop,sealText,validSeal,pigments,paintSeal,firstSeal} from './jongseal.js';
import {streetPortrait} from './ginkgoreader.js';

export function displaySeal(k,p){
  const canvas=document.createElement('canvas'),texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const mesh=new T.Mesh(new T.PlaneGeometry(4.26,2.13),new T.MeshBasicMaterial({map:texture}));
  mesh.position.set(...p.point(0,1.894,.335));mesh.rotation.y=sealShop.angle;k.group.add(mesh);
  let shown;
  function refresh(){
    const stamp=diary.seals?.at?.(-1)??firstSeal;
    if(stamp===shown)return;
    paintSeal(canvas,stamp);texture.needsUpdate=true;shown=stamp
  }
  refresh();k.tick(refresh)
}
export function carveSeal(ctx,space,remember){
  const b=ctx.modal(sealShop.name,'folio','한 글자부터 네 글자까지 새겨 보세요. 세로로, 오른쪽부터 읽어요.');
  const panel=el('div','','folioDesk'),canvas=el('canvas'),row=el('div','','folioTones');
  b.append(panel);panel.append(canvas);
  const last=diary.seals?.at?.(-1),mark={...(validSeal(last)?last:firstSeal)};
  const input=textInput(panel,'새길 글자',mark.text,12);input.rows=1;
  panel.append(row);
  const submit=btn('수첩에 찍고 사진 찍기',()=>{
    if(!validSeal(mark))return;
    const old=diary.seals;
    diary.seals=[...(Array.isArray(old)?old:[]).filter(s=>validSeal(s)&&(s.text!==mark.text||s.ink!==mark.ink)),mark];
    if(!save()){diary.seals=old;ctx.toast('수첩에 저장할 공간이 부족해요.');return}
    ctx.close();streetPortrait(ctx,space,remember,sealShop)
  },panel,'main');
  function draw(){
    mark.text=sealText(input.value);
    submit.disabled=!mark.text;
    if(mark.text)paintSeal(canvas,mark);
    else{
      const g=canvas.getContext('2d');g.fillStyle='#fff3d6';g.fillRect(0,0,1200,600);
      g.fillStyle='#754431';g.font='bold 52px sans-serif';g.textAlign='center';g.fillText('글자나 숫자를 넣어 주세요',600,310);
      canvas.setAttribute('aria-label','빈 낙관')
    }
    for(const [i,q] of [...row.children].entries())q.setAttribute('aria-pressed',String(i===mark.ink))
  }
  pigments.forEach(([name,dye],i)=>{
    btn(name,()=>{mark.ink=i;draw()},row,'mini').style.setProperty('--dye',dye)
  });
  input.oninput=e=>{if(!e.isComposing){input.value=sealText(input.value);draw()}};
  input.oncompositionend=()=>{input.value=sealText(input.value);draw()};
  input.onfocus=()=>input.select();draw()
}
