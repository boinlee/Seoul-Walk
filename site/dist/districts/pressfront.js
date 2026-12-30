import {clothFront} from './clothfront.js';
import * as T from 'three';
import {face,iron,brass,cream,ink,wood,planter,blade,strand} from './streets.js';
import {shop} from './streetlife.js';
import {pressWalls,wallKey} from './presswalls.js';
import {signMakers} from './bangsan.js';
import {drawSign,signDesign} from './signpaint.js';
import {diary} from '../journey.js';

const tones=[0xff9b8a,0xffdc86,0x7ae7d9,0xadc7ff,0xde9fde,0xff8056];
const trim=[0x4f273e,0x144554,0x593453,0x34456a];
const base=['#4f273e','#144554','#593453','#34456a'];
const light=['#ff8bac','#8efadb','#ffd493','#f0c6ff'];

// A dedicated texture lets the name change in place without rebuilding the
// block or discarding the collection of ordinary signs on the same sheet.
function letterBoard(k,m){
  const canvas=document.createElement('canvas');canvas.width=960;canvas.height=360;
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mesh=new T.Mesh(new T.PlaneGeometry(5.94,2.228),new T.MeshBasicMaterial({map}));
  const [x,z]=m.at(0,.425);
  mesh.position.set(x,4.371,z);mesh.rotation.y=m.angle;k.group.add(mesh);
  let last=false;
  function sync(){
    const current=diary.nightSigns?.[m.key];
    if(last!==current){drawSign(canvas,m,signDesign(m));map.needsUpdate=true;last=current}
  }
  sync();k.tick(sync)
}
function workshop(k,p,m){
  const i=m.index,c=trim[i];
  p.box(0,2.901,.057,7.88,5.802,.187,c);
  p.shade(0,7.88,1.08);
  p.box(0,1.409,.164,1.685,2.817,.166,wood);
  p.box(0,1.637,.274,1.394,1.96,.083,0xffd08b,0,0,0,true);
  p.box(.58,1.08,.374,.067,.55,.093,brass);
  p.box(0,4.37,.222,6.04,2.31,.343,brass);
  p.box(0,2.858,.483,7.977,.14,.969,iron);
  p.sign(m.title,0,2.581,.507,2.705,.57,base[i],'#ffe6a7',true);
  for(const side of [-1,1]){
    const u=2.374*side;
    p.box(u,1.479,.201,2.755,2.368,.128,wood);
    p.box(u,1.48,.29,2.612,2.195,.067,0x322639);
    for(const y of [.446,1.457,2.478]){
      p.box(u,y,.479,2.711,.082,.441,brass);
      p.box(u,y-.035,.467,2.647,.055,.179,0xffdfad,0,0,0,true)
    }
    for(let j=0;j<2;j++)for(let n=-1;n<=1;n++){
      const x=u+n*.809,y=.50+j*1.013,tone=tones[(n+3*j+1+(side>0?2:0))%6];
      if(i===0){
        p.cyl(x,y+.106,.482,.134,.214,brass);
        p.ball(x,y+.434,.48,.231,.279,.222,tone,true);
        p.glow(x,y+.46,.631,1.083,tone)
      }else if(i===1){
        for(let b=0;b<6;b++){
          p.box(x,y+b*.137+.068,.479,.682,.123,.31,b%2?tone:cream);
          p.box(x,y+b*.137+.072,.641,.273,.073,.017,wood)
        }
      }else{
        for(let b=-1;b<=1;b++){
          const a=x+b*.229,h=.719+.147*Math.cos(n+b+side+j);
          p.cyl(a,y+h/2,.517,.106,h,tones[(n+b+2+3*j)%6]);
          p.cyl(a,y+h+.017,.517,.052,.041,cream);
          p.cyl(a,y+.279,.517,.111,.087,cream)
        }
      }
    }
    planter(p,side*3.39,.89,.466,tones[i]);
    const v=side*3.431;
    p.box(v,4.31,.206,.122,2.44,.21,brass);
    for(let j=0;j<3;j++){
      const y=3.616+j*.671;
      p.ball(v,y,.348,.196,.239,.173,tones[(j+i)%6],true);
      p.glow(v,y,.434,1.432,tones[(j+i)%6])
    }
  }
  p.box(0,5.783,.297,7.98,.173,.819,wood);
  strand(k,p.point(-3.809,3.231,.796),p.point(3.809,3.231,.796),.173,15,[cream,tones[i],0xffb684],.067);
  const [x,z]=m.door;
  k.pool(x,z,0,10,7,tones[i]);letterBoard(k,m);
  k.stalls.push({maker:m,x,z,title:m.title,kind:m.kind,y:0})
}
function smallWindow(p,w,s,i){
  // Recessed paper rolls, ink swatches and letterpress type. Under 24 cm
  // deep in the narrowest alleys, including the top rail.
  const c=trim[i%4];
  p.box(0,1.623,.02,w,3.242,.094,c);
  p.box(0,1.438,.083,w-.27,1.861,.058,ink);
  for(const y of [.54,1.34,2.13])p.box(0,y,.138,w-.2,.061,.178,brass);
  const n=Math.min(18,Math.floor(w/.44)),d=(w-.35)/n;
  for(let j=0;j<n;j++){
    const u=d*(j-(n-1)/2),v=(j*5+i)%6,h=.48+.182*Math.cos(j*.68+i);
    p.box(u,.576+h/2,.146,d*.817,h,.117,tones[v]);
    p.box(u,.661,.21,d*.58,.067,.013,cream);
    p.box(u,1.733,.141,d*.919,.63,.129,tones[(v+2)%6],0,0,0,j%5===1);
    p.box(u,1.795,.214,d*.724,.278,.014,cream)
  }
  p.sign(s.name,0,2.699,.135,Math.min(w-.205,4.9),.842,base[i%4],light[i%4],true);
  for(const u of [-1,1])p.box(u*(w*.5-.112),1.447,.141,.074,2.051,.098,cream,0,0,0,true)
}
function topFloor(p,w,seed,zone,k){
  const c=trim[zone],v=seed%4;
  p.box(0,4.57,.028,w+.033,2.418,.153,c);
  for(let j=-1;j<=1;j++){
    const u=j*w*.31;
    p.box(u,4.616,.133,w*.288,1.813,.113,(seed+j)%3?0xffb47e:0x473e58,0,0,0,true);
    for(let b=-1;b<=1;b++)p.box(u+b*w*.085,4.553,.212,.04,1.872,.062,iron);
    p.box(u,4.902,.201,w*.296,.066,.085,c)
  }
  p.box(0,5.726,.159,w+.066,.125,.283,iron);
  if(v===0)strand(k,p.point(-w*.47,5.704,.451),p.point(w*.47,5.704,.451),.726,9,[0xffc484,0xff8fbd,cream],.061);
  if(v===1){
    p.box(-w*.25,4.103,.372,1.207,.692,.466,cream);
    for(let i=0;i<6;i++)p.box(-w*.25,3.885+i*.078,.611,.975,.044,.042,iron);
    p.cyl(w*.465,4.561,.254,.071,2.372,brass)
  }
}
export function pressFront(k,f,s,angle,owns,occupied){
  if(s.x<8026||s.x>9510||s.z<2320||s.z>2730)return false;
  const m=signMakers.find(m=>m.id===f.id&&m.x===s.x&&m.z===s.z);
  if(m){
    const [x,z]=m.at(0,0);
    if(owns(x,z)){workshop(k,face(k,x,z,angle),m);occupied.push([x,z])}
    const count=m.index===1?2:1;
    const width=(s.l-8)/(count*2);
    for(const side of [-1,1])for(let i=0;i<count;i++){
      const [a,b]=m.at(side*(4+(i+.5)*width),.062);
      if(!owns(a,b))continue;
      const name=[['전선과 공구','유리관 상회'],['시장 포장지','한지 인쇄','수채 물감','방산 리본'],['바늘 수선','조각보 공방']][m.index][i+(side>0?count:0)];
      const item=['light','paper','roll'][m.index];
      shop(k,a,b,angle,width-.052,side>0?2:1,5,true,{name,item,seed:i+3,blade:['조명','인쇄','원단'][m.index],caption:'문 열었어요'});
      occupied.push([a,b])
    }
    return true
  }
  const row=pressWalls.get(wallKey(f.id,s.x,s.z));
  if(!row)return false;
  const {windows,narrow,zone}=row,w=s.l/windows.length-.064;
  for(const [j,stock] of windows.entries()){
    const frac=(j+.5)/windows.length,x=s.x+s.dx*frac,z=s.z+s.dz*frac;
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle),seed=stock.seed;
    if(stock.fabric!==undefined)clothFront(k,p,w,stock);
    else if(narrow)smallWindow(p,w,stock,seed);
    else shop(k,x,z,angle,w,seed%12,5,f.h>5.6&&seed%4!==0,stock);
    if(f.h>5.86){
      topFloor(p,w,seed,zone,k);
      if(narrow&&stock.fabric===undefined&&seed%3===0)blade(p,stock.blade.split('').join('\n'),w*.324,4.06,.525,1.97,base[zone],light[zone])
    }
    occupied.push([x,z])
  }
  return true
}
