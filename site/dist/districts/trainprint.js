import {railWork,frameTitle,workFrames} from './railwork.js';

const schemes=[
  ['첫차','#74c5cb','#ffdf94','#c07057','#514761','#187669'],
  ['노을','#9760ad','#ff9972','#ba455b','#563053','#a4324a'],
  ['막차','#172649','#71558c','#483b76','#251e42','#134c61']
];
function draw(cv,frames,index){
  const g=cv.getContext('2d'),[title,sky,horizon,far,city,trim]=schemes[index],cream='#fff0ce',ink='#292640';
  const box=(x,y,w,h,c,r=0)=>{
    g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  };
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  const text=(s,x,y,n,c,w,align='center')=>{
    g.font='bold '+n+'px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
    g.fillStyle=c;g.textAlign=align;g.fillText(s,x,y,w)
  };
  const grad=g.createLinearGradient(0,0,0,370);grad.addColorStop(0,sky);grad.addColorStop(1,horizon);
  box(0,0,1920,1170,grad);disc(1515,154,84,'#ffe7a2');
  if(index===2){
    disc(1488,129,76,'#393966');
    for(let i=0;i<146;i++)disc(7+i*531%1913,9+i*i*19%259,i%6===0?2.8:1.2,cream)
  }else{
    for(let i=0;i<13;i++){
      const x=i*167%1920,y=52+i*67%148;
      box(x,y,125,9,'#ffdbb27d',6);box(x+66,y-7,77,9,'#ffdbb27d',6)
    }
  }
  for(let j=0;j<2;j++)for(let i=-1;i<30;i++){
    const x=i*72-17*j,y=151+53*j+(i*i*39+i*197+715)%93;
    box(x,y,77,380-y,j?city:far);
    for(let a=0;a<4;a++)for(let b=0;b<7;b++)
      if((i*7+a*a+b*11)%5<2)box(x+12+14*a,y+12+16*b,7,7,index===2?'#ffd786':'#ffeaa666')
  }
  for(const [x,y,w,h] of [[446,176,12,104],[424,154,56,23],[431,125,42,29],[441,107,22,18],[450,56,5,66]])
    box(x,y,w,h,city,3);
  for(let i=0;i<3;i++)box(425,158+6*i,53,2,cream);
  for(let i=0;i<6;i++){
    const x=32+i*361;
    box(x,236,148,52,ink,6);box(x+13,227,122,12,ink,5)
  }
  box(0,270,1920,740,ink,42);box(4,282,1912,674,cream,35);
  box(0,346,1920,43,trim);
  box(638,168,644,149,ink,33);box(646,176,628,131,trim,26);
  text(frameTitle,960,239,54,cream,513);text('뚝섬역    ─────    성수역    /    '+title,960,284,26,cream,563);
  for(let i=0;i<3;i++){
    const {photo,img}=frames[i],x=45+617*i,c=x+298;
    box(x,370,596,417,ink,39);box(x+9,379,578,399,'#757080',30);
    box(x+17,387,562,383,ink,23);
    // Fit, never crop the player, the shop name or the map attribution.
    const ratio=Math.min(542/img.naturalWidth,362/img.naturalHeight);
    const w=img.naturalWidth*ratio,h=img.naturalHeight*ratio;
    g.drawImage(img,c-w/2,577-h/2,w,h);
    box(x+17,808,562,108,trim,14);
    text(railWork[i].title,c,857,37,cream,495);
    text(photo.place.split(' · ').slice(-1)[0],c,893,23,'#ffe3ae',502)
  }
  box(0,942,1920,44,trim);
  for(const x of [199,342,1578,1721]){
    disc(x,988,51,ink);disc(x,988,29,'#65576c');disc(x,988,11,'#a48d8d')
  }
  box(0,1026,1920,144,city);box(0,1030,1920,6,cream);
  text('서울 산책',74,1117,37,cream,311,'left');
  text('02    ─    성수동의 세 가게    ─    03',960,1113,28,cream,770);
  text('© OpenStreetMap contributors · ODbL',1850,1112,22,cream,492,'right')
}
export function showRailPrint({modal,el,btn,addPrint,toast,album},photos,panel,grid){
  const rows=workFrames(photos),total=rows.filter(row=>row.length).length;
  if(!total)return;
  const summary=el('div','','railSummary');panel.insertBefore(summary,grid);
  if(total<3){
    const next=railWork.find((_,i)=>!rows[i].length);
    summary.append(el('strong',frameTitle+'  ·  '+total+' / 3'),el('small',next.title+'에서 상인과 찍은 사진을 앨범에 담아 보세요.'));return
  }
  btn('고가길 세 컷 만들기',compose,summary,'main');
  function compose(){
    const body=modal(frameTitle,'trainPrint','세 가게를 창문에 담았어요. 창밖 풍경을 골라 보세요.');
    const cv=el('canvas'),tools=el('div','','railActions'),tabs=el('div','','row'),actions=el('div','','row');
    cv.width=1920;cv.height=1170;cv.setAttribute('aria-label','고가길 전철 사진 미리보기');
    body.append(cv,tools);tools.append(tabs);
    let theme=1,generation=0,writing=false;
    const indices=[0,0,0],rendered=new Set();
    const themeButtons=schemes.map(([label],n)=>btn(label,()=>{theme=n;render()},tabs,'mini'));
    const variants=[],switches=el('div','','row railVariants');
    if(rows.some(row=>row.length>1))tools.append(switches);
    for(const [i,row] of rows.entries())if(row.length>1){
      const button=btn('',()=>{indices[i]=(indices[i]+1)%row.length;render()},switches,'mini');
      variants.push([button,i])
    }
    const status=el('small','사진을 불러오는 중이에요.');tools.append(status,actions);
    const link=el('a','기기에 저장','main');actions.append(link);
    const store=btn('앨범에 담기',async()=>{
      if(writing||store.disabled||!link.hasAttribute('href'))return;
      const key=[theme,...indices].join('/');
      const entry={id:Date.now(),place:frameTitle+' · '+schemes[theme][0],label:'뚝섬역 → 성수역',src:link.href};
      writing=true;store.disabled=true;
      try{
        await addPrint(entry);rendered.add(key);
        if(cv.isConnected)toast('완성한 세 컷을 앨범에 담았어요.')
      }catch{if(cv.isConnected)toast('저장 공간이 부족해요. 기기에 저장해 주세요.')}
      finally{writing=false;if(cv.isConnected)refresh()}
    },actions);
    btn('앨범으로',album,tools,'mini');
    function refresh(){
      const saved=rendered.has([theme,...indices].join('/'));
      store.disabled=writing||saved||!link.hasAttribute('href');
      store.textContent=saved?'앨범에 담았어요':'앨범에 담기'
    }
    async function render(){
      const request=++generation;
      link.removeAttribute('href');link.setAttribute('aria-disabled','true');refresh();
      themeButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===theme)));
      for(const [b,i] of variants){
        const count=(indices[i]+1)+' / '+rows[i].length;
        b.textContent=['전파사','꽃집','녹음실'][i]+'\n↻ '+count;
        b.setAttribute('aria-label',railWork[i].title+' 사진 바꾸기 '+count)
      }
      try{
        const frames=await Promise.all(rows.map(async(row,i)=>{
          const photo=row[indices[i]],img=new Image();img.src=photo.src;await img.decode();return {img,photo}
        }));
        if(request!==generation||!cv.isConnected)return;
        draw(cv,frames,theme);
        link.download='고가길-세-컷-'+schemes[theme][0]+'.jpg';
        link.href=cv.toDataURL('image/jpeg',.95);link.removeAttribute('aria-disabled');
        status.hidden=true;refresh()
      }catch{
        if(request!==generation||!cv.isConnected)return;
        status.hidden=false;status.textContent='사진을 읽지 못했어요. 다른 사진을 고르거나 앨범으로 돌아가세요.'
      }
    }
    render()
  }
}
