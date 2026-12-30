// The print counter, framed studies in each shop and saved souvenirs all
// share the same hand-drawn motif. No network images or external fonts.
import {btn,el,collect,diary,addPrint,textInput} from '../journey.js';
import {studios} from './songpa.js';

const colors=[
  ['노을','#764977','#ff9f7e','#ffd58b','#81486b','#442f52','#ffa783'],
  ['한밤','#122043','#45447e','#cb7e93','#51446e','#1a2c50','#8de0ff'],
  ['봄날','#6ca6bd','#ffcfba','#ffeeac','#8075a6','#334d70','#f898b8']
];
const labels=['물가의 한 페이지','송파의 세 장면','달이 머무는 호수'];
const lines=['오늘의 바람을 여기에 꽂아 둔다','빛나는 골목에서 너를 만났어','달빛을 따라 걷던 저녁'];
function circle(g,x,y,r,c){
  g.beginPath();g.fillStyle=c;g.arc(x,y,r,0,2*Math.PI);g.fill()
}
function line(g,c,w,...points){
  g.beginPath();g.strokeStyle=c;g.lineWidth=w;
  for(const [x,y] of points)g.lineTo(x,y);
  g.stroke()
}
export function study(g,w,h,theme,motif){
  const [,top,mid,low,shadow,dark,light]=colors[theme];
  g.save();g.scale(w/600,h/540);g.beginPath();g.rect(0,0,600,540);g.clip();
  const sky=g.createLinearGradient(0,0,0,540);
  for(const [stop,c] of [[0,top],[.51,mid],[.687,low],[.69,shadow],[1,dark]])sky.addColorStop(stop,c);
  g.fillStyle=sky;g.fillRect(0,0,600,540);
  for(let i=0;i<67;i++)circle(g,i*137%601,i*77%291,.88+i%3,'#fff9d6aa');
  circle(g,394,142,58,'#fff0ba');circle(g,394,142,73,'#fff4bf38');
  for(let i=0;i<3;i++){
    g.beginPath();g.moveTo(0,371);
    for(let x=0;x<=610;x+=5)g.lineTo(x,282+33*i+41*Math.sin(x/82+i*2.5)+13*Math.sin(x/24));
    g.lineTo(608,372);g.fillStyle=[shadow,mid,shadow][i];g.fill()
  }
  for(let j=0;j<26;j++){
    const x=j*24,h=17+(j*39)%68;
    g.fillStyle=dark;g.fillRect(x,369-h,22,h+4);
    g.fillStyle=light;
    for(let r=1;r<h/9;r++)if((r+j)%3)g.fillRect(x+5,368-h+r*8,9,3)
  }
  for(let j=0;j<214;j++){
    const x=j*119%607,y=376+j*79%164;
    g.fillStyle=Math.abs(x-394)<45?'#ffe5ad99':j%2?'#ffc4a280':'#fff4df55';
    g.fillRect(x,y,3+j*7%21,1.5+j%2)
  }
  if(motif===0){
    for(let i=0;i<=6;i++){
      const x=i*100;line(g,dark,15,[x,350],[x,393]);
      line(g,dark,3,[x,348],[x,303]);circle(g,x,301,6,low);
      g.beginPath();g.arc(x+50,387,49,Math.PI,2*Math.PI);g.strokeStyle=dark;g.lineWidth=10;g.stroke()
    }
    g.fillStyle=dark;g.fillRect(0,326,600,27);g.fillStyle='#ffdda1';g.fillRect(0,332,600,4);
    for(const s of [-1,1]){
      g.beginPath();g.moveTo(284,483);g.lineTo(284+s*97,410);g.lineTo(284+s*58,483);
      g.fillStyle=s>0?'#ff8777':'#ffe1a3';g.fill();
      g.beginPath();g.moveTo(284,366);g.lineTo(284+s*61,461);g.lineTo(284,483);g.fillStyle=s>0?'#fff4c9':low;g.fill()
    }
  }else if(motif===1){
    g.fillStyle=dark;g.beginPath();g.moveTo(186,369);
    g.bezierCurveTo(211,228,208,110,231,56);g.lineTo(244,56);
    g.bezierCurveTo(267,129,262,245,292,369);g.fill();
    for(let j=0;j<3;j++)line(g,light,2,[203+j*33,352],[234+j*5,77]);
    for(let j=0;j<29;j++)line(g,'#ffe6b0',2,[225-j*.687,111+j*8],[249+j*.732,111+j*8])
  }else{
    const x=168,y=244;
    line(g,dark,13,[106,372],[x,y],[237,372]);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8,u=x+105*Math.cos(a),v=y+105*Math.sin(a);
      line(g,dark,2,[x,y],[u,v]);circle(g,u,v,11,j%2?light:low)
    }
    g.beginPath();g.arc(x,y,105,0,2*Math.PI);g.strokeStyle='#ffe3a5';g.lineWidth=4;g.stroke();circle(g,x,y,12,'#ffda91');
    for(let j=0;j<6;j++)line(g,dark,7,[0,70],[127+j*8,61+j*13],[295+j*10,23+j*18]);
    for(let i=0;i<112;i++){
      const x=i*67.37%367,y=22+Math.sin(x/62)*19+(i*43.27%91)-18*Math.cos(i*7.5),r=5+i%12;
      circle(g,x,y,r,['#f17890','#ffc4cc','#ffb9c0','#ffdacd'][i%4]);
      if(i%4===0)circle(g,x+2,y-3,r*.38,'#fff3c6')
    }
  }
  g.restore()
}
function print(out,zone,t,note){
  out.width=1320;out.height=850;
  const g=out.getContext('2d'),[,top,,,dark,,accent]=colors[t];
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const text=(s,x,y,size,c,w)=>{
    g.fillStyle=c;g.font='bold '+size+'px "Noto Serif CJK KR",serif';g.textAlign='center';g.fillText(s,x,y,w)
  };
  rect(0,0,1320,850,'#ffebcb');rect(18,18,1284,814,top);rect(23,23,1274,804,'#fff2d9');
  if(zone===0){
    rect(85,72,390,705,dark);rect(96,83,368,683,'#fff1d5');
    circle(g,278,130,19,dark);circle(g,278,130,12,accent);
    g.save();g.translate(112,186);study(g,336,411,t,0);g.restore();
    text('나루 서점',280,690,43,dark,304);
    g.save();g.translate(528,72);study(g,701,432,t,0);g.restore();
  }else if(zone===1){
    rect(61,82,1198,428,'#2e2430');
    for(let k=0;k<32;k++)for(const y of [97,474])rect(75+k*37,y,21,17,'#ffeac5');
    for(let i=0;i<3;i++){
      g.save();g.translate(86+i*387,132);study(g,371,323,t,i);g.restore()
    }
  }else{
    g.save();g.translate(68,64);study(g,520,468,t,2);g.restore();
    line(g,'#c49e83',2,[635,64],[635,532]);
    text('서울  ·  잠실',819,156,37,top,295);
    text('S E O K C H O N    L A K E',819,206,17,dark,285);
    for(const y of [343,430,517])line(g,'#cead8e',2,[704,y],[1233,y]);
    text('석촌호수에서',968,322,38,dark,450);
    rect(1078,75,147,170,top);
    for(let j=0;j<11;j++)for(const y of [75,245])circle(g,1080+j*14,y,4,'#fff2d9');
    for(let j=0;j<12;j++)for(const x of [1078,1225])circle(g,x,83+j*14,4,'#fff2d9');
    circle(g,1151,141,38,'#ffdaa4');text('잠 실',1151,214,25,'#fff5cb',124);
    g.save();g.translate(1060,206);g.rotate(-.24);
    g.globalAlpha=.73;g.strokeStyle=dark;g.lineWidth=3;
    for(const r of [51,60]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()}
    text('SEOUL',0,7,21,dark,85);
    for(const y of [-22,-8,6])line(g,dark,2,[-107,y],[-83,y+6],[-58,y]);
    g.restore()
  }
  const x=zone===0?877:660,w=zone===0?686:1176;
  text(labels[zone],x,608,53,top,w);text(note,x,697,37,dark,w);
  line(g,accent,3,[x-w*.35,730],[x+w*.35,730]);
  text(studios[zone].title+'    ·    '+colors[t][0]+'    /    SEOUL WALK',x,780,24,dark,w)
}
export function makeSouvenir(ctx,store){
  const {zone,title,action,key}=store,last=diary.songpaPrints?.[key];
  let t=colors[last?.t]?last.t:0;
  const panel=ctx.modal(action,'songpaPrint',title+'  ·  풍경을 고르고 나만의 한 줄을 적어 보세요.');
  const sheet=el('canvas'),controls=el('div'),row=el('div','','row');
  sheet.id='shot';sheet.setAttribute('aria-label',labels[zone]);panel.append(sheet,controls);controls.append(row);
  const note=textInput(controls,'기억하고 싶은 말',last?.note||lines[zone],29);
  const options=colors.map(([name],i)=>btn(name,()=>{t=i;paint()},row,'mini'));
  function paint(){
    options.forEach((b,i)=>{b.classList.toggle('selected',t===i);b.setAttribute('aria-pressed',String(t===i))});
    print(sheet,zone,t,note.value.trim()||lines[zone])
  }
  note.oninput=paint;paint();
  btn('앨범에 인화하기',async e=>{
    const button=e.currentTarget,theme=t,caption=note.value.trim()||lines[zone];
    button.disabled=true;
    const place=title+' · '+colors[theme][0]+' · '+labels[zone];
    try{
      await addPrint({id:Date.now(),place,label:caption,src:sheet.toDataURL('image/jpeg',.96)});
      diary.songpaPrints??={};diary.songpaPrints[key]={t:theme,note:caption};
      collect(place);
      const count=studios.filter(s=>diary.songpaPrints[s.key]).length;
      if(count===3)collect('잠실 종이 산책 · 세 작업실 도장');
      if(panel.contains(button)){
        ctx.close();ctx.toast(count===3?'앨범과 수첩에 세 작업실 도장을 남겼어요.':'여행 앨범에 담았어요.  ·  작업실 '+count+'/3')
      }
    }catch{button.disabled=false;ctx.toast('저장 공간을 확인한 뒤 다시 시도해 주세요.')}
  },controls,'main')
}
