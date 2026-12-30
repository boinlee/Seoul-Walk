// Short original stories. The six illustrated endings are ordinary album
// prints, so they can be reopened and printed again in Euljiro.
import {btn,el,collect,addPrint} from '../journey.js';
import {frame} from './reel.js';
const tales=[
  {name:'종점 없는 전차',place:'새문안로',color:'#923c39',
    text:'박물관 앞에 서 있던 전차에서 종이 울렸다. 빈 좌석에 놓인 승차권 두 장. 한 장에는 어제, 다른 한 장에는 내일이라고 적혀 있었다.',
    ends:[
      ['어제로 갈래요','어제의 자리','어제의 내가 창에 기대 꾸벅꾸벅 졸고 있었다. 나는 그 애가 종점을 지나치지 않도록 딱 한 정거장만 옆에 앉아 있기로 했다.'],
      ['내일로 갈래요','내일의 표','내일의 서울에는 아직 아무도 발자국을 찍지 않았다. 흰 눈 위에 길을 하나 그려 놓고, 뒤따라올 사람에게 남은 표를 건넸다.']
    ]},
  {name:'양말이의 우체통',place:'연남동',color:'#305d58',
    text:'철길 옆 작은 우체통에서 야옹 소리가 났다. 하얀 앞발이 내민 봉투에는 받는 사람 대신 ‘오늘 길을 잃은 이에게’라고 쓰여 있었다.',
    ends:[
      ['편지를 열어 봐요','고양이의 약도','종이에는 골목이 아닌 햇볕 드는 자리만 그려져 있었다. 두 번째 벤치에 앉자 양말이가 내 무릎 위에 동그랗게 몸을 말았다.'],
      ['답장을 써요','한 뼘의 주소','답장에 내 방 창가를 그렸다. 그날부터 매일 오후 네 시, 창턱에는 하얀 발자국 두 개와 동그란 햇살 한 줌이 배달됐다.']
    ]},
  {name:'한강의 두 번째 달',place:'잠실대교',color:'#48457d',
    text:'다리 한가운데서 보니 달이 둘이었다. 하늘의 달은 꼼짝도 하지 않았지만 강물에 뜬 달은 내 걸음에 맞춰 조금씩 따라왔다.',
    ends:[
      ['걸음을 멈춰요','나란히 뜬 밤','내가 멈추자 물결도 조용해졌다. 하늘과 강물이 나란히 숨을 고르는 동안, 나는 가방에서 꺼낸 귤을 반으로 나누었다.'],
      ['다리를 건너요','건너편의 불빛','다리를 건너자 강물의 달이 수백 개로 흩어졌다. 건너편 집들이 하나씩 불을 켜고 있었다. 집에 가도 좋을 시간이었다.']
    ]}
];
function artwork(g,i,choice){
  const night=choice===1;
  if(i===0){frame(g,night?16.5:5.5,true);return}
  const sky=g.createLinearGradient(0,0,0,540);
  const shades=night?['#222040','#57406d','#e47d72']:['#78609b','#e68b86','#ffe5a7'];
  shades.forEach((color,j)=>sky.addColorStop(j*.48,color));
  const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const shape=(c,...v)=>{g.fillStyle=c;g.beginPath();for(let j=0;j<v.length;j+=2)g.lineTo(v[j],v[j+1]);g.closePath();g.fill()};
  const ink='#302839',gold='#ffda89',paper='#fff3c7';
  rect(0,0,960,540,sky);
  for(let j=0;j<84;j++)circle(j*123%960,j*79%279,j%3+1,paper);
  const moon=i===2?648:237;
  circle(moon,157,night?75:91,paper);
  for(let j=0;j<37;j++){
    const x=j*28,h=37+((j+4)*71)%115;
    rect(x,363-h,26,h,j%3?'#564264':'#493857');
    for(let k=1;k<7;k++)if((j+k)%3)rect(x+7,363-h+16*k,10,5,gold)
  }
  if(i===2){
    rect(0,348,960,192,night?'#353653':'#755078');
    for(let j=0;j<166;j++){
      const x=(j*173)%973;
      rect(x,351+(j*71)%188,j%31+13,2,Math.abs(x-moon)<49?paper:j%5?'#c2838c':gold)
    }
    for(let j=0;j<22;j++)rect(moon-37+12*Math.sin(j*1.7),368+j*6,65-j,3,gold);
    rect(0,302,960,24,ink);rect(0,307,960,4,gold);
    for(let x=34;x<960;x+=172){
      rect(x,320,17,97,ink);rect(x-12,396,41,19,ink);rect(x,220,6,81,ink);
      rect(x,221,37,5,ink);circle(x+32,232,9,paper);
      for(let j=0;j<5;j++)rect(x+12,424+13*j,27-j*3,3,gold);
    }
    for(const x of [170,787]){
      rect(x,164,13,149,ink);
      for(let j=-3;j<=3;j++)shape(ink,x,170,x+6,170,x+j*45+3,302,x+j*45,302)
    }
    return
  }
  rect(0,349,960,191,'#a96459');
  for(let j=0;j<15;j++)rect(0,348+j*16,960,3,'#5b3941');
  for(const x of [83,858]){
    rect(x,22,29,363,ink);
    for(let n=0;n<44;n++)circle(x+135*Math.cos(n*.46),n*37%137,37+n%26,[gold,'#e88047','#ac4451'][n%3])
  }
  // Curled tail, white socks and a letter.
  g.strokeStyle=ink;g.lineWidth=34;g.beginPath();g.moveTo(496,420);g.bezierCurveTo(776,490,674,286,777,321);g.stroke();
  circle(489,366,94,ink);circle(484,260,83,ink);
  for(const s of [-1,1]){
    shape(ink,484+s*72,256,484+s*82,132,484+s*16,194);
    circle(484+s*38,256,10,gold);circle(484+s*37,257,6,ink);
    circle(490+s*38,442,25,paper)
  }
  shape('#ffad98',476,273,492,273,484,282);
  rect(254,361,151,98,paper);shape('#ffd898',254,361,405,361,329,418);circle(330,408,15,'#ab403a')
}
function picture(i,end){
  const c=el('canvas');c.width=960;c.height=540;c.setAttribute('aria-label',tales[i].name+' 삽화');
  artwork(c.getContext('2d'),i,end);return c
}
function printCard(i,end){
  const tale=tales[i],[,title,text]=tale.ends[end];
  const c=el('canvas');c.width=1080;c.height=1170;
  const g=c.getContext('2d');g.fillStyle='#fff1d3';g.fillRect(0,0,c.width,c.height);
  g.strokeStyle=tale.color;g.lineWidth=4;g.strokeRect(31,31,1018,1108);
  g.drawImage(picture(i,end),60,119);
  g.fillStyle=tale.color;g.font='bold 32px sans-serif';g.fillText('오 월 서 림    /    '+tale.place,61,88);
  g.textAlign='right';g.fillText('0'+(i+1)+'   ·   '+(end?'B':'A'),1018,88);
  g.textAlign='left';g.font='bold 55px serif';g.fillText(title,65,747);
  g.fillStyle='#492f32';g.font='36px serif';let y=824,line='';
  for(const word of text.split(' ')){
    const next=line?line+' '+word:word;
    if(g.measureText(next).width>929){g.fillText(line,65,y);y+=55;line=word}else line=next
  }
  g.fillText(line,65,y);
  g.font='bold 28px sans-serif';g.fillStyle=tale.color;
  g.fillText('『'+tale.name+'』  중에서',61,1090);
  g.textAlign='right';g.fillText('S E O U L   W A L K',1017,1090);
  c.setAttribute('aria-label',title+' 그림 카드');return c
}

export function library(ctx){
  const {diary}=ctx;
  const stamp=(i,j)=>'오월서림 · '+tales[i].ends[j][1];
  const read=(i,j)=>diary.collection.includes(stamp(i,j));
  function shelf(){
    const count=tales.reduce((n,_,i)=>n+Number(read(i,0))+Number(read(i,1)),0);
    const body=ctx.modal('오월서림','novella','읽은 결말 '+count+' / 6  ·  한 권마다 두 가지 결말이 있어요.');
    const shelf=el('div','','bookList');body.append(shelf);
    tales.forEach((tale,i)=>{
      const b=btn('',()=>page(i),shelf,'bookChoice');
      b.style.setProperty('--book',tale.color);
      b.append(picture(i,diary.lastPage?.[i]),el('strong',tale.name),el('small',tale.place+'  ·  '+(Number(read(i,0))+Number(read(i,1)))+'/2'))
    });
    btn('책 덮기',ctx.close,body)
  }
  function page(i,j){
    const tale=tales[i],ending=tale.ends[j];
    const body=ctx.modal(ending?ending[1]:tale.name,'novella',ending?tale.name+'  ·  마지막 장':tale.place+'  ·  첫 장');
    const layout=el('div','','readingPage'),words=el('div');
    layout.append(picture(i,j),words);body.append(layout);
    words.append(el('p',ending?ending[2]:tale.text));
    if(ending){
      if(!Array.isArray(diary.lastPage))diary.lastPage=[];
      diary.lastPage[i]=j;collect(stamp(i,j));
      if(tales.every((_,i)=>read(i,0)&&read(i,1)))collect('오월서림 · 여섯 이야기 독서 도장');
      btn('그림 카드 만들기',()=>preview(i,j),words,'main');
      btn('다른 결말 읽기',()=>page(i),words,'mini')
    }else tale.ends.forEach(([label],n)=>{
      const b=btn(label+(read(i,n)?'  ✓':''),()=>page(i,n),words,n?'':'main');
      b.setAttribute('aria-label',label)
    });
    btn('책장으로',shelf,words,'mini')
  }
  function preview(i,j){
    const tale=tales[i],place=stamp(i,j),card=printCard(i,j);
    const body=ctx.modal('나의 그림 카드','novella',place);
    const layout=el('div','','readingPage'),words=el('div');
    body.append(layout);layout.append(card,words);
    const src=card.toDataURL('image/jpeg',.957);
    const add=btn('앨범에 담기',async()=>{
      add.disabled=true;
      try{
        await addPrint({id:Date.now(),place,label:tale.ends[j][2],src});
        if(add.isConnected){ctx.close();ctx.toast('여행 앨범에 그림 카드를 담았어요.')}
      }catch{add.disabled=false;if(add.isConnected)ctx.toast('앨범을 열 수 없어요. 기기에 저장해 주세요.')}
    },words,'main');
    const download=el('a','기기에 저장','option');download.href=src;download.download='Seoul-May-'+(i+1)+'-'+(j+1)+'.jpg';
    words.append(download);btn('다시 읽기',()=>page(i,j),words,'mini')
  }
  shelf()
}
