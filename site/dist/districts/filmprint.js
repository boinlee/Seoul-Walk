import {framePrint,frameTitle} from './wangsimni.js';
import {addPrint,btn,el,collect,diary} from '../journey.js';

export function chooseFrame(ctx){
  const panel=ctx.modal('행당동의 하루','rollPrint','필름을 한 칸씩 넘겨 보세요. 마음에 드는 장면을 여행 앨범에 인화해 드려요.');
  const canvas=el('canvas'),caption=el('strong'),track=el('input');
  const row=el('div','','row'),actions=el('div','','row');
  const stops=[0,4,6,10],label=i=>'행당 필름 · '+frameTitle(i);
  canvas.id='shot';track.type='range';track.min=0;track.max=10;track.step=1;track.setAttribute('aria-label','필름 넘기기');
  panel.append(canvas,caption,track,row,actions);
  let number;
  function show(i){
    number=i;track.value=i;
    const t=frameTitle(i);
    framePrint(canvas,i);
    caption.textContent=t+'  ·  '+String(i+1).padStart(2,'0')+' / 11';
    canvas.setAttribute('aria-label',caption.textContent);
    buttons.forEach((b,j)=>{b.classList.toggle('selected',frameTitle(stops[j])===t);b.setAttribute('aria-pressed',String(frameTitle(stops[j])===t))})
  }
  const buttons=stops.map(n=>btn(frameTitle(n),()=>show(n),row,'mini'));
  track.oninput=()=>show(Number(track.value));show(Number.isInteger(diary.filmFrame)&&diary.filmFrame>=0&&diary.filmFrame<11?diary.filmFrame:6);
  btn('앨범에 인화하기',async e=>{
    const i=number,b=e.currentTarget;b.disabled=true;
    try{
      await addPrint({id:Date.now(),place:label(i),label:'행당동의 하루 · '+(i+1)+'번째 장면',src:canvas.toDataURL('image/jpeg',.96)});
      diary.filmFrame=i;collect(label(i));
      const complete=stops.every(j=>diary.collection.includes(label(j)));
      if(complete)collect('행당동의 하루 · 네 장면 기념표');
      if(b.isConnected){ctx.close();ctx.toast(complete?'네 장면 기념표를 수첩에 담았어요.':'여행 앨범에 '+frameTitle(i)+' 장면을 담았어요.')}
    }catch{b.disabled=false;ctx.toast('인화하지 못했어요. 저장 공간을 확인해 주세요.')}
  },actions,'main');
  btn('계속 걷기',ctx.close,actions,'mini')
}
