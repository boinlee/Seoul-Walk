import {creekScenes} from './creekpath.js';

const paper='#fff4d9',gold='#fed276',rose='#ff8591',teal='#82e7d5',ink='#232644';
const colors=[gold,rose,teal];
function motif(g,i,x,y,r){
  g.save();g.translate(x,y);g.scale(r,r);
  function dot(u,v,a,b,c,rot=0){
    g.fillStyle=c;g.beginPath();g.ellipse(u,v,a,b,rot,0,Math.PI*2);g.fill()
  }
  dot(0,0,1,1,colors[i]);dot(0,0,.935,.935,ink);
  for(const d of [-1,1]){
    if(!i){
      dot(.224*d,-.366,.144,.436,paper,d*.245);dot(.224*d,-.396,.064,.284,rose,d*.245)
    }else if(i===1){
      dot(.365*d,-.207,.404,.232,rose,-d*.824);dot(.282*d,.274,.248,.279,'#a076dc');
      dot(.473*d,-.276,.133,.132,gold);dot(.456*d,-.271,.082,.082,ink);
      dot(.264*d,.331,.12,.124,teal)
    }else{
      dot(.269*d,-.459,.074,.364,gold,d*.427);
      dot(.572*d,-.127,.215,.131,gold,-.68*d)
    }
  }
  if(i===1){
    dot(0,.031,.082,.423,gold);dot(0,-.333,.134,.136,paper)
  }else{
    dot(0,.17,.63,.513,i?teal:paper);
    if(i)dot(0,.397,.423,.218,paper);
    for(const d of [-1,1]){
      dot(d*.246,.085,.067,.083,ink);
      dot(d*.394,.253,.11,.068,rose);
      if(i)dot(d*.135,.343,.038,.056,ink)
    }
    if(!i)dot(0,.193,.077,.046,'#c55c53')
  }
  g.restore()
}
// Use the newest readable print from each stop. A portrait, the map credit
// and the complete frame must survive a change of paper format.
export async function creekCard(prints){
  const slots=await Promise.all(creekScenes.map(async e=>{
    for(const photo of prints){
      if(!photo.place?.startsWith(e.name+' · '))continue;
      try{
        const img=new Image();img.src=photo.src;await img.decode();
        return {img,label:photo.label}
      }catch{}
    }
    return {}
  }));
  const canvas=document.createElement('canvas');
  const vertical=slots.filter(v=>v.img&&v.img.height>v.img.width).length>=2;
  const w=canvas.width=1500,h=canvas.height=vertical?1410:1630;
  const g=canvas.getContext('2d');
  function text(str,x,y,size,color,width,align='left'){
    g.font='800 '+size+'px "Noto Sans CJK KR",sans-serif';g.fillStyle=color;
    g.textAlign=align;g.fillText(str,x,y,width)
  }
  function rect(x,y,w,h,r,color){
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill()
  }
  function star(x,y,r,c){
    g.save();g.translate(x,y);g.beginPath();g.fillStyle=c;
    for(let n=0;n<8;n++){
      const q=n%2?.25:1,a=n*Math.PI/4;
      g.lineTo(q*r*Math.cos(a),q*r*Math.sin(a))
    }
    g.closePath();g.fill();g.restore()
  }
  const grad=g.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#22233f');grad.addColorStop(.57,'#48385a');grad.addColorStop(1,'#1b4a57');
  rect(0,0,w,h,0,grad);
  g.strokeStyle=gold;g.lineWidth=3;g.beginPath();g.roundRect(23,23,w-46,h-46,44);g.stroke();
  for(let i=0;i<19;i++)star(654+i*42,66+102*Math.sin(i*2.26)**2,i%3?6:13,colors[i%3]);
  text('청계천 세 컷',79,148,97,paper,580);
  text('SEOUL WALK   /   CHEONGGYECHEON',82,209,29,gold,655);
  for(let j=0;j<5;j++){
    const x=1029+j*91,y=119+47*Math.sin(j*1.119);
    rect(x-2,24,4,y-24,1,gold);rect(x-9,y+19,18,55,8,rose);
    rect(x-23,y-54,46,109,9,gold);rect(x-34,y-43,68,86,29,colors[j%3]);
    for(let k=-1;k<=1;k++)rect(x-29,y+21*k,58,3,1,paper)
  }
  const labels=['달토끼','나비','청룡'];
  slots.forEach(({img,label},i)=>{
    const x=vertical?69+i*464:68,y=vertical?261:258+i*417;
    const boxW=vertical?436:1364,boxH=vertical?1004:390;
    const pw=vertical?410:804,ph=vertical?769:364;
    rect(x,y,boxW,boxH,24,paper);rect(x+13,y+13,pw,ph,14,ink);
    if(img){
      const m=Math.min(pw/img.width,ph/img.height);
      g.drawImage(img,x+13+(pw-img.width*m)*.5,y+13+(ph-img.height*m)*.5,img.width*m,img.height*m)
    }else{
      const cx=x+13+pw/2,cy=y+13+ph/2;
      for(let j=0;j<12;j++)star(cx+Math.cos(j*Math.PI/6)*pw*.339,cy+Math.sin(j*Math.PI/6)*ph*.35,j%3?11:19,colors[i]);
      motif(g,i,cx,cy,114)
    }
    const left=x+(vertical?99:944),cy=y+(vertical?889:179);
    motif(g,i,left,cy,vertical?61:88);
    const tx=left+(vertical?82:115);
    text('0'+(i+1)+'    '+labels[i],tx,cy-6,vertical?34:46,ink,boxW-(tx-x)-18);
    text(label||'서울 등불 산책',tx,cy+46,vertical?22:26,'#83595e',boxW-(tx-x)-23);
    if(!vertical)text(creekScenes[i].view,x+861,y+322,31,'#855158',450)
  });
  text('청계광장에서 소원등까지  ·  물 위의 세 친구',w/2,h-65,37,paper,1220,'center');
  return {canvas,count:slots.filter(q=>q.img).length}
}
