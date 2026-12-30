import {phaseOf,scenes} from './haengfilm.js';
import {framePrint,frameTitle} from './wangsimni.js';
import {addPrint,btn,el,collect,diary} from '../journey.js';

export function chooseFrame(ctx){
  const panel=ctx.modal('행당동의 하루','rollPrint','필름을 재생하거나 직접 넘겨 인화할 장면을 골라 보세요.');
  const canvas=el('canvas'),caption=el('strong'),track=el('input');
  const row=el('div','','row'),actions=el('div','','row');
  const stops=[0,4,6,10],label=i=>'행당 필름 · '+frameTitle(i);
  canvas.id='shot';track.type='range';track.min=0;track.max=10;track.step=1;track.setAttribute('aria-label','필름 넘기기');
  const control=el('div','','filmControl'),play=el('button','▶');
  control.append(play,track);panel.append(canvas,caption,control,row,actions);
  let number,timer,started=false;
  function pause(){
    clearInterval(timer);timer=null;
    play.textContent='▶';play.setAttribute('aria-label','필름 재생')
  }
  function pick(i){pause();started=true;show(i)}
  play.onclick=()=>{
    if(timer){pause();return}
    if(!started||number===10)show(0);
    started=true;play.textContent='Ⅱ';play.setAttribute('aria-label','필름 일시 정지');
    timer=setInterval(()=>{
      if(!canvas.isConnected||canvas.closest('[hidden]')){pause();return}
      if(document.hidden)return;
      show(number+1);if(number===10)pause()
    },900)
  };
  pause();
  function show(i){
    number=i;track.value=i;
    const t=frameTitle(i);
    framePrint(canvas,i);
    caption.textContent=t+' · '+scenes[phaseOf(i)]+' · '+String(i+1).padStart(2,'0')+' / 11';
    canvas.setAttribute('aria-label',caption.textContent);track.setAttribute('aria-valuetext',caption.textContent);
    buttons.forEach((b,j)=>{b.classList.toggle('selected',frameTitle(stops[j])===t);b.setAttribute('aria-pressed',String(frameTitle(stops[j])===t))})
  }
  const buttons=stops.map(n=>btn(frameTitle(n),()=>pick(n),row,'mini'));
  track.onpointerdown=pause;track.oninput=()=>pick(Number(track.value));
  show(Number.isInteger(diary.filmFrame)&&diary.filmFrame>=0&&diary.filmFrame<11?diary.filmFrame:6);
  btn('앨범에 인화하기',async e=>{
    pause();const i=number,b=e.currentTarget;b.disabled=true;
    try{
      await addPrint({id:Date.now(),place:label(i),label:'행당동의 하루 · '+(i+1)+'번째 장면',src:canvas.toDataURL('image/jpeg',.96)});
      diary.filmFrame=i;collect(label(i));
      const complete=stops.every(j=>diary.collection.includes(label(j)));
      if(complete)collect('행당동의 하루 · 네 장면 기념표');
      if(b.isConnected){ctx.close();ctx.toast(complete?'네 장면 기념표를 수첩에 담았어요.':'여행 앨범에 '+frameTitle(i)+' 장면을 담았어요.')}
    }catch{b.disabled=false;ctx.toast('인화하지 못했어요. 저장 공간을 확인해 주세요.')}
  },actions,'main');
  btn('계속 걷기',()=>{pause();ctx.close()},actions,'mini')
}
