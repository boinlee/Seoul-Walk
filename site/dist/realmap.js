import {btn,el,diary} from './journey.js';
import {names,metres,navigation} from './directions.js';
import {source,unpack} from './districts/geography.js';

let network,overview;
const routes=async()=>network??=await source('courses');
async function basemap(){
  if(!overview){
    const data=await source('overview');
    overview=data.lines.map(([type,line])=>[type,unpack(line)])
  }
  return overview
}
const ends=(row,i)=>row[0]===i||row[1]===i;
const other=(row,i)=>row[0]===i?row[1]:row[0];
function draw(canvas,lines,points,selected,route,here,zoom,choose){
  const g=canvas.getContext('2d'),W=canvas.width=960,H=canvas.height=498;
  const center=zoom?(here||points[selected]):[10240,5120],scale=zoom?.229:.0462;
  const xy=([x,z])=>[W/2+(x-center[0])*scale,H/2+(z-center[1])*scale];
  g.fillStyle='#f1e0c3';g.fillRect(0,0,W,H);g.lineCap=g.lineJoin='round';
  function line(path,col,w){
    g.beginPath();for(const p of path)g.lineTo(...xy(p));
    if(w){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}
  }
  for(const pass of [2,1,0])for(const [kind,p] of lines)if(kind===pass)
    line(p,['#fffcf1','#77b5bd','#b6c89b'][pass],pass===0?(zoom?3.1:1.65):0);
  if(route){
    const path=unpack(route[3]);line(path,'#fffbe7',12);line(path,'#bc5138',6)
  }
  const offsets=[[-6,0],[-51,0],[-63,47],[0,20],[56,-5],[72,53],[0,0],[0,0],[0,0],[0,0]],targets=[];
  g.textAlign='center';g.textBaseline='middle';g.font='bold 24px sans-serif';
  points.forEach((p,i)=>{
    const [x,z]=xy(p),[a,b]=zoom?[0,0]:offsets[i],u=x+a,v=z+b;
    const col=i===selected?'#a44132':diary.realVisited.includes(i)?'#216561':'#674443';
    targets.push([u,v]);
    g.strokeStyle=col;g.lineWidth=3;g.beginPath();g.moveTo(x,z);g.lineTo(u,v);g.stroke();
    g.beginPath();g.arc(u,v,i===selected?23:20,0,7);g.fillStyle=col;g.fill();g.lineWidth=3;g.strokeStyle='#fffae8';g.stroke();
    g.fillStyle='#fffbe8';g.fillText(i+1,u,v+1)
  });
  if(here){
    g.beginPath();g.arc(...xy(here),11,0,7);g.fillStyle='#1383b1';g.strokeStyle='white';g.lineWidth=4;g.fill();g.stroke()
  }
  canvas.onclick=e=>{
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)*W/box.width,z=(e.clientY-box.top)*H/box.height;
    const d=targets.map(([a,b])=>Math.hypot(a-x,b-z));
    if(Math.min(...d)<45)choose(d.indexOf(Math.min(...d)))
  }
}
export function realAtlas(ctx){
  let request=0;
  async function start(i,entry=null,button,saved){
    const ticket=++request;
    if(button){button.disabled=true;button.textContent='골목을 불러오는 중…'}
    let space;
    try{
      const [{createSeoul},data]=await Promise.all([import('./districts/seoul.js'),routes()]);
      space=await createSeoul(ctx,data.points,i,saved);
      if(ticket!==request||button&&!button.isConnected){space.dispose();return}
      navigation(ctx,space,data,i,entry,map,saved);
      await ctx.enter('real',space);
      if(ctx.extra()===space)space.activate();else space.dispose()
    }catch(e){
      if(ticket!==request||button&&!button.isConnected)return;
      console.error(e);if(button?.isConnected){button.disabled=false;button.textContent='다시 시도하기'}
      ctx.toast('지도를 열지 못했어요. 연결을 확인하고 다시 시도해 주세요.',4000)
    }
  }
  async function map(){
    const active=ctx.room()==='real'?ctx.extra():null;
    const here=active?[ctx.pos.x,ctx.pos.z]:null;
    const body=ctx.modal('실제 서울 지도','realMap',active?'● 내 위치  ·  '+(active.road||names[active.current])+(active.route?'   →   '+names[active.route.to]+' '+metres(active.remaining):''):'출발지를 고른 뒤 자유롭게 걷거나 코스를 따라가세요.');
    const status=el('p','한강과 골목길을 그리는 중…');body.append(status);
    let data,lines;
    try{[data,lines]=await Promise.all([routes(),basemap()])}
    catch{if(status.isConnected){status.textContent='지도 연결이 끊겼어요.';btn('다시 불러오기',map,body)}return}
    if(!status.isConnected)return;status.remove();
    let selected=active?.current??ctx.locationId(),zoom=false;
    const canvas=el('canvas','','stampmap');canvas.setAttribute('aria-label','서울 도로와 열 곳의 출발지');
    const tools=el('div','','mapTools'),info=el('a','© OpenStreetMap contributors · ODbL','credit');
    info.href='https://www.openstreetmap.org/copyright';info.target='_blank';info.rel='noopener';tools.append(info);
    const focus=btn('확대',()=>{zoom=!zoom;render()},tools,'mini');
    const list=el('div','','starts'),detail=el('div','','courseList');
    body.append(canvas,tools,list,detail);
    function choose(i){selected=i;zoom=false;render()}
    const items=names.map((name,i)=>btn((i+1)+' '+name,()=>choose(i),list,'mini'));
    function render(){
      const i=selected;
      items.forEach((item,j)=>{item.classList.toggle('selected',i===j);item.setAttribute('aria-pressed',String(i===j))});
      const options=data.courses.filter(c=>ends(c,i));
      const preview=active?.route?data.courses.find(c=>c[0]+'-'+c[1]===active.route.id):null;
      draw(canvas,lines,data.points,i,preview,here,zoom,choose);
      focus.textContent=zoom?'전체 보기':active?'내 위치 확대':'출발지 확대';
      detail.replaceChildren();
      btn(names[i]+'  ·  '+data.points[i][3]+'에서 걷기',e=>start(i,null,e.currentTarget),detail,'main');
      detail.append(el('h3',names[i]+' 출발 코스'));
      for(const entry of options){
        const id=entry[0]+'-'+entry[1];
        const button=btn('→  '+names[other(entry,i)]+'  ·  '+metres(entry[2])+(diary.realCourses.includes(id)?'   ✓':''),e=>start(i,entry,e.currentTarget),detail,'course');
        button.onmouseenter=button.onfocus=()=>draw(canvas,lines,data.points,i,entry,here,zoom,choose)
      }
    }
    const saved=diary.realLast;
    if(active){
      const row=el('div','','row');body.insertBefore(row,canvas);
      btn('산책 계속하기',ctx.close,row,'mini');btn('원래 산책으로',ctx.leave,row,'mini')
    }else if(saved&&data.points[saved.from]&&Number.isFinite(saved.x)&&Number.isFinite(saved.z)){
      const route=data.courses.find(c=>c[0]+'-'+c[1]===saved.id);
      btn('마지막 위치에서 이어 걷기'+(route?'  ·  '+names[other(route,saved.from)]+' 방면':''),e=>start(saved.from,route,e.currentTarget,saved),body,'mini')
    }
    body.append(el('p','도로와 건물 윤곽은 실제 지도에서 가져왔어요. 상점과 외관, 일부 높이는 창작했어요. 게임용 산책 코스입니다.','note'));
    render()
  }
  return {map,start}
}
