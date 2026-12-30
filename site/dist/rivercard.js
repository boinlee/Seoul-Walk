import {el,btn,diary,collect,textInput} from './journey.js';
import {sailIndex,sails} from './districts/jamsilway.js';

export function foldCard(ctx,portrait){
  const panel=ctx.modal('한강에 띄우는 종이배','paperSail','색종이를 고르고 배에 실을 한 줄을 적어요.');
  const preview=el('div','','sailSample'),swatches=el('div','','row');panel.append(preview,swatches);
  let choice=sailIndex(diary.paperBoat);
  const line=textInput(panel,'나에게 남기는 한 줄',diary.boatLine||sails[choice][3],32);
  const controls=sails.map(([name],i)=>btn(name,()=>{
    if(!line.value.trim()||sails.some(s=>s[3]===line.value))line.value=sails[i][3];
    choice=i;render()
  },swatches,'mini'));
  function render(){
    const [,base,edge]=sails[choice];
    preview.style.setProperty('--fold','#'+base.toString(16).padStart(6,'0'));
    preview.style.setProperty('--trim','#'+edge.toString(16).padStart(6,'0'));
    controls.forEach((b,i)=>{
      b.classList.toggle('selected',i===choice);
      b.setAttribute('aria-pressed',String(i===choice))
    })
  }
  render();
  btn('종이배 띄우기',()=>{
    diary.paperBoat=choice;
    diary.boatLine=line.value.trim().replace(/\s+/g,' ')||sails[choice][3];
    collect('잠실대교 종이배 · '+sails[choice][0]+' · '+diary.boatLine);
    ctx.close();portrait()
  },panel,'main')
}
