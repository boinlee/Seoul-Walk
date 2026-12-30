// Keep the download and album actions tied to the last fully decoded
// selection, even when a visitor taps through multiple frames quickly.
export function composeTriptych({modal,el,btn,addPrint,toast,album},summary,rows,options){
  const {title,button,intro,preview,names,short,label,file,schemes,draw}=options;
  btn(button,compose,summary,'main');
  function compose(){
    const body=modal(title,'trainPrint',intro);
    const cv=el('canvas'),tools=el('div','','railActions'),tabs=el('div','','row'),actions=el('div','','row');
    cv.width=1920;cv.height=1170;cv.setAttribute('aria-label',preview);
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
      const entry={id:Date.now(),place:title+' · '+schemes[theme][0],label,src:link.href};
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
        b.textContent=short[i]+'\n↻ '+count;
        b.setAttribute('aria-label',names[i]+' 사진 바꾸기 '+count)
      }
      try{
        const frames=await Promise.all(rows.map(async(row,i)=>{
          const photo=row[indices[i]],img=new Image();img.src=photo.src;await img.decode();return {img,photo}
        }));
        if(request!==generation||!cv.isConnected)return;
        draw(cv,frames,theme);
        link.download=file+'-'+schemes[theme][0]+'.jpg';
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
