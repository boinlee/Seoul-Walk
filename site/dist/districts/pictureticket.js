import {exhibits} from './transfer.js';

// Photos stay in IndexedDB. A missing or deleted frame keeps just the stamp.
// Preserve all of a photograph, including the original map credit.
export async function pictureTicket(times,photos){
  const paper='#fff1d2',ink='#152d3a',green='#135555',coral='#c14b36';
  const canvas=document.createElement('canvas');canvas.width=1520;canvas.height=1216;
  const g=canvas.getContext('2d');
  function box(x,y,w,h,color){
    g.fillStyle=color;g.fillRect(x,y,w,h)
  }
  function text(value,x,y,size,color,width,align='left'){
    g.fillStyle=color;g.textAlign=align;g.font='bold '+size+'px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
    g.fillText(value,x,y,width)
  }
  function dot(x,y,r,color,lw=0){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);
    if(lw){g.strokeStyle=color;g.lineWidth=lw;g.stroke()}
    else{g.fillStyle=color;g.fill()}
  }
  function punch(x,y,i,time,color){
    g.save();g.translate(x,y);g.rotate(i%2?-.15:.122);
    dot(0,0,88,paper,4);dot(0,0,78,paper,2);
    text('SEOUL',0,-37,22,paper,117,'center');
    text('0'+(i+1),0,23,66,paper,119,'center');
    text(time,0,56,22,paper,112,'center');
    for(const d of [-1,1])dot(61*d,-3,5,paper);
    g.restore();
    const edge=x+412;
    box(edge-68,y-1,136,3,paper);
    for(let j=0;j<4;j++){
      dot(edge-66+j*44,y,10,j===i?paper:color);dot(edge-66+j*44,y,10,paper,3)
    }
    text(['꽃열차','시계탑','하늘 연못','해파리길'][i],edge,y-36,31,paper,184,'center');
    text('SEOUL  WALK',edge,y+55,19,paper,188,'center')
  }
  const slots=await Promise.all(exhibits.map(async scene=>{
    for(const p of photos){
      if(!p.place?.startsWith(scene.name+' · '))continue;
      try{
        const img=new Image();img.src=p.src;await img.decode();
        return {img,time:p.place.split(' · ').at(-1)}
      }catch{}
    }
    return {time:times[scene.key]}
  }));
  const count=slots.filter(s=>s.img).length;
  box(0,0,1520,1216,paper);box(0,0,1520,165,green);
  text('서울 산책   /   네 정거장 승차권',65,103,66,paper,1076);
  text('SEOUL   02',1455,73,39,'#ffc88d',333,'right');
  text('WANGSIMNI    —    KONKUK UNIV.',1455,116,22,paper,388,'right');
  for(let j=0;j<76;j++)box(6+j*20,155,10,10,paper);
  for(const [i,{img,time}] of slots.entries()){
    const x=63+(i%2)*714,y=205+437*Math.floor(i/2),w=677,h=333;
    const color=[coral,'#9e553e','#156a75','#51538a'][i];
    box(x-3,y-3,w+6,h+6,ink);box(x,y,w,h,color);
    for(let j=0;j<35;j++)box(x+3+j*19.6,y,3,h,'#fff7d420');
    for(let j=0;j<8;j++)for(const edge of [x+14,x+w-14])dot(edge,y+24+41*j,5,paper);
    if(img){
      const scale=Math.min((w-50)/img.width,h/img.height);
      if(img.width*scale<224)punch(x+132,y+h/2,i,time,color);
      g.drawImage(img,x+(w-img.width*scale)/2,y+(h-img.height*scale)/2,img.width*scale,img.height*scale)
    }else{
      const mid=x+w/2;
      dot(mid,y+144,98,paper,4);dot(mid,y+144,83,paper,2);
      text('0'+(i+1),mid,y+169,68,paper,140,'center');
      text(time?'사진 도장  ·  '+time:'다음 산책에서 만나요',mid,y+295,32,paper,521,'center')
    }
    box(x,y+h+18,75,47,color);text('0'+(i+1),x+37,y+h+54,32,paper,54,'center');
    text(exhibits[i].name,x+91,y+h+54,36,ink,436);
    text(time||'—',x+w,y+h+54,36,color,133,'right')
  }
  for(let i=0;i<73;i++)box(28+i*20,1080,10,3,green);
  for(const x of [0,1520])dot(x,1082,26,ink);
  text('신당   →   왕십리     /     성수역   →   건대입구   →   자양로',64,1145,33,green,1080);
  text('© OpenStreetMap contributors · ODbL',65,1186,22,ink,719);
  text(slots.filter(s=>s.time).length+' / 4',1454,1167,66,coral,250,'right');
  return {canvas,count}
}
