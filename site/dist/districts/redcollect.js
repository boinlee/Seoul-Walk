import {diary,el,btn,save} from '../journey.js';
import {fair,marks,mark,countMarks,stampSheet,unvisited,dye,fairPrize} from './redfair.js';

export function openFair(ctx,space,stall,pose){
  const {index,who,line,name,angle}=stall.fair;
  const panel=ctx.modal(name,'folio',who+'  ·  '+line);
  ctx.hero().rotation.y=angle+Math.PI;
  const body=el('div','','folioDesk redDesk'),canvas=el('canvas'),tones=el('div','','folioTones'),buttons=el('div');
  panel.append(body);body.append(canvas,tones,buttons);
  function show(){
    const n=countMarks(diary),a=marks(diary);
    stampSheet(canvas,diary);
    canvas.setAttribute('aria-label','레드로드 그림 도장 '+n+' / 6');
    buttons.replaceChildren();
    [...tones.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(a[index]===j+1)));
    if(!a[index]){
      buttons.append(el('p','잉크를 골라 '+name+' 도장을 찍어 보세요.'));return
    }
    // A city or district itinerary keeps its own order, including reverse
    // walks. During free walks use the nearest counter still missing.
    const missing=unvisited(diary,index);
    const next=space.availableStops().find(s=>missing.some(m=>m.pin.title===s.pin.title));
    const pin=next?.pin||(!space.route&&missing[0]?.pin);
    if(pin){
      btn(fair.find(m=>m.pin.title===pin.title).name+'까지 걷기',()=>{
        if(next){ctx.close();space.followTo(next);return}
        const path=space.planTo(pin);
        if(!path){ctx.toast('노점 앞길에서 다시 시도해 보세요.');return}
        ctx.close();space.walkTo(path,true)
      },buttons,'main')
    }else if(n===6){
      const a=el('a','그림엽서 저장','option main');
      a.href=canvas.toDataURL('image/png');a.download='홍대-레드로드-여섯가게.png';buttons.append(a)
    }else buttons.append(el('small','산책 수첩에 모은 도장을 보관했어요.'));
    btn(who+'와 사진 찍기',()=>pose(stall,'홍대 레드로드 · '+name+' · '+who),buttons)
  }
  for(const [i,label] of ['다홍 도장','청록 도장'].entries()){
    const b=btn(label,()=>{
      const previous=diary.redMarks,prizes=diary.collection;
      mark(diary,index,i+1);
      if(countMarks(diary)===6&&!prizes.includes(fairPrize))diary.collection=[...prizes,fairPrize];
      if(!save()){
        diary.redMarks=previous;diary.collection=prizes;ctx.toast('도장을 저장할 공간이 부족해요.');return
      }
      show()
    },tones,'mini');
    b.style.setProperty('--dye',dye(i+1))
  }
  show()
}
