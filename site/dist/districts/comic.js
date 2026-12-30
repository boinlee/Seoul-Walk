import {el,btn,textInput,diary,save,collect} from '../journey.js';
import {comic} from './wausan.js';

const ink='#282041',paper='#fff9e6',rose='#ff4866',mint='#63f8df';
const pens=[paper,mint,rose,ink];
const caption='우리, 또 걷자!';
// Save vector strokes only. A damaged sketch must not interrupt street streaming.
function sketch(){
  const panel=diary.comicPanel;
  if(typeof panel?.line!=='string'||!Array.isArray(panel.strokes))return;
  const strokes=panel.strokes.slice(0,32).filter(s=>pens[s?.color]&&Array.isArray(s.points)&&
    s.points.length>0&&s.points.length<=192&&s.points.every(q=>Array.isArray(q)&&Number.isFinite(q[0])&&Number.isFinite(q[1])));
  return {line:panel.line.slice(0,14),strokes}
}
function pen(g){
  g.lineJoin=g.lineCap='round';
  return (d,color,width=8,border=ink)=>{
    const path=new Path2D(d);
    if(color){g.fillStyle=color;g.fill(path)}
    if(width){g.lineWidth=width;g.strokeStyle=border;g.stroke(path)}
  }
}
function star(g,x,y,r){
  g.save();g.translate(x,y);g.scale(r/40,r/40);
  pen(g)('M0 -42 Q4 -4 33 0 Q4 4 0 42 Q-4 4 -33 0 Q-4 -4 0 -42','#ffeb88',4);
  g.restore()
}
function dots(g,color){
  g.fillStyle=color;
  for(let y=0;y<=524;y+=16)for(let x=y%32?0:8;x<642;x+=16){
    g.beginPath();g.arc(x,y,3,0,7);g.fill()
  }
}
function musician(g){
  const path=pen(g);
  g.fillStyle='#40bfbc';g.fillRect(0,0,640,520);dots(g,'#229399');
  for(let i=0;i<22;i++){
    g.save();g.translate(290,295);g.rotate(i*Math.PI/11);
    path('M152 0 L540 -29V29Z','#fff6bc69',0);g.restore()
  }
  path('M179 511Q87 531 69 447C50 365 135 369 126 427Q129 448 185 425',paper,12);
  path('M113 335Q136 255 204 251H366Q444 280 432 560H137L145 375Z',paper,13);
  path('M180 293Q119 285 39 329L81 301L34 280Q98 233 167 256Z',rose);
  path('M125 270Q141 382 302 363L391 276Z',rose,10);
  path('M135 165Q113 114 141 34Q218 56 243 94Q289 85 338 97Q363 51 433 38Q461 97 441 170C516 397 44 377 135 165Z',paper,12);
  path('M157 134L157 68L210 104ZM368 107L419 73L418 143Z','#ffa7a4',0);
  path('M243 94Q285 81 333 97C329 157 293 147 292 112C279 164 245 149 243 94Z','#f7ae4c',0);
  path('M190 194Q214 155 238 193M336 193Q360 155 384 191M274 207H296L285 218Z',ink,10);
  path('M251 226Q270 246 285 217Q304 243 321 223M91 212L161 219M98 255L158 238M406 218L482 202M409 239L471 261',null,8);
  path('M178 227h25M369 227h26',null,20,'#ff9d91');
  g.save();g.translate(283,427);g.rotate(-.41);
  path('M-37 -89C43 -135 86 -84 71 -31L82 40C87 104 42 127 -27 94C-97 141 -185 80 -148 -29Q-130 -112 -37 -89Z','#fb6971',12);
  path('M-30 -72C14 -97 60 -81 48 -23L55 36Q48 85 -22 69C-125 132 -187 -98 -30 -72Z','#ffcd55',6);
  path('M-33 -25H239L248 -47H325V24L242 21H-33Z',ink);
  for(let i=0;i<3;i++)path('M-97 '+(-13+11*i)+'H303',null,3,paper);
  for(let i=0;i<4;i++)path('M'+(255+18*i)+' -47v-16',null,12);
  path('M96 15C96 77 173 62 168 24L168 5Q167 -20 145 -9Q130 -22 123 -12Q95 -26 96 15Z',paper);
  path('M-168 -99C-230 -65 -147 30 -93 2Q-70 -11 -83 -37Q-76 -57 -92 -65Q-97 -94 -121 -85Z',paper);g.restore();
  path('M28 40L96 76L68 90L104 141L16 83L46 76Z','#fff17c');
  for(const [x,y,r] of [[543,211,45],[576,428,62],[521,472,24],[59,168,24]])star(g,x,y,r);
  g.save();g.translate(538,118);g.rotate(-.21);g.textAlign='center';g.font='1000 72px sans-serif';
  g.lineWidth=18;g.strokeStyle=ink;g.strokeText('두근!',0,0);g.fillStyle='#ffed68';g.fillText('두근!',0,0);g.restore()
}
export function paintPanel(canvas,design){
  const g=canvas.getContext('2d'),path=pen(g);
  const sky=g.createLinearGradient(0,0,0,510);
  sky.addColorStop(0,'#443975');sky.addColorStop(.58,'#cf669e');sky.addColorStop(1,'#ffb064');
  g.fillStyle=sky;g.fillRect(0,0,640,520);dots(g,'#fff7bb26');
  for(const [x,y,r] of [[59,229,37],[589,171,27],[517,265,15],[181,289,18],[470,386,15],[485,200,23],[45,104,16]])star(g,x,y,r);
  path('M66 443L88 297H131L151 443ZM80 296V269H139V296ZM96 266V238H121V268Z',ink,0);
  path('M109 269V192',null,5);path('M109 191v-3',null,10,'#ffe896');
  for(let i=0;i<20;i++){
    const h=44+Math.floor(90*Math.sin(i*7)**2),x=i*33;
    g.fillStyle=ink;g.fillRect(x,520-h,34,h);
    g.fillStyle='#ffd483';
    for(let j=0;j<2;j++)for(let y=534-h;y<520;y+=15)if((i+j+Math.floor(y/15))%3)g.fillRect(x+8+j*13,y,7,7)
  }
  path('M200 157L149 205L166 146C4 76 164 20 317 20C649 20 648 206 200 157Z',paper,9);
  g.fillStyle=ink;g.font='900 47px sans-serif';g.textAlign='center';
  g.fillText(design?.line||caption,322,111,403);
  if(!design?.strokes.length)path('M320 403C275 361 166 284 230 229Q278 192 320 258Q366 191 414 230C480 290 357 373 320 403Z',rose,10,paper);
  for(const {color,points} of design?.strokes||[]){
    g.beginPath();g.lineWidth=13;g.strokeStyle=pens[color];g.moveTo(points[0][0]-.01,points[0][1]);
    for(const [x,y] of points)g.lineTo(x,y);
    g.stroke()
  }
}
export function paintWall(canvas){
  const g=canvas.getContext('2d');
  musician(g);g.save();g.translate(660,0);paintPanel(canvas,sketch());g.restore()
}
export function openComic(ctx,space,remember){
  const panel=ctx.modal(comic.name,'comicDraw','그림 위에 손으로 그려 보세요. 이 기기의 거리에 남아요.');
  const preview=el('canvas'),controls=el('div');
  preview.width=640;preview.height=520;preview.setAttribute('aria-label','만화 그리기');panel.append(preview,controls);
  const old=diary.comicPanel,stored=sketch(),strokes=stored?.strokes||[];
  const input=textInput(controls,'말풍선 대사',stored?.line||caption,14);
  input.rows=1;
  const colors=el('div','','row'),actions=el('div','','row');
  controls.append(colors,actions);
  let color=0,active=null;
  const design=()=>({line:input.value.replace(/\s+/g,' ').trim()||caption,strokes});
  const draw=()=>paintPanel(preview,design());
  input.oninput=draw;
  const palette=['크림','민트','딸기','먹색'].map((label,i)=>{
    const b=btn(label,()=>{color=i;palette.forEach((p,j)=>p.setAttribute('aria-pressed',String(i===j)))},colors,'mini');
    b.style.borderBottom='5px solid '+pens[i];return b
  });
  palette[0].click();
  function trace(e){
    if(e.pointerId!==active)return;
    const r=preview.getBoundingClientRect(),stroke=strokes.at(-1);
    const x=Math.max(0,Math.min(640,Math.round((e.clientX-r.left)*640/r.width)));
    const y=Math.max(0,Math.min(520,Math.round((e.clientY-r.top)*520/r.height)));
    const last=stroke.points.at(-1);
    if(last&&Math.hypot(x-last[0],y-last[1])<3)return;
    stroke.points.push([x,y]);
    if(stroke.points.length>192)stroke.points=stroke.points.filter((_,i)=>!(i%2));
    draw()
  }
  preview.onpointerdown=e=>{
    if(active!==null||e.button!==0)return;
    if(strokes.length>=32){ctx.toast('32획을 모두 썼어요. 한 획을 지우고 다시 그려 보세요.');return}
    active=e.pointerId;preview.setPointerCapture(active);strokes.push({color,points:[]});trace(e)
  };
  preview.onpointermove=trace;
  preview.onlostpointercapture=e=>{if(active===e.pointerId)active=null};
  btn('한 획 지우기',()=>{if(active===null){strokes.pop();draw()}},actions,'mini');
  btn('다시 그리기',()=>{if(active===null){strokes.length=0;draw()}},actions,'mini');
  btn('벽에 걸고 사진 찍기',()=>{
    diary.comicPanel=design();
    if(!save()){diary.comicPanel=old;ctx.toast('저장 공간이 부족해요.');return}
    collect(comic.name+' · '+diary.comicPanel.line);
    ctx.close();portrait(ctx,space,remember)
  },controls,'main');
  draw()
}
function portrait(ctx,space,remember){
  const {target:[x,z],angle}=comic;
  const hero=ctx.hero(),rotation=hero.rotation.y,before=[ctx.yaw(),ctx.pitch()];
  const [u,v]=comic.at(0,2.75);
  ctx.photo(true);ctx.setLook(angle,0);
  space.lens=camera=>{
    const r=18,a=ctx.yaw();
    hero.visible=!ctx.state.hide;hero.position.set(u,0,v);hero.rotation.y=angle;
    camera.position.set(x+r*Math.sin(a),Math.max(.7,3.88+ctx.pitch()*r),z+r*Math.cos(a));
    camera.fov=Math.min(104,Math.atan(Math.max(4.7,8.52/camera.aspect)/r)*360/Math.PI);
    camera.lookAt(x,3.35,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    hero.position.copy(ctx.pos);hero.rotation.y=rotation;ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
