// Side walls identified by the rounded OSM footprint and edge origin.
// Keep each panel inside its wall and the camera outside projecting trim.
import * as T from 'three';
import {face,brass,ink,cream} from './streets.js';
import {paintedModel} from './waterfront.js';
import {diary} from '../journey.js';
import {stampSheet,badge,fair,panelNumber} from './redfair.js';

const mint=0x73eee1,peach=0xff667a,yellow=0xffde7e,maroon=0x892534;
// This turntable only animates the second-floor street sign. Album art
// and sticker colours update without recreating the streamed street.
function spinningSign(k,p,angle){
  const record=paintedModel(({tube,ring,oval,box})=>{
    tube([0,0,0],[0,0,.122],1.302,ink,false,1.302,48);
    for(const r of [1.274,1.123,.956,.792,.628])ring(0,0,.122,r,r>1.2?.052:.018,r>1.2?mint:0x7d6077,true);
    tube([0,0,.132],[0,0,.172],.516,peach,true,.516,32);
    tube([0,0,.18],[0,0,.218],.129,cream,true,.129,12);
    for(const d of [-1,1]){
      box(.056*d,.336*d,.194,.519,.077,.032,yellow,true);
      for(let j=0;j<3;j++)oval(d*(.639+j*.143),-.444*d,.147,.051,.041,.027,cream,true)
    }
  });
  record.position.set(...p.point(-.86,4.869,.264));record.rotation.order='YXZ';
  record.rotation.y=angle;k.group.add(record);
  k.tick(t=>record.rotation.z=-t*1.306);
  p.box(1.253,4.89,.217,1.728,2.636,.148,0x472741);
  for(let i=-3;i<=3;i++){
    const x=1.261+i*.208,n=[2,4,3,6,5,7,3][i+3];
    for(let j=0;j<n;j++)p.box(x,4.048+j*.238,.314,.14,.172,.094,j>4?peach:j>2?yellow:mint,0,0,0,true)
  }
  p.rod([-.497,4.15,.525],[.209,5.443,.525],.047,brass);
  p.rod([.209,5.443,.525],[.154,5.988,.525],.053,cream);
  p.box(-.506,4.164,.517,.183,.381,.094,cream,0,0,.491);
  p.glow(-1.589,5.077,.52,2.73,0xff6769)
}
function collectorWall(k,p,angle,w){
  p.box(0,3.267,.058,w,6.515,.146,maroon);
  p.box(0,3.311,.156,w-.241,6.192,.118,ink);
  for(const d of [-1,1]){
    p.box(d*(w/2-.055),3.293,.189,.068,6.363,.067,yellow,0,0,0,true);
    for(let i=0;i<19;i++)p.ball(d*(w/2-.188),.289+i*.336,.246,.052,.054,.046,i%2?cream:peach,true)
  }
  spinningSign(k,p,angle);
  const card=document.createElement('canvas'),texture=new T.CanvasTexture(card);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const board=new T.Mesh(new T.PlaneGeometry(4.436,2.971),new T.MeshBasicMaterial({map:texture}));
  board.position.set(...p.point(0,1.809,.259));board.rotation.y=angle;k.group.add(board);
  let old=Symbol();
  function sync(){
    if(old===diary.redMarks)return;
    stampSheet(card,diary);texture.needsUpdate=true;old=diary.redMarks
  }
  sync();k.tick(sync);
  p.box(0,3.399,.293,w-.139,.105,.338,brass);
  p.box(0,6.523,.135,w+.075,.134,.362,ink);
  p.shade(0,w,.58)
}

function art(g,w,h,i){
  g.save();g.scale(w/640,h/420);
  const colors=['#173d59','#a43948','#146860','#7a3049','#223c65','#752e46'];
  const sky=g.createLinearGradient(0,0,0,420);
  sky.addColorStop(0,colors[i]);sky.addColorStop(1,['#d0467f','#fd6264','#4ca497','#ef7949','#198499','#cf5932'][i]);
  g.fillStyle=sky;g.fillRect(0,0,640,420);
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  for(let j=0;j<55;j++){
    const x=j*151%640,y=j*79%420;
    if((x-315)**2+(y-201)**2<184**2)continue;
    dot(x,y,2+j%4,'#ffcf7899')
  }
  for(let j=0;j<16;j++){
    const t=j/15;
    dot(43+559*t,312+Math.sin(t*9+i)*51,53,'#30243b66')
  }
  badge(g,320,193,305,i,fair[i].ink);
  for(const d of [-1,1])for(let j=0;j<3;j++){
    const x=320+d*(202+(j===1?35:2)),y=74+98*j,r=19+(j%2)*13;
    g.fillStyle='#ffdb7b';g.beginPath();
    for(let a=0;a<8;a++){
      const l=a%2?r*.264:r;
      g.lineTo(x+l*Math.cos(a*Math.PI/4),y+l*Math.sin(a*Math.PI/4)*1.3)
    }
    g.closePath();g.fill()
  }
  g.restore()
}
export function fairWall(k,f,s,angle,owns,occupied){
  const i=panelNumber(f.id,s.x,s.z);if(i===undefined)return false;
  const x=s.x+s.dx/2,z=s.z+s.dz/2,w=s.l-.105;
  if(!owns(x,z))return true;
  const p=face(k,x,z,angle);occupied.push([x,z]);
  if(i===6){collectorWall(k,p,angle,w);return true}
  const h=Math.min(3.26,f.h-.116),color=[mint,peach,yellow][i%3];
  p.box(0,h/2,.079,w,h,.146,ink);
  const main=Math.min(4.425,w-.17);
  k.sign('레드로드 벽화 '+i,...p.point(0,1.813,.171),main,2.593,angle,null,null,true,(g,w,h)=>art(g,w,h,i));
  p.sign(['거리 음반전','한 장의 서울','종이꽃을 찾아봐','고양이의 하루','골목 사진전','기타와 엽서'][i],
    0,.498,.192,main,.518,'#392138','#ffe1a8',true);
  const n=Math.floor((w-main)*.5/.219);
  for(const d of [-1,1]){
    if(n>0)for(let j=0;j<n;j++){
      const a=d*(main*.5+.144+.211*j);
      p.box(a,1.658,.174,.082,1.251+Math.sin(i+j)*.862,.047,color,0,0,0,true)
    }
    p.box(0,1.676+d*1.535,.201,w,.069,.113,color,0,0,0,true)
  }
  if(i===4){
    p.box(0,4.201,.077,w,1.947,.141,maroon);
    p.sign('경의선 숲길  ·  신촌  ↑',0,4.203,.17,w-.236,1.496,'#105552','#fff0b7',true);
    for(let j=-10;j<=10;j++)p.ball(j*w*.045,5.117,.187,.071,.069,.069,yellow,true)
  }
  p.shade(0,w,.273);return true
}
