import {diary,el,btn,save} from '../journey.js';
import {bakery} from './namwalk.js';
import {flavours,ticketIndex,tickets,ticket,punched} from './breadpass.js';
import {streetPortrait} from './ginkgoreader.js';

export function orderBread(ctx,space,remember,walk){
  const b=ctx.modal(bakery.name,'folio','빵을 골라 승차권을 받으세요. 남영역 철길에서 전동차를 찍으면 도장이 찍혀요.');
  const panel=el('div','','folioDesk breadDesk'),canvas=el('canvas'),row=el('div','','folioTones');
  b.append(panel);panel.append(canvas,row);
  let index=ticketIndex(diary.breadOrder)?diary.breadOrder:0;
  function show(i){
    index=i;ticket(canvas,index,punched(diary,index));
    for(const [j,button] of [...row.children].entries())button.setAttribute('aria-pressed',String(i===j))
  }
  flavours.forEach(([name,dye],i)=>btn(name,()=>show(i),row,'mini').style.setProperty('--dye',dye));
  show(index);
  btn('승차권 받고 사진 찍기',()=>{
    const {breadOrder,breadPasses}=diary;
    diary.breadPasses=[...tickets(diary).filter(n=>n!==index),index];diary.breadOrder=index;
    if(!save()){
      Object.assign(diary,{breadOrder,breadPasses});ctx.toast('승차권을 저장할 공간이 부족해요.');return
    }
    ctx.close();streetPortrait(ctx,space,remember,bakery)
  },panel,'main');
  if(walk&&ticketIndex(diary.breadOrder))btn('남영역 철길까지 걷기',walk,panel)
}
