import {btn,el,diary,collect} from './journey.js';
import {charts,closedChart,skyViews,starSeal} from './districts/ilgam.js';

export function starChart(ctx,view,photo){
  const panel=ctx.modal(view.view,'starchart'),points=charts[view.key];
  const board=el('div','','nightBoard'),actions=el('div','','starActions');
  panel.append(board,actions);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');
  svg.setAttribute('aria-hidden','true');
  const line=document.createElementNS(svg.namespaceURI,'polyline');svg.append(line);board.append(svg);
  const progress=el('p','','starProgress');
  progress.setAttribute('aria-live','polite');actions.append(progress);
  const has=v=>diary.collection.includes(starSeal(v));
  let count=has(view)?points.length:0;
  const stars=points.map(([x,y],i)=>{
    const b=el('button',String(i+1),'chartStar');
    b.style.left=x+'%';b.style.top=y+'%';b.setAttribute('aria-label',i+1+'번 별');
    b.onclick=()=>{
      if(i!==count){progress.textContent=(count+1)+'번 별이 먼저예요.';return}
      if(++count===points.length){
        collect(starSeal(view));
        if(skyViews.every(has))collect('일감호 별빛길 · 세 별자리 도장')
      }
      render()
    };
    board.append(b);return b
  });
  const shoot=btn('별빛 사진 찍기',()=>{ctx.close();photo()},actions,'main');
  const reset=btn('다시 잇기',()=>{count=0;render()},actions,'mini');
  function render(){
    const done=count===points.length,path=points.slice(0,count);
    if(done&&closedChart(view.key))path.push(points[0]);
    line.setAttribute('points',path.join(' '));
    stars.forEach((b,i)=>{
      b.disabled=i<count;b.classList.toggle('next',i===count);
      b.textContent=i<count?'✦':String(i+1)
    });
    reset.disabled=!count;shoot.hidden=!done;
    progress.textContent=done?'호수 위에 별자리가 떴어요!  '+skyViews.filter(has).length+' / 3':
      count?(count+1)+'번 별을 이어요  ·  '+count+' / '+points.length:'1번부터 숫자 순서대로 별을 눌러 보세요.'
  }
  render()
}
