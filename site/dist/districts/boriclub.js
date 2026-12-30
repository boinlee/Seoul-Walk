import {addPrint,diary,btn,el,save} from '../journey.js';
import {storyPicks,storyShops,inkCount,bookTitle,bookStamp} from './pildong.js';
import {page,sceneArt} from './boriprint.js';

export function openStory(ctx,back){
  const picks=storyPicks(diary),n=inkCount(picks),done=n===6;
  const panel=ctx.modal(bookTitle,'folio','서울 산책 그림책  ·  '+n+' / 6');
  const body=el('div','','folioDesk posterDesk boriBook'),canvas=el('canvas'),tools=el('div');
  const info=el('p',done?'첫 배달을 마쳤어요. 가게에 다시 들르면 다른 이야기도 만들 수 있어요.':'빈 칸에 적힌 가게에 들러 한 장면씩 모아 보세요.');
  page(canvas,picks);canvas.setAttribute('aria-label',bookTitle+' 그림책');
  const frame=el('button','','boriFrame');
  frame.setAttribute('aria-label','그림책 크게 보기');frame.append(canvas);
  frame.onclick=()=>{
    const panel=ctx.modal(bookTitle,'album','그림을 위아래로 밀어 여섯 장면을 읽어 보세요.');
    canvas.style.cssText='display:block;width:100%;height:auto;margin-top:10px';
    panel.append(canvas);btn('그림책으로',()=>openStory(ctx,back),panel,'main')
  };
  body.append(frame,tools);panel.append(body);tools.append(info);
  const row=el('div','','row');tools.append(row);
  if(done){
    const src=canvas.toDataURL('image/jpeg',.954);
    const link=el('a','기기에 저장','option');link.href=src;link.download='보리의-첫-배달.jpg';row.append(link);
    const keep=btn('앨범에 담기',async()=>{
      keep.disabled=true;
      try{
        await addPrint({id:Date.now(),src,place:bookTitle,label:'필동 산책  ·  '+storyShops[5].goods.dialog[3+picks[5]][0]});
        keep.textContent='앨범에 담았어요';info.textContent='여행 앨범에서 이 이야기를 다시 볼 수 있어요.'
      }catch{keep.disabled=false;ctx.toast('앨범에 담지 못했어요. 기기에 저장해 주세요.')}
    },row,'main')
  }else for(const [i,b] of storyShops.entries())if(picks[i]===null)tools.append(el('small','0'+(i+1)+'  '+b.title));
  btn('돌아가기',back,tools)
}

export function openChapter(ctx,space,stall,pose){
  const b=stall.chapter,{scene:i,title,goods:{dialog:[,who,intro,a,z]}}=b;
  const picks=storyPicks(diary),before=picks[i];
  let pick=before??0;
  const panel=ctx.modal(title,'folio',who+'  ·  '+bookTitle+'  ·  '+(i+1)+' / 6');
  const body=el('div','','folioDesk posterDesk boriDesk'),canvas=el('canvas'),tools=el('div');
  canvas.width=900;canvas.height=555;canvas.setAttribute('aria-label','보리의 그림 미리보기');
  body.append(canvas,tools);panel.append(body);
  const question=el('p',intro),choices=el('div','','row'),line=el('small','');
  line.setAttribute('aria-live','polite');tools.append(question,choices,line);
  function draw(){
    picks[i]=pick;
    sceneArt(canvas.getContext('2d'),canvas.width,canvas.height,i,picks);
    tabs.forEach((tab,j)=>tab.setAttribute('aria-pressed',String(j===pick)));
    line.textContent=[a,z][pick][1]
  }
  const tabs=[a,z].map(([label],j)=>btn(label,()=>{pick=j;draw()},choices,'mini'));
  draw();
  btn(before===null?'이 장면 담기':'이 장면으로 저장',()=>{
    const prev=diary.bori,items=diary.collection;
    const item=[a,z][pick][0],done=inkCount(picks)===6;
    diary.bori=picks.slice();
    diary.collection=[...new Set([...items,title+' · '+item,...(done?[bookStamp]:[])])];
    if(!save()){
      diary.bori=prev;diary.collection=items;
      ctx.toast('저장 공간이 부족해요. 수첩을 정리해 주세요.');return
    }
    const current=space.chosenStop()?.pin.title;
    const next=storyShops.find(v=>v.title===current&&picks[v.scene]===null)??
      storyShops.slice(i+1).concat(storyShops.slice(0,i)).find(v=>picks[v.scene]===null);
    question.textContent=done?'여섯 컷을 완성했어요!':item+'  ·  '+inkCount(picks)+' / 6장을 모았어요.';
    line.textContent=next&&!done?'다음 가게  ·  '+next.title:'그림책을 여행 앨범에 담아 보세요.';
    const actions=el('div','','row');tools.replaceChildren(question,line,actions);
    btn('같이 사진 찍기',()=>pose(stall,title+' · '+who+' · '+item,pick),actions);
    btn('그림책 펼치기',()=>openStory(ctx,()=>openChapter(ctx,space,stall,pose)),actions,done?'main':'');
    btn('산책 계속하기',ctx.close,tools,done?'':'main')
  },tools,'main')
}
