import * as T from 'three';
import {diary,save,el,btn,albumKeys,albumFrame} from '../journey.js';
import {streetPortrait} from './ginkgoreader.js';
import {gallery} from './marketwalk.js';

// A single photo ID references the local album. Never copy image bytes to
// the diary, multiplayer data, or the downloaded street tiles.
export function showPrint(k,p,angle){
  const canvas=document.createElement('canvas');canvas.width=992;canvas.height=414;
  const g=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const mesh=new T.Mesh(new T.PlaneGeometry(4.78,1.995),new T.MeshBasicMaterial({map:texture}));
  mesh.position.set(...p.point(3.34,1.418,.439));mesh.rotation.y=angle;k.group.add(mesh);
  let displayed,revision=0;
  const refresh=()=>{
    const id=diary.silverPrint;
    if(displayed===id)return;
    displayed=id;mesh.visible=false;
    const token=++revision;
    if(!Number.isSafeInteger(id))return;
    albumFrame(id).then(async item=>{
      if(!item?.src||token!==revision)return;
      const image=new Image();image.src=item.src;await image.decode();
      if(!k.group.parent||token!==revision||diary.silverPrint!==id)return;
      // Mat and a caption in the right margin keep the whole frame visible,
      // including portraits from a phone held vertically.
      g.fillStyle='#fff0c9';g.fillRect(0,0,992,414);
      const scale=Math.min(730/image.width,375/image.height),w=image.width*scale,h=image.height*scale;
      const left=(992-w-213)/2;
      g.fillStyle='#2f2444';g.fillRect(left-5,202-h/2,w+10,h+10);
      g.drawImage(image,left,207-h/2,w,h);
      const x=left+w+116;
      g.textAlign='center';g.fillStyle='#942836';g.font='bold 35px sans-serif';
      g.fillText('나의 서울',x,150,176);g.fillRect(x-77,180,154,3);
      g.fillStyle='#29253c';g.font='bold 26px sans-serif';g.fillText(item.place.split(' · ')[0],x,234,182);
      g.font='21px sans-serif';g.fillText(item.label,x,279,184);
      texture.needsUpdate=true;mesh.visible=true
    }).catch(()=>{}) // The illustrated print underneath stays on display.
  };
  mesh.visible=false;k.tick(refresh)
}

export async function choosePrint(ctx,space,remember){
  const b=ctx.modal(gallery.name,'folio','여행 앨범에서 한 장을 골라 보세요. 이 브라우저의 진열창에만 걸려요.');
  const row=el('div','','folioDesk');b.append(row);
  const photo=()=>{ctx.close();streetPortrait(ctx,space,remember,gallery)};
  const actions=el('div','','row');b.append(actions);
  function change(id){
    const last=diary.silverPrint;
    if(id===undefined)delete diary.silverPrint;else diary.silverPrint=id;
    if(!save()){diary.silverPrint=last;ctx.toast('저장할 공간이 부족해요.');return}
    ctx.close();ctx.toast(id===undefined?'기본 전시로 바꿨어요.':'진열창에 사진을 걸었어요.')
  }
  btn('사진관 앞에서 촬영',photo,actions);
  if(diary.silverPrint)btn('전시 내리기',()=>change(),actions);
  try{
    const keys=await albumKeys();if(!b.isConnected)return;
    if(!keys.length){row.append(el('p','먼저 사진을 찍고 앨범에 담은 다음 돌아오세요.'));return}
    let i=Math.max(0,keys.indexOf(diary.silverPrint));
    const img=el('img'),name=el('small'),pager=el('div','','row');
    img.style.cssText='display:block;width:100%;max-height:27dvh;object-fit:contain;border-radius:8px';
    row.append(img,name,pager);
    async function load(index){
      i=index;const id=keys[i];choose.disabled=true;img.hidden=true;
      try{
        const item=await albumFrame(id);if(id!==keys[i]||!b.isConnected)return;
        if(!item)throw Error();
        img.src=item.src;img.alt=item.place;img.hidden=false;
        name.textContent=(i+1)+' / '+keys.length+'  ·  '+item.place;
        choose.disabled=false
      }catch{if(id===keys[i])name.textContent='사진을 열 수 없어요.'}
    }
    if(keys.length>1){
      btn('이전 사진',()=>load((i+keys.length-1)%keys.length),pager,'mini');
      btn('다음 사진',()=>load((i+1)%keys.length),pager,'mini')
    }
    const choose=btn('이 사진 걸기',()=>change(keys[i]),row,'main');
    await load(i)
  }catch{row.append(el('p','여행 앨범을 불러오지 못했어요.'))}
}
