// The preview and the sign in the world use the same canvas drawing.
// Only the three small choices are persisted, never texture data.
import {el,btn,diary,collect,textInput,save} from '../journey.js';
import {signMakers} from './bangsan.js';

const palettes=[
  ['복숭아','#35182e','#ff658f','#ffe9a9'],
  ['민트','#102841','#45ffe2','#fff4ac'],
  ['라일락','#271941','#c899ff','#ffbcda'],
  ['호박빛','#422125','#ffad55','#fff8a3']
];
const emblems=['달과 별','종이학','조각보'];
const clean=s=>typeof s==='string'?Array.from(s.replace(/\s+/g,' ').trim()).slice(0,12).join(''):'';
export function signDesign(m){
  const data=diary.nightSigns?.[m.key];
  const choose=(i,n)=>Number.isInteger(i)&&i>=0&&i<n?i:m.index;
  return {line:clean(data?.line)||m.line,color:choose(data?.color,4),mark:choose(data?.mark,3)}
}
export function drawSign(canvas,m,{line,color,mark}){
  const g=canvas.getContext('2d'),[,bg,hue,highlight]=palettes[color];
  g.save();g.scale(canvas.width/960,canvas.height/360);
  g.fillStyle=bg;g.fillRect(0,0,960,360);g.lineCap=g.lineJoin='round';
  for(let j=0;j<10;j++){
    g.fillStyle=j%2?'#ffffff08':'#00000010';g.fillRect(0,j*36,960,35)
  }
  function trace(points,col=hue,width=7){
    g.beginPath();for(const pt of points)g.lineTo(...pt);
    g.strokeStyle=col;g.lineWidth=width;g.stroke()
  }
  function star(x,y,r,c){
    const p=[[x,y-r],[x+r*.236,y-r*.22],[x+r*.72,y],[x+r*.236,y+r*.22],[x,y+r],[x-r*.236,y+r*.22],[x-r*.72,y],[x-r*.236,y-r*.22],[x,y-r]];
    trace(p,c,4);g.fillStyle=c;g.fill()
  }
  g.shadowBlur=16;g.shadowColor=hue;
  for(const [inset,lw,c] of [[18,8,hue],[32,2,highlight]]){
    g.beginPath();g.roundRect(inset,inset,960-2*inset,360-2*inset,31);
    g.lineWidth=lw;g.strokeStyle=c;g.stroke()
  }
  if(mark===0){
    g.beginPath();g.moveTo(160,92);g.bezierCurveTo(41,105,57,297,200,254);
    g.bezierCurveTo(241,239,249,214,253,196);g.bezierCurveTo(177,234,112,173,160,92);
    g.strokeStyle=hue;g.lineWidth=11;g.stroke();
    g.strokeStyle='#fff9ee';g.lineWidth=3;g.stroke();
    star(211,138,31,highlight);star(253,91,13,highlight)
  }else if(mark===1){
    trace([[68,116],[149,154],[191,100],[169,171],[267,131],[218,200],[152,235],[119,192],[68,116]]);
    trace([[68,116],[155,194],[169,171],[152,235],[149,154]],highlight,6);
    trace([[267,131],[155,194],[218,200]],highlight,5);
    trace([[117,189],[84,218],[65,204]],highlight,6);
    star(231,100,17,highlight);star(97,254,9,hue)
  }else{
    for(let i=0;i<4;i++){
      g.save();g.translate(169,179);g.rotate(Math.PI*i/2);
      trace([[0,0],[0,-94],[83,-94],[83,0],[0,0]],i%2?hue:highlight,6);
      trace([[0,-94],[83,0],[41,-48],[0,0]],i%2?highlight:hue,5);
      g.restore()
    }
    star(169,179,23,highlight)
  }
  const font='"Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
  const text=(str,x,y,size,c,max)=>{
    g.font='bold '+size+'px '+font;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y,max)
  };
  text('SEOUL    /    0'+(m.index+1)+'     ·     '+m.area,602,86,33,highlight,485);
  g.shadowBlur=21;text(line,599,185,108,hue,588);
  g.shadowBlur=5;text(line,599,185,108,'#fff7e6',588);
  text(m.title,600,280,41,highlight,335);
  for(const s of [-1,1]){
    trace([[600+166*s,280],[600+s*259,280]],hue,4);
    star(600+s*281,280,12,highlight)
  }
  g.restore()
}

export function letterSign(ctx,m,pose){
  const panel=ctx.modal('골목 간판 만들기','nightSign',m.title+'  ·  이 브라우저의 거리에만 걸려요.');
  const preview=el('canvas'),controls=el('div'),choice=signDesign(m);
  preview.width=960;preview.height=360;panel.append(preview,controls);
  const input=textInput(controls,'간판에 넣을 글씨',choice.line,12);
  input.rows=1;
  const colors=el('div','','row'),marks=el('div','','row');
  controls.append(colors,marks);
  const options=[];
  function refresh(){
    choice.line=clean(input.value)||m.line;drawSign(preview,m,choice);
    preview.setAttribute('aria-label',emblems[choice.mark]+' · '+choice.line);
    for(const [b,key,i] of options){
      b.classList.toggle('selected',choice[key]===i);b.setAttribute('aria-pressed',String(choice[key]===i))
    }
  }
  input.oninput=refresh;
  function option(row,key,label,i){
    const b=btn(label,()=>{choice[key]=i;refresh()},row,'mini');
    options.push([b,key,i]);return b
  }
  palettes.forEach(([name,,tone],i)=>option(colors,'color',name,i).style.borderBottom='4px solid '+tone);
  emblems.forEach((name,i)=>option(marks,'mark',name,i));
  refresh();
  btn('간판 걸고 사진 찍기',()=>{
    refresh();
    const old=diary.nightSigns;
    diary.nightSigns={...old,[m.key]:{...choice}};
    if(!save()){diary.nightSigns=old;ctx.toast('저장 공간이 부족해요. 간판을 다시 걸어 주세요.');return}
    collect(m.title+' · '+choice.line);
    if(signMakers.every(s=>diary.nightSigns[s.key]))collect('밤의 간판길 · 세 가게에 불을 켠 날');
    pose(m.title+' · '+choice.line)
  },controls,'main')
}
