import * as T from 'three';
import {diary,save,collect,el,btn} from '../journey.js';
import {foundWords} from './wordmarket.js';
import {haechi,sail,neatWord,wordStamp} from './wordwalk.js';

export function wordCaption(scene,posed){
  const word=neatWord(diary.plazaWord);
  if(!word)return scene.name+' · '+scene.view;
  if(posed){
    if(scene===haechi){diary.bookWord=word;save()}
    if(scene===sail&&diary.bookWord===word)collect(wordStamp)
  }
  return scene.name+' · '+word
}
export function visitWord(ctx,space,scene,remember){
  if(scene===sail)return portrait(ctx,space,scene,remember);
  const panel=ctx.modal('해치 책마당','wordDesk','책에 쓴 낱말이 청계광장 달빛배의 돛에도 나타나요.');
  const input=el('input');input.type='text';input.maxLength=6;
  input.value=neatWord(diary.plazaWord);input.placeholder='한글·영문·숫자 여섯 자까지';
  input.setAttribute('aria-label','책에 남길 낱말');input.autocomplete='off';
  panel.append(input);
  const row=el('div','','row');panel.append(row);
  const options=['설렘','참 좋은 날','반짝반짝'].map(text=>btn(text,()=>{input.value=text;sync()},row,'mini'));
  const extra=foundWords(diary.collection);
  if(extra.length){
    panel.append(el('small','세종 책잔치에서 모은 낱말'));
    const shelf=el('div','','row');panel.append(shelf);
    for(const text of extra)options.push(btn(text,()=>{input.value=text;sync()},shelf,'mini'))
  }
  const hint=el('small','두 곳에서 같은 낱말을 찍으면 산책 수첩에 도장이 남아요.');panel.append(hint);
  const write=btn('책에 쓰고 사진 찍기',()=>{
    const word=neatWord(input.value);
    if(!word){input.focus();return}
    const previous=diary.plazaWord;
    diary.plazaWord=word;
    if(!save()){diary.plazaWord=previous;hint.textContent='저장 공간이 부족해요. 이 브라우저의 저장 공간을 확인해 주세요.';return}
    ctx.close();portrait(ctx,space,scene,remember)
  },panel,'main');
  function sync(){
    const word=neatWord(input.value);
    for(const b of options)b.setAttribute('aria-pressed',String(b.textContent===word));
    write.disabled=!word||input.value.trim()!==word;
    hint.textContent=input.value&&input.value.trim()!==word?'한글·영문·숫자와 띄어쓰기를 쓸 수 있어요.':'두 곳에서 같은 낱말을 찍으면 산책 수첩에 도장이 남아요.'
  }
  input.oninput=sync;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)write.click()};sync()
}
// Only pose the rendered character. The walker and its route anchor stay
// on the original mapped footway, even if the player rotates the camera.
function portrait(ctx,space,scene,remember){
  const {angle,at}=scene,hero=ctx.hero(),rotation=hero.rotation.y,before=[ctx.yaw(),ctx.pitch()];
  const key=new T.PointLight(0xffebce,8.54,7,1.64);
  const [kx,kz]=at(-1.995,5.23);key.position.set(kx,3.23,kz);space.scene.add(key);
  ctx.photo(true);ctx.setLook(angle,0);
  space.lens=camera=>{
    const tall=camera.aspect<.79,yaw=Math.max(-.43,Math.min(.43,ctx.yaw()-angle)),r=12.5;
    const [hx,hz]=at(tall?-1.93:-2.243,3.153),[x,z]=at(r*Math.sin(yaw),r*Math.cos(yaw));
    hero.position.set(hx,0,hz);hero.rotation.y=angle+yaw+.09;hero.visible=!ctx.state.hide;
    hero.userData.portraitPose(1,1);
    camera.position.set(x,Math.max(.61,2.89+r*ctx.pitch()),z);
    const frame=Math.max(4.686,5.379/camera.aspect);
    camera.fov=Math.min(108,Math.atan(frame/r)*360/Math.PI);
    camera.lookAt(scene.target[0],tall?3.001:2.811,scene.target[1]);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    key.removeFromParent();key.dispose();
    hero.position.copy(ctx.pos);hero.rotation.y=rotation;ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
