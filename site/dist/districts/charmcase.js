import {btn,el,diary} from '../journey.js';
import {charmShops,charmCase,wornCharm,friends} from './companionwalk.js';
import {charmIcon} from './plush.js';

function tile(renderer,parent,style,click){
  const b=btn(style.name,click,parent,'plushTile');
  b.prepend(charmIcon(renderer,style));return b
}
export function openCounter(ctx,space,stall,pose){
  const shop=stall.companion,[title,who,intro]=shop.goods.dialog;
  const panel=ctx.modal(title,'companions',who+'  ·  신촌 인형 산책');
  panel.append(el('p',intro));
  const options=el('div','','toyShelf');panel.append(options);
  const target=diary.style==='hanbok'?'한복':'가방';
  for(const [index,style] of shop.styles.entries()){
    const card=tile(ctx.renderer,options,style,()=>{
      if(!ctx.wearCharm(style.name,true))return;
      const receipt=ctx.modal(style.name,'companions',title+'  ·  '+who);
      const status=el('div','','toyReceipt');
      status.append(charmIcon(ctx.renderer,style),el('p',style.line));receipt.append(status);
      const seen=friends(diary),missed=charmShops.filter(v=>!seen.includes(v));
      const next=missed.find(v=>v.title===space.chosenStop()?.pin.title)||missed[0];
      receipt.append(el('small',target+'에 달았어요. 메뉴의 내 인형 상자에서 바꿀 수 있어요.'));
      receipt.append(el('p','다섯 단짝  ·  '+seen.length+' / 5  ·  '+(next?'다음 가게  '+next.title:'산책 수첩에 도장을 찍었어요!')));
      const actions=el('div','','row');receipt.append(actions);
      btn('같이 사진 찍기',()=>pose(stall,title+' · '+who+' · '+style.name,index),actions);
      btn('산책 계속하기',ctx.close,actions,'main')
    });
    card.setAttribute('aria-pressed',String(wornCharm(diary)===style))
  }
  panel.append(el('small','마음에 드는 인형을 누르면 '+target+'에 달려요.'))
}
export function openCase({renderer,modal,close,toast,portrait},wear){
  const owned=charmCase(diary),pinned=wornCharm(diary);
  const body=modal('내 인형 상자','companions','가게 '+friends(diary).length+' / 5  ·  인형 '+owned.length+' / 10');
  if(pinned&&portrait){
    const buttons=el('div','','row');body.append(buttons);
    btn('인형 안고 찍기',()=>portrait(pinned,false),buttons,'main');
    btn('뒷모습 찍기',()=>portrait(pinned,true),buttons)
  }
  const shelf=el('div','','toyShelf');body.append(shelf);
  for(const style of owned){
    const button=tile(renderer,shelf,style,()=>{
      if(!wear(style.name))return;
      close();toast(style.name+'와 함께 산책해요.')
    });
    button.setAttribute('aria-pressed',String(style===pinned));
    button.append(el('small',style===pinned?'함께 걷는 중':style.title))
  }
  if(pinned)btn('인형 보관하기',()=>{
    if(!wear(null))return;
    close();toast('인형을 상자에 보관했어요.')
  },body)
}
