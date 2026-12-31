import {booth as recordShop,sleeves,recordStamp} from './districts/moonrecord.js';
import {ringFair,friends as ringFriends,won,ringCount} from './districts/ringfair.js';
import {showLampPrint} from './districts/lanternprint.js';
import {skyLamps,lampTitle} from './districts/lanternpath.js';
import {showRailPrint} from './districts/trainprint.js';
import {papers,postmark,validPaper,ownedPapers} from './districts/cloudstamps.js';
import {glassParts,assembled,glassTitle} from './districts/glasswalk.js';
import {storyPicks,inkCount,bookTitle} from './districts/pildong.js';
import {passes as tramPasses,currentPass,filePass,prints as tramPrints,ticketArt} from './districts/tramprint.js';
import {threadCount,threadWalk} from './districts/threadwalk.js';
import {printThread} from './districts/threadart.js';
import {inks,fishPrint,fishCard} from './districts/fishprint.js';
import {posterNames,poster,cinemaName} from './districts/marquee.js';
import {countMarks,stampSheet,fairTitle} from './districts/redfair.js';
import {tickets,flavours,ticket,punched} from './districts/breadpass.js';
import {sealShop,pigments,paintSeal,validSeal} from './districts/jongseal.js';
import {poems,poemCard} from './districts/ginkgo.js';
import {locals,openNeighbors} from './districts/neighborbook.js';
import {wildlife} from './districts/wildpath.js';
import {creekScenes} from './districts/creekpath.js';
import {exhibits} from './districts/transfer.js';
import {landmarks} from './districts/views.js';
import {crossings} from './districts/crossings.js';
import {places,spots} from './districts/city.js';
import {clockText,seasons,weathers} from './climate.js';
export const $=id=>document.getElementById(id);
export function el(tag,t='',name=''){const x=document.createElement(tag);x.textContent=t;x.className=name;return x}
export function btn(label,fn,parent=$('content'),cls=''){
  const b=el('button',label,'option '+cls);parent.append(b);b.onclick=fn;return b
}
export function textInput(parent,label,value='',max=100){
  const input=el('textarea');input.placeholder=label;input.value=value;input.maxLength=max;input.setAttribute('aria-label',label);parent.append(input);return input
}
export function read(key,fallback){
  try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
export const diary=Object.assign({realVisited:[],riverPhotos:[],landmarkPhotos:[],realPhotos:[],realCourses:[],visited:[],found:[],friends:{},collection:[],letters:[],decor:{wall:0,rug:0,plant:0},style:'daily',climate:{season:2,weather:0,minutes:1062,mode:'walk'}},read('wander.v2',{}));
export function save(){
  try{localStorage.setItem('wander.v2',JSON.stringify(diary));return true}catch{return false}
}
export function collect(s){if(!diary.collection.includes(s))diary.collection.push(s);save()}
const store='photos';
let open;
function database(){
  if(!open)open=new Promise((resolve,reject)=>{
    const r=indexedDB.open('seoul-wander-album',1);
    r.onupgradeneeded=()=>r.result.createObjectStore(store,{keyPath:'id'});
    r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
  });return open
}
async function query(method,value){
  const db=await database();
  return new Promise((res,rej)=>{
    const tx=db.transaction(store,method.startsWith('get')?'readonly':'readwrite');
    const r=tx.objectStore(store)[method](value);
    tx.oncomplete=()=>res(r.result);tx.onabort=()=>rej(tx.error);
  })
}
export const albumKeys=async()=>(await query('getAllKeys')).reverse();
export const albumFrame=id=>query('get',id);
export async function albumPrints(){return (await query('getAll')).reverse()}
export const addPrint=item=>query('add',item);
function image(src,alt){
  const img=el('img');img.src=src;img.alt=alt;return img
}
function download(src,name,parent){
  const link=el('a','기기에 저장','main');link.href=src;link.download=name;parent.append(link);return link
}
const fishLabel='하늘 연못의 금붕어';
export function fishStudio({modal,toast},walk,back){
  const stored=fishPrint(diary),draft={ink:stored?.ink??0,name:stored?.name??''};
  const panel=modal('금붕어 그림방','folio',back?'하늘 연못에서 헤엄치는 나의 금붕어예요.':'우진  ·  물감과 이름을 골라 봐요. 연못에서 작은 왕관을 찾으면 돼요.');
  const body=el('div','','folioDesk posterDesk fishDesk'),canvas=el('canvas'),choices=el('div'),row=el('div','','row');
  body.append(canvas,choices);panel.append(body);canvas.setAttribute('aria-label','왕관을 쓴 금붕어 엽서');
  if(back){
    fishCard(canvas,stored);
    choices.append(row);download(canvas.toDataURL('image/png'),'하늘-연못-금붕어.png',row);btn('수첩으로',back,row);return
  }
  const colors=el('div','','fishColors'),name=el('input');name.type='text';name.maxLength=10;
  name.placeholder='금붕어 이름 (선택)';name.setAttribute('aria-label','금붕어 이름');name.value=draft.name;
  choices.append(colors,name,row);
  const tabs=inks.map(([title,c],i)=>{
    const b=btn(title,()=>{draft.ink=i;draw()},colors,'mini');
    b.style.borderBottom='4px solid #'+c.toString(16).padStart(6,'0');return b
  });
  function draw(){
    draft.name=name.value.trim();
    fishCard(canvas,draft);
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===draft.ink)));
    row.replaceChildren();
    if(fishPrint(diary)?.ink===draft.ink&&diary.pondFish.name===draft.name){
      btn('연못까지 걸어가기',()=>walk(exhibits.find(q=>q.key==='skypond')),row,'main');
      download(canvas.toDataURL('image/png'),'하늘-연못-금붕어.png',row);return
    }
    btn(fishPrint(diary)?'내 금붕어 바꾸기':'연못에 띄우기',()=>{
      const before=diary.pondFish,items=diary.collection;
      diary.pondFish={...draft};
      if(!items.includes(fishLabel))diary.collection=[...items,fishLabel];
      if(!save()){diary.pondFish=before;diary.collection=items;toast('수첩을 저장할 공간이 부족해요.');return}
      draw()
    },row,'main')
  }
  name.oninput=draw;draw()
}
const printName=i=>cinemaName+' · '+posterNames[i];
const hasPrint=i=>diary.collection.includes(printName(i));
export function openCinema({modal,toast},back){
  const options=posterNames.map((_,i)=>i).filter(i=>!back||hasPrint(i));
  if(!options.length)return;
  const panel=modal(cinemaName,'folio',back?'매표소에서 고른 포스터를 다시 꺼내 봐요.':'은결  ·  오늘은 서울의 아침과 밤을 그린 세 편이에요. 어떤 포스터를 가져갈래요?');
  const body=el('div','','folioDesk posterDesk'),canvas=el('canvas'),choices=el('div'),row=el('div','','row');
  body.append(canvas,choices);panel.append(body);
  canvas.width=1000;canvas.height=1120;
  const tabs=options.map(i=>btn(posterNames[i],()=>show(i),choices,'mini'));
  choices.append(row);
  function show(i){
    poster(canvas.getContext('2d'),canvas.width,canvas.height,i);
    canvas.setAttribute('aria-label',printName(i));
    tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===options[j])));
    row.replaceChildren();
    if(hasPrint(i))download(canvas.toDataURL('image/png'),posterNames[i]+'.png',row);
    else btn('수첩에 담기',()=>{
      if(!hasPrint(i)){
        const previous=diary.collection;
        diary.collection=[...previous,printName(i)];
        if(!save()){diary.collection=previous;toast('수첩을 저장할 공간이 부족해요.');return}
      }
      show(i)
    },row,'main');
    if(back)btn('수첩으로',back,row)
  }
  show(options.find(i=>!hasPrint(i))??options[0])
}

export async function openCreekCard({modal},back){
  const panel=modal('청계천 세 컷','card creekPrint','여행 앨범에서 사진을 고르고 있어요.');
  const status=panel.querySelector('small');
  try{
    const [{creekCard},photos]=await Promise.all([import('./districts/creekcard.js'),albumPrints().catch(()=>[])]);
    if(!status.isConnected)return;
    const {canvas,count}=await creekCard(photos);
    if(!status.isConnected)return;
    status.textContent='내 사진 '+count+'장'+(count<3?'  ·  앨범에 없는 사진은 그림으로 채웠어요.':'  ·  세 친구를 모두 만났어요!');
    panel.append(canvas);
    const row=el('div','','row');panel.append(row);
    download(canvas.toDataURL('image/jpeg',.963),'서울산책-청계천세컷.jpg',row);
    btn('돌아가기',back,row);
    if(count===3)collect('청계천 등불 사진관 · 내가 찍은 세 컷')
  }catch{
    if(!status.isConnected)return;
    status.textContent='사진을 읽지 못했어요. 다시 열어 주세요.';
    btn('돌아가기',back,panel)
  }
}
// Preserve explicit line breaks when possible. If a narrow card would lose
// the end of the message, reflow it before reducing the type size.
function inkLines(g,text,portrait){
  const width=portrait?529:859,count=portrait?9:3;
  const wrap=value=>{
    const lines=[];let line='';
    for(const c of value){
      if(c==='\n'||g.measureText(line+c).width>width){lines.push(line);line=''}
      if(c!=='\n')line+=c
    }
    return [...lines,line]
  };
  g.font='31px serif';
  let lines=wrap(text);
  if(lines.length<=count)return lines;
  const compact=text.replace(/\s*\n\s*/g,' ');
  for(let size=31;size>=16;size--){
    g.font=size+'px serif';lines=wrap(compact);
    if(lines.length<=count)return lines
  }
  return lines
}
export function makeDiary({modal,showGlobe,toast,close,go,showMap,capture}){
  const options=diary.climate;
  function view(item,fromCamera=false){
    const b=modal(item.place,'save',item.label),img=image(item.src,item.place);img.id='shot';b.append(img);
    const row=el('div','','row');b.append(row);
    download(item.src,'Seoul-'+item.id+'.jpg',row);
    btn('엽서 만들기',()=>postcard(item,fromCamera),row);
    if(fromCamera){
      btn('앨범에 담기',async e=>{
        const button=e.currentTarget;button.disabled=true;
        try{
          await query('put',item);
          const animal=wildlife.find(e=>item.place.startsWith(e.name+' · '));
          if(animal){
            diary.wildFrames={...diary.wildFrames,[animal.key]:item.id};save()
          }
          toast('여행 앨범에 사진을 담았어요.');close()
        }catch{button.disabled=false;toast('저장 공간이 부족해요. 기기에 저장해 주세요.')}
      },b,'main');
      btn('다시 찍기',close,b)
    }else{
      const row2=el('div','','row');b.append(row2);
      btn('목록으로',album,row2);
      btn('삭제',e=>{
        const del=e.currentTarget;del.textContent='정말 삭제할까요?';
        del.onclick=async()=>{
          try{
            await query('delete',item.id);
            if(diary.silverPrint===item.id){delete diary.silverPrint;save()}
            album()
          }catch{toast('삭제할 수 없어요.')}
        }
      },row2)
    }
  }
  function snap(){
    const {src,place,stamp,workshop}=capture();
    view({src,place,stamp,workshop,id:Date.now(),label:[seasons[options.season],weathers[options.weather],clockText(options.minutes)].join(' · ')},true)
  }
  async function album(){
    const b=modal('여행 앨범','album','이 브라우저에 담아 둔 서울의 순간들');
    const grid=el('div','','albumGrid');b.append(grid);
    try{
      const photos=await albumPrints();
      if(!grid.isConnected)return;
      const tools={modal,el,btn,addPrint,toast,album};
      showLampPrint(tools,photos,b,grid);
      showRailPrint(tools,photos,b,grid);
      if(!photos.length)b.append(el('p','카메라로 사진을 찍고 ‘앨범에 담기’를 누르면 여기에 모여요.'));
      for(const item of photos){
        const button=el('button');button.onclick=()=>view(item);button.append(image(item.src,item.place),el('span',item.place),el('small',item.label));grid.append(button)
      }
    }catch{b.append(el('p','이 브라우저에서 앨범 저장소를 열 수 없어요. 사진은 기기에 저장할 수 있어요.'))}
  }
  function postcard(item,fromCamera){
    const b=modal('서울에서 보낸 엽서','card photoPost',item.label);
    const cv=el('canvas');cv.width=1260;cv.height=924;b.append(cv);
    const g=cv.getContext('2d'),img=image(item.src,item.place);
    const msg=textInput(b,'사진에 남길 한마디',(diary.letters[0]?.body||'이 풍경을 오래 기억할래요.').slice(0,84),84);
    const owned=ownedPapers(diary);
    const available=papers.map((_,i)=>i).filter(i=>owned.has(i)||item.stamp===i);
    let selected=validPaper(item.stamp)?item.stamp:null;
    if(available.length){
      const strip=el('div','','postPapers');b.append(strip);
      for(const i of [null,...available]){
        const option=btn(i===null?'서울 소인':papers[i][0],()=>{
          selected=i;
          for(const other of strip.children)other.setAttribute('aria-pressed',String(other===option));
          draw()
        },strip,'mini');
        option.setAttribute('aria-pressed',String(i===selected))
      }
    }
    const actions=el('div','','row');b.append(actions);
    btn('사진으로',()=>view(item,fromCamera),actions);
    const saveCard=el('a','엽서 저장','main');saveCard.download='서울엽서-'+item.id+'.jpg';actions.append(saveCard);
    function draw(){
      if(!img.naturalWidth)return;
      const portrait=img.naturalHeight>img.naturalWidth;
      g.save();g.fillStyle='#fff4dc';g.fillRect(0,0,1260,924);
      for(let j=0;j<33;j++)for(const edge of [0,910]){
        g.strokeStyle=j%2?'#d8634d':'#355978';g.lineWidth=12;g.beginPath();
        g.moveTo(j*40-4,edge+17);g.lineTo(j*40+10,edge-3);g.stroke()
      }
      // Fit the whole photographed frame. Cropping a tall or ultrawide
      // phone image also discards the attribution in its lower corner.
      const w=portrait?548:1176,h=portrait?840:585;
      const ratio=Math.min(w/img.naturalWidth,h/img.naturalHeight);
      const pw=img.naturalWidth*ratio,ph=img.naturalHeight*ratio;
      g.fillStyle='#f5e0c7';g.fillRect(42,42,w,h);
      g.drawImage(img,42+(w-pw)/2,42+(h-ph)/2,pw,ph);
      g.strokeStyle='#c99272';g.lineWidth=2;g.strokeRect(36,36,w+12,h+12);
      const x=portrait?638:53,y=portrait?132:697;
      g.fillStyle='#66343c';g.font='bold 46px serif';g.fillText(item.place,x,y,portrait?540:800);
      g.font='26px sans-serif';g.fillStyle='#a36244';g.fillText('SEOUL WANDER    /    '+item.label,x,y+49);
      g.fillStyle='#53363b';
      inkLines(g,msg.value,portrait).forEach((s,i)=>g.fillText(s,x,y+104+44*i));
      if(validPaper(selected))postmark(g,1125,portrait?767:769,selected);
      else{
        g.translate(1128,portrait?749:774);g.rotate(-.14);g.strokeStyle='#b7553d';g.lineWidth=5;
        g.fillStyle='#b7553d';g.beginPath();g.arc(0,0,73,0,Math.PI*2);g.stroke();
        const visited=new Set([...diary.visited,...diary.realVisited]).size;
        g.font='bold 34px serif';g.textAlign='center';g.fillText('서 울',0,-1);
        g.font='20px sans-serif';g.fillText(visited?visited+'곳의 기억':'산책의 기억',0,35)
      }
      g.restore();saveCard.href=cv.toDataURL('image/jpeg',.94)
    }
    img.onload=draw;msg.oninput=draw;draw()
  }
  function journal(people){
    const b=modal('산책 수첩','book','방문 '+diary.visited.length+'/10  ·  포토스팟 '+diary.found.length+'/10  ·  기념품 '+diary.collection.length);
    const row=el('div','','row');b.append(row);btn('여행 앨범',album,row,'main');btn('지도 도장',showMap,row);
    b.append(el('h3','실제 서울 산책'),el('p','방문 '+diary.realVisited.length+'/10  ·  완주 '+diary.realCourses.length+'/12  ·  골목 사진 '+diary.realPhotos.length+'/10'));
    const train=assembled(glassParts(diary));
    if(train)btn(glassTitle+'  ·  '+train+'/6',()=>showGlobe(()=>journal(people)),b);
    const filled=inkCount(storyPicks(diary));
    if(filled)btn(bookTitle+'  ·  '+filled+'/6',async e=>{
      const button=e.currentTarget;
      const {openStory}=await import('./districts/boriclub.js');
      if(button.isConnected)openStory({modal,toast},()=>journal(people))
    },b,'main');
    const met=locals.filter(([name])=>diary.walkFriends?.[name]).length;
    if(met)btn('길에서 만난 이웃  ·  '+met+'/'+locals.length,()=>openNeighbors({diary,modal,el,btn},()=>journal(people)),b,'main');
    if(fishPrint(diary))btn(fishLabel,()=>fishStudio({modal,toast},null,()=>journal(people)),b,'main');
    const films=posterNames.filter((_,i)=>hasPrint(i)).length;
    if(films)btn(cinemaName+' 포스터  ·  '+films+'/3',()=>openCinema({modal,toast},()=>journal(people)),b,'main');
    const stock=tramPasses(diary);
    if(stock.length)btn('서울 전차 승차권  ·  '+stock.length+'/3',()=>{
      const panel=modal('서울 전차 381호','card','돈의문에서 고른 그림이에요. 전차 앞에서는 꺼내 둔 표에 도장을 찍을 수 있어요.');
      const card=el('canvas'),row=el('div','','row'),actions=el('div','','row');
      panel.append(card,row,actions);
      const items=stock.map(p=>btn(tramPrints[p.ink][0],()=>show(p),row,'mini'));
      function show(p){
        ticketArt(card,p);actions.replaceChildren();
        items.forEach((el,i)=>{el.classList.toggle('main',p===stock[i]);el.setAttribute('aria-pressed',String(p===stock[i]))});
        download(card.toDataURL('image/png'),tramPrints[p.ink][0]+'-381.png',actions);
        if(p.ink!==currentPass(diary)?.ink)btn('이 승차권 꺼내기',()=>{
          if(filePass(diary,p.ink,false,save))show(p);else toast('승차권을 저장할 공간이 부족해요.')
        },actions);
        btn('산책 수첩으로',()=>journal(people),actions)
      }
      show(stock.find(p=>p.ink===diary.tramInk)||stock[0])
    },b,'main');
    const pressed=sleeves.map(([title])=>diary.collection.includes(recordShop.name+' · '+title));
    const count=pressed.filter(Boolean).length;
    if(count)btn(recordShop.name+'  ·  '+count+'/3',()=>{
      const panel=modal(recordShop.name,'card',count===3?recordStamp:'음반 모양 버튼으로 색을 바꾸고 셔터를 눌러 보세요.');
      sleeves.forEach(([title],i)=>panel.append(el('p',(pressed[i]?'●  ':'○  ')+'ABC'[i]+'면   ·   '+title)));
      btn('여행 앨범 보기',album,panel,'main');btn('산책 수첩으로',()=>journal(people),panel)
    },b);
    const rings=ringCount(diary);
    if(rings)btn(ringFair.name+'  ·  '+rings+'/3',()=>{
      const panel=modal(ringFair.name,'card',rings===3?'세 친구의 금메달을 받았어요.':'행당동에서 성동교로 가는 길에 남은 고리를 걸어 보세요.');
      ringFriends.forEach(([name],i)=>panel.append(el('p',(won(diary,i)?'★  ':'☆  ')+name)));
      btn('여행 앨범 보기',album,panel,'main');btn('산책 수첩으로',()=>journal(people),panel)
    },b,'main');
    const lit=skyLamps.filter(e=>diary.landmarkPhotos.includes(e.name));
    if(lit.length)btn(lampTitle+'  ·  '+lit.length+'/3',()=>{
      const panel=modal(lampTitle,'card',lit.length===3?'세 등불을 모두 담아 등불 세 송이 도장을 받았어요.':'북아현 팝업북과 충정로 사이에서 등불을 내려 함께 찍어 보세요.');
      for(const e of skyLamps)panel.append(el('p',(lit.includes(e)?'★  ':'☆  ')+e.name+'  ·  '+e.view));
      btn('여행 앨범에서 엽서 만들기',album,panel,'main');
      btn('산책 수첩으로',()=>journal(people),panel)
    },b,'main');
    const yarn=threadCount(diary);
    if(yarn)btn('고양이의 실타래  ·  '+yarn+'/4',()=>{
      const left=threadWalk.filter(e=>!diary.landmarkPhotos.includes(e.name));
      const panel=modal('고양이의 실타래','card',left.length?'그림책 언덕 코스에서 남은 벽화를 찍어 보세요. '+left.map(e=>e.name).join(', '):'네 골목의 그림을 한 장의 엽서에 모았어요.');
      const card=el('canvas'),row=el('div','','row');printThread(card,diary);panel.append(card,row);
      if(!left.length)download(card.toDataURL('image/png'),'북아현-고양이의-실타래.png',row);
      btn('산책 수첩으로',()=>journal(people),row)
    },b,'main');
    const stamps=countMarks(diary);
    if(stamps)btn(fairTitle+'  ·  '+stamps+'/6',()=>{
      const panel=modal(fairTitle,'card',stamps===6?'가게마다 골랐던 색으로 찍은 나만의 그림엽서예요.':'홍대 플리마켓의 상인에게 말을 걸어 빠진 그림을 채워 보세요.');
      const card=el('canvas'),row=el('div','','row');stampSheet(card,diary);panel.append(card,row);
      if(stamps===6)download(card.toDataURL('image/png'),'홍대-레드로드-여섯가게.png',row);
      btn('산책 수첩으로',()=>journal(people),row)
    },b,'main');
    const passes=tickets(diary);
    if(passes.length)btn('남영 빵열차  ·  '+passes.length+'장',()=>{
      const panel=modal('남영 빵열차','card','남영역 철길에서 전동차를 찍으면 마지막에 받은 승차권에 도장이 찍혀요.');
      const card=el('canvas'),options=el('div','','row'),actions=el('div','','row');
      panel.append(card,options,actions);
      function show(i){
        ticket(card,i,punched(diary,i));actions.replaceChildren();
        download(card.toDataURL('image/png'),'남영-빵열차-'+flavours[i][0]+'.png',actions);
        btn('산책 수첩으로',()=>journal(people),actions)
      }
      for(const i of passes.slice().reverse())
        btn(flavours[i][0]+(punched(diary,i)?' ✓':''),()=>show(i),options,'mini');
      show(passes.at(-1))
    },b,'main');
    const seals=Array.isArray(diary.seals)?diary.seals.filter(validSeal):[];
    if(seals.length)btn('종로 낙관방  ·  '+seals.length+'개',()=>{
      const panel=modal(sealShop.name,'card','종로에서 직접 새긴 낙관이에요.');
      const card=el('canvas'),options=el('div','','row'),row=el('div','','row');
      panel.append(card,options,row);
      function show(mark){
        paintSeal(card,mark);row.replaceChildren();
        download(card.toDataURL('image/png'),'종로-낙관-'+mark.text+'-'+pigments[mark.ink][0]+'.png',row);
        btn('산책 수첩으로',()=>journal(people),row)
      }
      for(const mark of seals.slice().reverse())
        btn(mark.text+' · '+pigments[mark.ink][0],()=>show(mark),options,'mini');
      show(seals.at(-1))
    },b,'main');
    if(Number.isInteger(diary.ginkgo)&&poems[diary.ginkgo]){
      const [title]=poems[diary.ginkgo];
      btn('은행잎 서가  ·  '+title,()=>{
        const panel=modal('송파 은행잎 서가','card','가로수 아래서 고른 시 한 편');
        const card=el('canvas'),row=el('div','','row');
        poemCard(card,diary.ginkgo);panel.append(card,row);
        download(card.toDataURL('image/png'),'은행잎-서가-'+title+'.png',row);
        btn('산책 수첩으로',()=>journal(people),row)
      },b,'main')
    }
    const seen=wildlife.filter(q=>diary.landmarkPhotos.includes(q.name)).length;
    if(seen||diary.herbalTea)btn('남산 숲 도감  ·  '+seen+'/4',async e=>{
      const button=e.currentTarget,{fieldbook}=await import('./districts/fieldbook.js');
      if(button.isConnected)fieldbook({modal},()=>journal(people))
    },b,'main');
    if(diary.film)btn('별빛극장 시사회 표  ·  '+diary.film.title,async e=>{
      const button=e.currentTarget,{showTicket}=await import('./districts/cinemaclub.js');
      if(button.isConnected)showTicket({modal},()=>journal(people))
    },b);
    if(diary.mailbag)b.append(el('p','뚝섬 밤우편  ·  '+(diary.mailbag.from?'성동교 숲 우체국':'성수 편지창고')+'에서 편지를 받아 보세요.','hint'));
    for(const {post} of diary.letters.filter(m=>m.post)){
      btn('뚝섬 밤우편  ·  '+post.body.slice(0,14),async()=>{
        const {openPostcard}=await import('./districts/postcard.js');
        openPostcard({modal},post,()=>journal(people))
      },b)
    }
    const lanterns=creekScenes.filter(e=>diary.landmarkPhotos.includes(e.name));
    if(lanterns.length)btn('청계천 세 컷  ·  '+lanterns.length+'/3',()=>openCreekCard({modal},()=>journal(people)),b,'main');
    const punches=exhibits.filter(e=>diary.transferTimes?.[e.key]);
    if(punches.length){
      btn('네 정거장 승차권  ·  '+punches.length+'/4',async e=>{
        const open=e.currentTarget;
        try{
          const [{pictureTicket},photos]=await Promise.all([import('./districts/pictureticket.js'),albumPrints().catch(()=>[])]);
          if(!open.isConnected)return;
          const {canvas,count}=await pictureTicket(diary.transferTimes,photos);
          if(!open.isConnected)return;
          const panel=modal('네 정거장 승차권','card','앨범 사진 '+count+'장  ·  사진을 찍은 시각을 담았어요.');
          panel.append(canvas);
          const actions=el('div','','row');panel.append(actions);
          download(canvas.toDataURL('image/jpeg',.965),'서울산책-네정거장.jpg',actions);
          btn('산책 수첩으로',()=>journal(people),actions);
          const left=exhibits.filter(e=>!punches.includes(e));
          if(left.length)panel.append(el('p','남은 촬영 지점  ·  '+left.map(e=>e.name).join(', ')));
          if(punches.length>count)panel.append(el('small','앨범에 없는 사진은 촬영 시각과 도장으로 남아요.'))
        }catch{toast('승차권을 펼치지 못했어요. 다시 열어 보세요.')}
      },b,'main')
    }
    if(diary.eastVisits){
      const visits=Object.values(diary.eastVisits);
      b.append(el('h3','동쪽 네 가게 산책  ·  '+visits.length+'/4'));
      for(const {title,item} of visits)b.append(el('p',title+'  ·  '+item));
      if(visits.length===4)btn('네 가게 완주 엽서',async e=>{
        const open=e.currentTarget;
        try{
          const [{marketCard},shots]=await Promise.all([import('./districts/marketcard.js'),query('getAll').catch(()=>[])]);
          const result=await marketCard(diary.eastVisits,shots.reverse());
          if(!open.isConnected)return;
          const panel=modal('동쪽 네 가게 산책','card','내 앨범에서 고른 사진 '+result.count+'장  ·  사진이 없는 자리는 도장으로 채웠어요.');
          panel.append(result.canvas);
          const row=el('div','','row');panel.append(row);
          download(result.canvas.toDataURL('image/jpeg',.96),'서울산책-네가게.jpg',row);
          btn('산책 수첩으로',()=>journal(people),row)
        }catch{toast('엽서를 만들지 못했어요. 잠시 후 다시 열어 보세요.')}
      },b,'main')
    }
    const memories=el('div','','tags');b.append(memories);
    diary.realVisited.forEach(i=>memories.append(el('span',places[i]+(diary.realPhotos.includes(i)?' · 사진':''),'earned')));
    const rivers=el('div','','tags');
    b.append(el('h3','한강 다리 사진 '+diary.riverPhotos.length+'/'+crossings.length),rivers);
    for(const c of crossings){
      const seen=diary.riverPhotos.includes(c.name);
      rivers.append(el('span',c.name+(seen?' ✓':''),seen?'earned':''))
    }
    const city=el('div','','tags');
    b.append(el('h3','서울 명소 사진 '+diary.landmarkPhotos.length+'/'+landmarks.length),city);
    for(const c of landmarks){
      const seen=diary.landmarkPhotos.includes(c.name);
      city.append(el('span',c.name+(seen?' ✓':''),seen?'earned':''))
    }
    if(diary.wishes?.length){
      b.append(el('h3','청계천 소원등'));
      for(const record of diary.wishes){
        const note=el('div','','wishEntry');b.append(note);
        note.append(el('small',record.date+' · '+['살구빛','달빛','옥빛'][record.color]),el('p',record.body,'note'));
        btn('삭제',e=>{
          const button=e.currentTarget;button.textContent='정말 삭제할까요?';
          button.onclick=()=>{
            const i=diary.wishes.indexOf(record);if(i<0)return;
            diary.wishes.splice(i,1);
            if(!save()){diary.wishes.splice(i,0,record);toast('삭제할 수 없어요.');return}
            note.remove()
          }
        },note,'mini')
      }
    }
    b.append(el('h3','이웃과 가까워지기'));
    for(const p of people){
      const i=p.area??(p.id===5?0:p.id-1),n=diary.friends[p.id]||0;
      const h=btn(p.name+' · '+(n?p.stamp:places[i]),()=>go(i,p),b,'visit');h.append(el('small','♥'.repeat(n)+'♡'.repeat(3-n)));
    }
    b.append(el('h3','숨은 포토스팟'));
    const tags=el('div','','tags');b.append(tags);
    spots.forEach(([name],i)=>tags.append(el('span',diary.found.includes(i)?name:places[i]+' · ?',diary.found.includes(i)?'earned':'')));
    b.append(el('h3','산책 기념품'));
    if(!diary.collection.length)b.append(el('p','가게에 들어가거나 이웃을 만나 보세요.'));
    else{const chips=el('div','','tags');b.append(chips);diary.collection.forEach(x=>chips.append(el('span',x,'earned')))}
    for(const note of diary.letters)if(!note.post)b.append(el('h3',note.date),el('p',note.body,'note'))
  }
  function write(){
    const b=modal('북촌에서 쓴 편지','letter','수첩에 남기고 다음 엽서에도 옮길 수 있어요.');
    const msg=textInput(b,'오늘 기억하고 싶은 순간은 무엇인가요?','',240);
    btn('수첩에 간직하기',()=>{
      if(!msg.value.trim()){msg.focus();return}
      diary.letters.unshift({date:'북촌  ·  '+new Date().toLocaleDateString('ko-KR'),body:msg.value.trim()});
      diary.letters=diary.letters.slice(0,80);collect('북촌 우표');close();toast('산책 수첩에 편지를 남겼어요.')
    },b,'main')
  }
  return {journal,album,snap,write}
}
