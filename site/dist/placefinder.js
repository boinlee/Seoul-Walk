// The same local catalogue serves the buttons and Korean initial-consonant
// search. A match never invents coordinates or treats a search as a visit.
const leading='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const compact=text=>text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
function initials(text){
  return Array.from(text,c=>{
    const index=c.charCodeAt(0)-0xac00;
    return index>=0&&index<11172?leading[Math.floor(index/588)]:c
  }).join('')
}
export function placeIndex(names,points,byways,isWalk){
  const index=[];
  const add=(i,key,label,kind,tags)=>{
    const name=compact(label),fields=[name,...tags.map(compact)];
    index.push({i,key,label,kind,name,fields,initials:fields.map(initials)})
  };
  for(const [i,district] of names.entries()){
    const aliases=({3:['남산타워','남산서울타워','N서울타워'],6:['여의도'],7:['홍대입구'],8:['성수동']})[i]||[];
    add(i,null,district,'동네',[points[i][3],...aliases]);
    for(const row of byways[i]||[]){
      const [key,label]=row;
      add(i,key,label,isWalk(row)?'코스':'장소',[district,key])
    }
  }
  return index
}
export function findPlaces(index,input,filter='전체'){
  const parts=input.trim().split(/\s+/).map(compact).filter(Boolean);
  const whole=parts.join(''),matches=[];
  for(const entry of index){
    if(filter!=='전체'&&entry.kind!==filter)continue;
    const fields=entry.fields;
    const label=/^[ㄱ-ㅎ]+$/.test(whole)?entry.initials[0]:entry.name;
    let score=0;
    // A label split by spaces in the UI can be typed as a single word.
    if(whole&&label===whole)score=0;
    else if(whole&&(label.startsWith(whole)||label.endsWith(whole)))score=1;
    else if(whole&&label.includes(whole))score=2;
    else if(whole){
      const ranks=parts.map(term=>{
        const list=/^[ㄱ-ㅎ]+$/.test(term)?entry.initials:fields;
        return list.findIndex(s=>s.includes(term))
      });
      if(ranks.includes(-1))continue;
      score=3+Math.max(...ranks)
    }
    matches.push({entry,score})
  }
  return matches.sort((a,b)=>a.score-b.score).map(v=>v.entry)
}

// Match two complete district names in the typed order, even without
// spaces or with Korean particles. Do not reinterpret longer shop names.
export function districtPair(names,query){
  const text=compact(query).replace(/까지$/u,'');
  if(text.length<4)return;
  for(const [from,a] of names.entries()){
    if(!text.startsWith(a))continue;
    const second=text.slice(a.length).replace(/^에서/u,'');
    const to=names.indexOf(second);
    if(to>=0&&to!==from)return [from,to]
  }
}

export function addFinder({body,el,btn,open,entries,caption,guiding,names,plan}){
  const title=body.querySelector('h2'),heading=title.textContent,modal=body.parentElement;
  const panel=el('section','','placeFinder'),trigger=el('button','','findPlaces');
  trigger.setAttribute('aria-label','장소 찾기');trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-controls','placeFinder');panel.id='placeFinder';panel.hidden=true;
  const label=el('span','찾기');trigger.append(label);
  const search=el('input');search.type='search';search.placeholder='동네, 가게, 코스 이름이나 초성';
  search.enterKeyHint='search';search.autocomplete='off';search.maxLength=64;
  search.setAttribute('aria-label','서울 산책 장소 검색');
  const tabs=el('div','','placeKinds'),status=el('small'),results=el('div','','placeMatches');
  status.setAttribute('role','status');panel.append(search,tabs,status,results);
  body.append(trigger,panel);
  let index,kind='전체',limit=12,scroll=0;
  const buttons=['전체','동네','코스','장소'].map(name=>btn(name,()=>{
    kind=name;limit=12;render()
  },tabs,'mini'));
  function render(){
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.textContent===kind));
    const hits=findPlaces(index,search.value,kind);
    const pair=(kind==='전체'||kind==='코스')&&districtPair(names,search.value);
    results.replaceChildren();
    if(pair){
      const preview=plan(...pair);
      if(preview){
        status.textContent='출발 전에 지도에서 경로와 들를 곳을 확인하세요.';
        const button=btn('',()=>{toggle();preview.show();modal.scrollTop=0},results,'mini placeResult pairPreview');
        button.append(el('span',names[pair[0]]+' → '+names[pair[1]]),el('small',preview.length+' · 경로 보기'));
        if(!hits.length)return
      }
    }
    status.textContent=hits.length?hits.length+'개 출발지  ·  '+(guiding?'선택하면 기존 안내를 끝내고 이동해요.':'누르면 선택한 곳에서 출발해요.'):'일치하는 곳이 없어요. 이름을 줄이거나 다른 분류를 선택해 보세요.';
    if(!hits.length){
      btn('모두 보기',()=>{kind='전체';search.value='';limit=12;render();search.focus()},results,'mini');return
    }
    for(const row of hits.slice(0,limit)){
      const button=btn('',e=>open(row,e.currentTarget),results,'mini placeResult');
      button.append(el('span',row.label),el('small',caption(row)));
      button.setAttribute('aria-label',row.label+'에서 시작');
      button.setAttribute('aria-description',button.lastChild.textContent)
    }
    if(!search.value&&kind==='전체'&&!guiding)status.textContent=hits.length+'개 출발지  ·  두 동네를 입력하면 길을 찾아요. 예) 홍대 잠실';
    if(hits.length>limit)btn('더 보기  ·  '+limit+' / '+hits.length,()=>{
      const next=results.children.length-1;limit+=24;render();results.children[next]?.focus({preventScroll:true})
    },results,'mini morePlaces')
  }
  function toggle(){
    const show=panel.hidden;
    panel.hidden=!show;
    trigger.setAttribute('aria-expanded',String(show));
    trigger.setAttribute('aria-label',show?'지도로 돌아가기':'장소 찾기');
    title.textContent=show?'장소 찾기':heading;label.textContent=show?'지도':'찾기';
    if(show){
      scroll=modal.scrollTop;index??=entries();render();modal.scrollTop=0;
      search.focus({preventScroll:true});search.select()
    }else{
      trigger.focus({preventScroll:true});modal.scrollTop=scroll
    }
  }
  search.oninput=()=>{limit=12;render()};
  search.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.focus()}
  };
  panel.onkeydown=e=>{
    if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();toggle()}
  };
  trigger.onclick=toggle
}
