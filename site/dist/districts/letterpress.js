import {el,btn,collect,albumPrints,addPrint} from '../journey.js';
import {frame} from './reel.js';

const inks=[['석류색','#aa3544','#ffefd5'],['청록색','#146666','#fff4d8'],['남보라색','#463e78','#fff1df']];
const type='"Noto Sans CJK KR", "Apple SD Gothic Neo", sans-serif';

// The colour plate stays separate from the travel photo. Fit the entire
// photograph, including attribution and any portrait framing, on the paper.
function proof(canvas,source,message,index,number){
  const g=canvas.getContext('2d'),[,ink,paper]=inks[index];
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const label=(s,x,y,sz,w,c=ink,align='left')=>{
    g.font='bold '+sz+'px '+type;g.textAlign=align;g.fillStyle=c;g.fillText(s,x,y,w)
  };
  rect(0,0,1440,936,paper);
  for(let i=0;i<10100;i++)rect(i*889.433%1440,i*57.712%936,1.9,1.7,'#91444316');
  for(let i=0;i<69;i++)rect(37+i*20,32,12,6,i%2?ink:'#dc9553');
  label('을 지   활 판 소',54,116,48,402);
  label('SEOUL    /    EULJIRO',1377,111,29,444,ink,'right');
  rect(52,148,1336,4,ink);
  const image=source?.img;
  const vertical=image&&image.naturalWidth/image.naturalHeight<.94;
  const w=vertical?534:921,h=606,x=63,y=188;
  rect(x-5,y-5,w+10,h+10,ink);rect(x,y,w,h,'#372b39');
  if(image){
    const scale=Math.min(w/image.naturalWidth,h/image.naturalHeight),a=image.naturalWidth*scale,b=image.naturalHeight*scale;
    g.drawImage(image,x+(w-a)/2,y+(h-b)/2,a,b)
  }else{
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
    g.translate(x-78,y);g.scale(h/540,h/540);frame(g,index===1?16.46:5.67,true);g.restore()
  }
  const left=x+w+52,width=1371-left;
  label('내가 기억하고 싶은 서울',left,238,31,width);
  for(let i=0;i<3;i++)rect(left,329+i*72,width,2,'#ae715873');
  const text=Array.from(message.trim()||'오늘은 조금 더 걸어 볼래.');
  const perLine=Math.ceil(Math.max(8,text.length/3));
  for(let i=0;i<3;i++)label(text.slice(i*perLine,(i+1)*perLine).join(''),left,315+i*72,37,width,'#543443');
  label('인쇄 번호   '+String(number).padStart(4,'0'),left,546,25,width);
  g.save();g.translate(1245,674);g.rotate(-.19);
  for(const r of [102,91]){
    g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.strokeStyle=ink;g.lineWidth=r===102?8:3;g.stroke()
  }
  label('서울',0,9,59,142,ink,'center');label('산책 기념',0,54,24,130,ink,'center');
  g.restore();
  label(source?.place||'종로 달극장  ·  달을 따라가는 전차',61,853,32,989);
  label('한 장의 산책',1377,852,27,295,ink,'right');
  rect(55,875,1330,3,ink);
  if(image)label('© OpenStreetMap contributors · ODbL',60,911,18,684);
  label(inks[index][0]+' 잉크',1377,911,19,328,ink,'right')
}

export function printDesk(ctx){
  const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=936;
  canvas.setAttribute('aria-label','활판 엽서 미리보기');
  let selection=0,source=null,message='',saving=false;
  const number=1+(Number.isInteger(ctx.diary.pressCount)?ctx.diary.pressCount:0);
  const preview=()=>proof(canvas,source,message,selection,number);
  async function pick(){
    const panel=ctx.modal('사진 고르기','printGallery','앨범의 원본은 그대로 남아요.');
    const choose=btn('달극장 전차 그림 사용',()=>{source=null;compose()},panel,'mini');
    const grid=el('div','','albumGrid');panel.append(grid);
    try{
      const photos=await albumPrints();
      if(!grid.isConnected)return;
      if(!photos.length)panel.append(el('p','아직 사진이 없어요. 달극장 그림으로 첫 엽서를 만들어 보세요.'));
      for(const item of photos){
        const b=el('button'),img=el('img');img.src=item.src;img.alt=item.place;
        b.append(img,el('span',item.place));grid.append(b);
        b.onclick=async()=>{
          try{await img.decode()}catch{ctx.toast('사진을 읽지 못했어요. 다른 사진을 골라 보세요.');return}
          if(!b.isConnected)return;
          source={place:item.place,img};compose()
        }
      }
    }catch{if(choose.isConnected)panel.append(el('p','앨범을 열 수 없어 전차 그림을 준비했어요.'))}
    if(choose.isConnected)btn('편집으로 돌아가기',compose,panel)
  }
  function compose(){
    const panel=ctx.modal('나만의 활판 엽서','press');
    const layout=el('div','','proofGrid'),controls=el('div');panel.append(layout);layout.append(canvas,controls);
    btn(source?'다른 사진 고르기':'앨범 사진 고르기',pick,controls,'mini');
    const input=el('input');input.type='text';input.placeholder='남기고 싶은 한마디';input.value=message;
    input.maxLength=30;input.setAttribute('aria-label','엽서 문구');
    input.oninput=()=>{message=input.value;preview()};controls.append(input);
    const row=el('div','','row');controls.append(row);
    const colors=inks.map(([name,color],i)=>{
      const b=btn(name,()=>{selection=i;change()},row,'mini');
      b.style.borderBottom='4px solid '+color;return b
    });
    function change(){
      colors.forEach((b,i)=>{b.classList.toggle('selected',selection===i);b.setAttribute('aria-pressed',String(i===selection))});preview()
    }
    change();
    btn('한 장 인쇄하기',print,controls,'main')
  }
  function print(){
    const panel=ctx.modal('을지 활판소','printed','잉크가 번지지 않게 한 장씩 찍었어요.');
    const src=canvas.toDataURL('image/jpeg',.957);
    const out=el('div','','impression');out.append(canvas);panel.append(out);
    const row=el('div','','row');panel.append(row);
    const download=el('a','기기에 저장');download.href=src;download.download='Euljiro-'+number+'.jpg';row.append(download);
    const again=btn('다시 편집',compose,row);
    const save=btn('앨범에 담기',async()=>{
      if(saving)return;
      save.disabled=again.disabled=saving=true;
      const item={src,place:'을지 활판소 · '+inks[selection][0]+' 엽서',id:Date.now(),label:message.trim()||'오늘은 조금 더 걸어 볼래.'};
      try{
        await addPrint(item);ctx.diary.pressCount=number;collect('을지 활판소 · 첫 인쇄 기념 도장');
        if(save.isConnected){ctx.close();ctx.toast('여행 앨범에 엽서를 담았어요.')}
      }catch{
        saving=save.disabled=again.disabled=false;
        if(save.isConnected)ctx.toast('앨범을 저장할 수 없어요. 기기에 저장을 이용해 주세요.')
      }
    },panel,'main')
  }
  compose()
}
