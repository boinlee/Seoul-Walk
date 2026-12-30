import {el,btn,collect} from '../journey.js';
import {bakery} from './wausan.js';

const crust='#8d3c1d',sugar='#ffe7a7';
// Local pastry drawing coordinates are 480 x 260, with a notched tail.
export function fish(g,golden=true){
  function paint(d,fill,stroke=crust,w=8){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p)}
    g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)
  }
  g.lineJoin=g.lineCap='round';
  const toast=g.createLinearGradient(0,30,0,242);
  toast.addColorStop(0,golden?'#ff902a':'#f1b75b');toast.addColorStop(.52,golden?'#ffcc53':sugar);toast.addColorStop(1,golden?'#df621c':'#fdba56');
  const shell='M22 140Q7 113 45 92Q69 57 133 48Q178 -3 245 12L226 42Q294 42 351 96Q381 57 457 65Q456 110 418 133Q450 153 461 215Q377 208 352 171Q276 245 226 220Q235 249 270 247Q175 263 154 228Q67 220 39 170Q6 164 22 140Z';
  paint(shell,toast,crust,12);
  paint(shell,null,'#ffdb74',4);
  paint('M133 48Q172 38 226 42M150 72Q216 131 149 199M365 119L423 84M371 132H400M366 147L427 190M126 166Q92 158 98 183M23 140Q52 147 65 132',null);
  for(let j=0;j<3;j++)for(let i=0;i<3;i++)paint('M'+(206+i*42+(j===1?23:0))+' '+(73+j*45)+'q35 14 0 35',null,'#c25c24',8);
  paint('M166 164Q201 118 252 148Q218 199 166 164Z',toast);
  paint('M66 98Q89 71 115 87M124 56Q158 44 196 47',null,sugar,7);
  for(const [x,y,r,c] of [[100,119,18,'#562332'],[95,113,6,'#fff8d8']]){
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()
  }
}
export function bake(ctx,pose){
  const panel=ctx.modal(bakery.title,'baking','노란 구간에 맞춰 뒤집으면 가장자리가 더 바삭해요.');
  const canvas=el('canvas'),controls=el('div'),row=el('div','','row'),hint=el('p','어떤 속을 넣을까요?');
  canvas.width=640;canvas.height=436;
  panel.append(canvas,controls);controls.append(hint,row);
  const g=canvas.getContext('2d');
  let start=0,filling='',phase=0,crisp=false;
  const marker=t=>.5-.47*Math.cos((t-start)*.0024);
  function pan(t){
    if(!canvas.isConnected)return;
    const grad=g.createLinearGradient(0,0,0,436);
    grad.addColorStop(0,'#50465b');grad.addColorStop(1,'#211c2c');g.fillStyle=grad;g.fillRect(0,0,640,436);
    for(let j=0;j<13;j++){
      g.fillStyle='#282332';g.fillRect(17+j*49,22,17,306);
      g.fillStyle='#63516b';g.fillRect(17+j*49,22,2,306)
    }
    g.save();g.translate(39,13);g.scale(1.17,1.17);fish(g,phase===2);
    if(phase===1){
      g.fillStyle=filling==='팥'?'#752c42':'#fff49d';
      for(let j=0;j<10;j++){
        g.beginPath();g.arc(137+j*18,133+Math.sin(j)*9,26,0,7);g.fill()
      }
    }
    g.restore();
    g.fillStyle='#fff5ce';g.textAlign='center';g.font='bold 34px sans-serif';
    if(phase===1){
      g.fillStyle='#79627a';g.fillRect(54,374,532,26);g.fillStyle='#ffcc56';g.fillRect(261,374,118,26);
      g.fillStyle='#fff';g.fillRect(47+532*marker(t),358,14,58);requestAnimationFrame(pan)
    }else g.fillText(phase===0?'갓 구운 한 마리':(crisp?'바삭바삭 ':'폭신폭신 ')+filling+' 붕어빵',320,396)
  }
  pan(0);
  for(const choice of ['팥','슈크림'])btn(choice+' 넣기',()=>{
    filling=choice;phase=1;start=performance.now();row.replaceChildren();
    hint.textContent='하얀 막대가 노란 칸에 들어올 때 뒤집어요.';
    requestAnimationFrame(pan);
    btn('뒤집기',()=>{
      crisp=Math.abs(marker(performance.now())-.5)<=59/532;
      phase=2;pan(0);row.replaceChildren();
      hint.textContent=(crisp?'꼬리가 바삭하게 익었어요!':'속이 촉촉하게 익었어요!')+' 수첩에 한 마리를 담았어요.';
      const item='소미와 구운 '+filling+' 붕어빵';collect(item);
      btn('한 번 더',()=>bake(ctx,pose),row);
      btn('같이 사진 찍기',()=>pose(bakery.title+' · '+item),row,'main')
    },row,'main')
  },row,'mini')
}
