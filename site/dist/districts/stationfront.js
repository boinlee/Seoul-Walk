import {face,wood,ink,brass,cream,iron,strand} from './streets.js';
import {shop} from './streetlife.js';
import {railShops} from './littleline.js';

const bays=[
 [4967500,13686.2,5074.1,'가죽 연구실|조각천 가게|열두 켤레|재봉틀 수리|낮달 유리|나무 단추|차창 그림전','bag roll shoe radio light dress print'],
 [5116600,13697.9,5056.1,'금요일 제본소|성수 제화실|새벽 원두창고','book shoe coffee'],
 [18684600,13757,5053.9,'철길 카메라|오후의 화분|성수 공구사|반달 시계점|토요일 정장|세모 크림빵|빨간 전구','camera flower radio clock dress bread light'],
 [12608100,13786.7,5069.9,'열차 옆 서점|여행자 가방점|플랫폼 원단|산딸기 찻집','book bag roll coffee'],
 [8388500,13852.9,5099.9,'햇빛 인쇄소|별조각 유리|세 칸 사진관|승강장 소금빵|일곱 송이','paper silk camera bread flower']
];
const labels={camera:'필름',bag:'가죽',roll:'원단',shoe:'제화',radio:'수리',light:'등불',dress:'수선',print:'전시',coffee:'커피',flower:'꽃집',bread:'빵집',paper:'인쇄',silk:'유리',book:'책방',clock:'시계'};
export const stationRows=bays.map(([id,x,z,names,items],index)=>({
  id,x,z,index,stores:names.split('|').map((name,j)=>{
    const item=items.split(' ')[j],blade=labels[item],seed=index*17+j*7;
    return {name,item,blade,seed,n:({print:10,dress:7,book:4,flower:8,bread:3})[item],caption:name+'\n'+blade}
  })
}));
const walls=new Map(stationRows.map(row=>[[row.id,row.x,row.z].join(':'),row]));
const colours=[0xbb573c,0x307d76,0xefaf51,0x496496];
function transom(p,u,v,color){
  p.box(u,4.658,v,1.747,1.79,.124,iron);
  p.box(u,4.658,v+.071,1.576,1.631,.069,color,0,0,0,true);
  for(const d of [-1,0,1])p.box(u+d*.427,4.649,v+.121,.039,1.687,.077,ink);
  p.box(u,4.98,v+.121,1.617,.054,.071,ink);
  p.box(u,3.75,v+.156,1.88,.128,.395,wood)
}
function brassDial(k,p,angle){
  // A dial must rotate with its wall. The ordinary axis-aligned decorative
  // spheres poke through the hands on this oblique facade.
  p.box(0,4.813,.183,2.159,2.159,.231,ink);
  k.sign('반달 시계 문자판',...p.point(0,4.813,.309),2.097,2.097,angle,null,null,true,(g,w,h)=>{
    g.save();g.translate(w/2,h/2);g.scale(w/220,h/220);
    const disc=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fill()};
    disc(109,'#d88839');disc(101,'#512f33');disc(94,'#ffe6b0');
    g.fillStyle='#2f2939';
    for(let i=0;i<60;i++){
      const major=i%5===0;
      g.fillRect(major?-3:-1,-89,major?6:2,major?17:6);g.rotate(Math.PI/30)
    }
    g.rotate(-Math.PI/3);g.fillRect(-5,-52,10,57);g.rotate(Math.PI/2);g.fillRect(-3,-68,6,81);
    disc(9,'#bf4431');g.restore()
  })
}
function badge(k,p,angle,i){
  if(i===52){brassDial(k,p,angle);return}
  p.box(0,4.537,.278,2.698,1.638,.175,ink);
  if(i===53){
    p.box(0,5.38,.325,.949,.462,.175,brass);
    p.box(0,5.35,.427,.662,.306,.088,ink);
    p.box(0,4.504,.378,2.352,1.385,.271,0xc45742);
    p.box(0,4.764,.547,2.357,.659,.143,0xe7995c);
    for(const d of [-1,1]){
      p.box(d*.74,4.473,.648,.163,1.42,.063,wood);
      p.box(d*.74,4.387,.693,.297,.293,.072,cream,true);
      p.box(d*.74,4.387,.749,.186,.184,.059,brass)
    }
  }else{
    p.box(0,4.59,.463,2.553,1.172,.216,0x607481);
    p.box(0,5.163,.473,2.596,.357,.225,cream);
    p.box(-.708,5.412,.426,.463,.23,.214,red);
    p.box(.756,5.166,.601,.482,.269,.097,0xffdf83,true);
    for(const [j,c] of [brass,ink,0x346484,0x222139].entries()){
      const r=.672-j*.134;p.ball(0,4.635,.608+j*.082,r,r,.097,c)
    }
    p.ball(-.117,4.817,.968,.086,.083,.035,cream,true)
  }
}
const red=0xc5463e;
export function stationFront(k,f,line,angle,owns,occupied){
  if(line.x<13680||line.x>13860||line.z<5048||line.z>5104)return false;
  const row=walls.get([f.id,line.x,line.z].join(':'));if(!row)return false;
  const n=row.stores.length,w=line.l/n-.087;
  for(const [j,item] of row.stores.entries()){
    const t=(j+.5)/n,x=line.x+t*line.dx,z=line.z+t*line.dz;
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle),host=railShops.find(v=>v.title===item.name);
    const narrow=row.index<2;
    shop(k,x,z,angle,w,item.seed%12,8,!!host||narrow&&j%2===0||!narrow&&j%3!==1,item);
    if(narrow){
      p.box(0,3.497,.204,w,.291,.418,wood);
      if(row.index===0&&j%2){
        const a=p.point(0,5.379,.184),b=p.point(0,5.298,4.428);
        strand(k,a,b,.68,9,[0xffdfa3,0xf39459,0x95e5d8],.075)
      }
    }
    for(const d of [-1,1])transom(p,d*w*.32,.092,j%2?0xd89964:0xffda91);
    if(host){
      badge(k,p,angle,host.kind);
      const [u,v]=host.door;
      k.stalls.push({x:u,z:v,y:0,kind:host.kind,title:host.title,goods:host.goods,station:host});
      k.pool(u,v,angle,7.46,5.475,0xffad64)
    }else{
      transom(p,0,.092,j%2?0x946357:0x715b6c);
      if(!narrow){
        const u=w*.426;
        strand(k,p.point(-u,3.768,.49),p.point(u,3.768,.49),.276,10,[0xffe3aa,0xffb579],.052);
        for(let i=-1;i<=1;i++)p.box(i*.444,3.673,.327,.423,.294,.237,colours[(item.seed+i+4)%4])
      }
    }
    occupied.push([x,z])
  }
  return true
}
