import {btn,el,$,diary,collect,save,albumFrame,albumKeys} from '../journey.js';
import {filmTitle} from './reel.js';
import {carousel,showTime,orbit} from './filmwalk.js';
import {ticket,palettes} from './projection.js';

async function frames(film){
  if(!film.ids.length)return [null,null,null];
  return Promise.all(film.ids.map(async id=>{
    try{
      const item=await albumFrame(id);
      if(!item)return null;
      const img=new Image();img.src=item.src;await img.decode();return img
    }catch{return null}
  }))
}
export async function showTicket(ctx,back){
  const film=diary.film,panel=ctx.modal('별빛극장 시사회 표','card','이 브라우저의 여행 앨범으로 만들었어요.');
  const stamp=panel.querySelector('small'),images=await frames(film);
  if(!stamp.isConnected)return;
  const cv=ticket(film,images),row=el('div','','row');
  if(images.includes(null))stamp.textContent='사진이 없는 자리에 서울 전차 그림을 넣었어요.';
  panel.append(cv,row);
  const link=el('a','표 저장','main');link.href=cv.toDataURL('image/jpeg',.957);link.download='서울산책-골목영화제.jpg';
  row.append(link);btn('돌아가기',back,row)
}

// Decode just one page of thumbnails. Only the chosen IDB keys, in selection
// order, go in the diary. No duplicate copies survive deletion from the album.
export async function editFilm(ctx,panel,intro,play){
  const film=diary.film||{title:'노을이 머문 골목',color:0,ids:[]};
  const input=el('input');input.type='text';input.maxLength=16;input.value=film.title;
  input.setAttribute('aria-label','영화 제목');input.placeholder='영화 제목';
  const choices=el('div','','row filmColors'),grid=el('div','','filmRoll'),pager=el('div','','row');
  const line=el('p',intro,'hint'),status=el('p','앨범을 펼치고 있어요.','hint');
  const wrap=el('div','','filmEditor');
  wrap.append(line,input,choices,status,grid,pager);panel.append(wrap);
  const keys=await albumKeys().catch(()=>[]);
  if(!wrap.isConnected)return;
  const ids=film.ids.filter(n=>keys.includes(n));
  let color=film.color,page=0;
  function refresh(){
    for(const [i,b] of [...choices.children].entries())b.setAttribute('aria-pressed',i===color);
    for(const b of grid.children){
      const i=ids.indexOf(Number(b.dataset.key));
      b.setAttribute('aria-pressed',i>=0);b.lastChild.textContent=i>=0?i+1:''
    }
    status.textContent=(ids.length?'고른 순서대로 상영해요.  '+ids.length+' / 3':'사진을 3장까지 골라요. 비워 두면 전차 그림이 나와요.')+' 이 기기에만 저장돼요.'
  }
  for(const [i,[name,bg,fg]] of palettes.entries()){
    const b=btn(name,()=>{color=i;refresh()},choices);b.style.background=bg;b.style.color=fg
  }
  function turn(n){
    page=n;grid.replaceChildren();pager.replaceChildren();
    for(const id of keys.slice(6*page,6*page+6)){
      const b=el('button'),img=el('img');b.dataset.key=id;
      b.append(img,el('span'));grid.append(b);
      albumFrame(id).then(item=>{
        if(!item||!b.isConnected)return;
        img.src=item.src;img.alt=item.place;b.setAttribute('aria-label',item.place)
      }).catch(()=>{b.disabled=true});
      b.onclick=()=>{
        const i=ids.indexOf(id);
        if(i>=0)ids.splice(i,1);
        else if(ids.length<3)ids.push(id);
        else{status.textContent='사진 하나를 다시 눌러 빼면 다른 사진을 고를 수 있어요.';return}
        refresh()
      }
    }
    if(keys.length>6){
      btn('이전',()=>turn(page-1),pager).disabled=!page;
      pager.append(el('span',(page+1)+' / '+Math.ceil(keys.length/6)));
      btn('다음',()=>turn(page+1),pager).disabled=6*page+6>=keys.length
    }
    refresh()
  }
  turn(0);
  btn(play?'저장하고 상영하기':'시사회 표 만들기',()=>{
    const title=input.value.trim().replace(/\s+/g,' ')||'노을이 머문 골목';
    diary.film={title,color,ids:ids.slice()};
    if(!save()){status.textContent='저장 공간이 부족해요. 수첩을 정리해 주세요.';return}
    collect('충정로 필름상회 · 별빛극장 시사회 표');
    if(play)play();
    else showTicket(ctx,()=>ctx.close())
  },wrap,'main')
}
export function festivalPhoto(ctx,space,e,remember){
  if(e===carousel){watch(ctx,space,e,remember);return}
  function lobby(){
    const panel=ctx.modal('별빛극장','club','경교장길 야외 상영관'),source=diary.film;
    if(source)panel.append(el('p','오늘의 초대작  ·  '+source.title));
    const play=async()=>{
      const status=el('p','영사기에 필름을 걸고 있어요.'),film=diary.film;
      panel.replaceChildren(status);
      const images=await frames(film);
      if(!status.isConnected)return;
      ctx.close();watch(ctx,space,e,remember,film,images)
    };
    if(source)btn('내 영화 상영',play,panel,'main');
    btn(source?'다시 편집하기':'내 영화 만들기',()=>{
      const box=ctx.modal('내 영화 편집','club');
      editFilm(ctx,box,'앨범에서 사진을 누른 순서가 영화의 순서가 돼요.',play)
    },panel,source?'':'main');
    btn(filmTitle+' 보기',()=>{ctx.close();watch(ctx,space,e,remember)},panel)
  }
  lobby()
}
function watch(ctx,space,e,remember,film,images){
  const ride=e===carousel,hero=ctx.hero(),rotation=hero.rotation.clone(),before=[ctx.yaw(),ctx.pitch()];
  const bar=el('div','','filmBar'),t=ctx.now(),show={film,images,since:t,offset:ride?t:0,paused:false};
  let wide=false;
  const action=(txt,fn)=>{const b=el('button',txt,'glass');b.onclick=fn;bar.append(b);return b};
  const pause=action('멈추기',()=>{
    const now=ctx.now();show.offset=showTime(now,show);show.since=now;show.paused=!show.paused;
    pause.textContent=show.paused?'재생':'멈추기'
  });
  if(film&&images.length>1)action('다음 컷',()=>{
    const now=ctx.now();
    show.offset=(Math.floor(showTime(now,show)/4)+1)*4+.65;show.since=now
  });
  else{
    const angle=action('전체 보기',()=>{
      wide=!wide;angle.textContent=wide?'가까이':'전체 보기';ctx.setLook(e.angle,0)
    })
  }
  ctx.photo(true);ctx.setLook(e.angle,0);$('photo').append(bar);
  if(!ride)space.filmCaption=film?.title||filmTitle;
  space.perform(e.key,show);
  space.lens=camera=>{
    const time=showTime(ctx.now(),show),{a,u,v,h}=orbit(time);
    let r,heading,target,height,half;
    hero.visible=!ctx.state.hide;
    if(ride){
      const [x,z]=e.at(u,v);
      hero.position.set(x,h+.061,z);hero.rotation.y=e.angle+a+Math.PI/2;
      hero.userData.saddlePose();
      heading=ctx.yaw()+a+(wide?.277:.537);
      target=wide?e.target:[x,z];height=wide?4.18:h+.698;
      r=wide?14.8:5.18;half=wide?Math.max(5.69,6.17/camera.aspect):Math.max(1.94,1.68/camera.aspect)
    }else{
      const [x,z]=e.at(-2.774,6.31);
      hero.position.set(x,0,z);hero.rotation.y=e.angle+Math.PI-.47;
      heading=e.angle+Math.max(-.45,Math.min(.45,ctx.yaw()-e.angle));
      target=e.target;height=wide?5.33:4.79;r=wide?21.11:16.31;
      half=wide?Math.max(6.808,10.509/camera.aspect):Math.max(6.429,7.93/camera.aspect)
    }
    const [x,z]=target;
    camera.position.set(x+r*Math.sin(heading),Math.max(.77,height+r*ctx.pitch()+(ride?.686:-2.46)),z+r*Math.cos(heading));
    camera.fov=Math.min(112,Math.atan(half/r)*360/Math.PI);
    camera.lookAt(x,height,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    bar.remove();space.perform(e.key,null);space.filmCaption=null;
    hero.rotation.copy(rotation);hero.position.copy(ctx.pos);hero.userData.animate(ctx.now(),0);ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
