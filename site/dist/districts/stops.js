import {boardAt} from './busway.js';
import {MeshLambertMaterial} from 'three';
// Small instanced fittings following the OSM public transport nodes. The
// painted strip on each timetable is decorative, never a live route number.
import {face,iron,cream,wood} from './streets.js';
import {lineDistance,obstructed} from './geography.js';

const blue=0x26569b,mint=0x14605f,gold=0xffc55c,black=0x253347;
function busSymbol(p,u,y,v){
  p.box(u,y,v,.467,.367,.025,cream);
  p.box(u,y+.017,v+.022,.398,.153,.022,blue);
  p.box(u,y+.133,v+.021,.18,.037,.017,blue);
  for(const d of [-1,1]){
    p.box(u+.135*d,y-.196,v,.081,.085,.026,cream);
    p.box(u+.156*d,y-.116,v+.021,.046,.041,.021,blue)
  }
}
function post(k,stop){
  const {x,z,angle,name,type}=stop,metro=type===2;
  const p=face(k,x,z,angle+Math.PI/2);
  p.cyl(0,.119,0,.218,.236,black,.181);
  p.cyl(0,1.697,0,.083,3.23,black);
  p.box(0,1.34,0,.526,1.326,.16,iron);
  p.box(0,2.719,0,.751,1.351,.207,metro?mint:blue);
  p.box(0,3.431,0,.797,.083,.257,metro?gold:cream,0,0,0,true);
  for(const s of [-1,1]){
    const q=face(k,x,z,angle+s*Math.PI/2);
    q.box(0,1.352,.09,.458,1.239,.029,cream);
    if(metro){
      q.sign(stop.station||'지하철',0,3.12,.116,.693,.352,'#125b5e','#fffadb');
      q.sign(name,0,2.622,.116,.603,.625,'#ffce62','#213546');
      q.sign('출구',0,2.216,.116,.628,.261,'#125b5e','#fffadb')
    }else{
      busSymbol(q,0,3.071,.116);
      const split=name.replaceAll('.','·');
      const n=Math.ceil(split.length/Math.ceil(split.length/4));
      const lines=[];for(let i=0;i<split.length;i+=n)lines.push(split.slice(i,i+n));
      q.sign(lines.join('\n'),0,2.491,.118,.716,.704,'#26569b','#fffae4')
    }
    const colors=metro?[mint,0xdd8757,blue]:[blue,0x458979,0xc95b48];
    for(let j=0;j<3;j++){
      const y=1.773-j*.361;
      q.box(0,y,.115,.376,.056,.018,colors[j]);
      for(let n=0;n<3;n++)q.box(-.025,y-.082-.061*n,.116,.307,.021,.023,0x817370)
    }
  }
  const local=boardAt(stop);
  if(local){
    const q=face(k,x,z,local.exit[2]);
    q.box(0,3.765,0,1.694,.533,.172,black);
    for(const s of [-1,1])q.sign('01  노을버스',0,3.77,.094*s,1.605,.436,'#16417a','#ffdf89',true,s<0?Math.PI:0);
    q.box(0,4.058,0,1.647,.049,.143,0xffbf5a,0,0,0,true);
    q.glow(0,4.073,0,1.83,0xffae50)
  }
  p.wall(0,0,.39,.39,1.78);k.pool(x,z,angle,3.2,3.8,0xfcd397)
}
function pavilion(k,stop){
  const {x,z,angle,name}=stop,p=face(k,x,z,angle);
  const glass=k.stopGlass??=new MeshLambertMaterial({color:0xa0d2d2,transparent:true,opacity:.27,depthWrite:false});
  p.box(0,2.82,0,4.57,.213,1.596,black);
  p.box(0,2.94,0,4.59,.073,1.65,blue);
  p.box(0,2.694,.559,4.186,.062,.141,0xffda91,0,0,0,true);
  for(const s of [-1,1]){
    p.box(0,2.56,s*.708,4.41,.422,.115,blue);
    p.sign(name.replaceAll('.','·'),0,2.556,s*.779,4.21,.376,'#26569b','#fff8d6',false,s<0?Math.PI:0);
    p.box(s*2.114,1.388,-.607,.122,2.77,.133,black);
    p.box(s*2.114,1.33,.572,.124,2.65,.14,black);
    p.box(s*2.114,1.42,0,.041,2.105,1.121,0xffffff,0,0,0,glass);
    p.box(s*2.114,1.263,0,.062,.085,1.152,blue);
    p.rod([s*2.114,2.17,-.607],[s*2.114,2.674,.11],.049,iron);
    p.wall(s*2.11,0,.13,1.236,2.6)
  }
  p.box(0,1.34,-.614,4.188,2.266,.046,0xffffff,0,0,0,glass);
  for(let i=-1;i<=1;i++)p.box(1.024*i,1.337,-.619,.061,2.573,.071,black);
  for(const y of [.964,1.052])p.box(0,y,-.61,4.17,.042,.071,cream);
  for(let i=0;i<3;i++)p.box(-.474,.478,-.279+.144*i,2.84,.103,.136,wood);
  for(const u of [-1.67,-.464,.73])p.box(u,.245,-.127,.071,.475,.425,iron);
  p.box(1.518,1.371,-.56,.949,1.835,.102,black);
  p.box(1.518,1.371,-.488,.819,1.708,.051,0xffe6ba,0,0,0,true);
  busSymbol(p,1.518,1.916,-.433);
  for(let j=0;j<4;j++){
    const y=1.449-j*.229;
    p.box(1.518,y,-.44,.673,.063,.031,j%2?mint:blue);
    for(let i=0;i<5;i++)p.box(1.254+.13*i,y,-.417,.049,.054,.023,cream)
  }
  p.wall(0,-.376,4.26,.669,2.6);k.pool(x,z,angle,7.1,5.1,0xffc98b)
}

function signal(k,x,z,a){
  const p=face(k,x,z,a),light=0x65ffbd;
  p.cyl(0,1.586,0,.078,3.172,iron);p.cyl(0,.173,0,.159,.347,black,.119);
  p.box(0,2.678,.082,.511,1.017,.241,black);
  p.box(0,3.218,.166,.581,.063,.59,black);
  for(const y of [2.433,2.918])p.rod([0,y,.185],[0,y,.224],.21,0x222739);
  p.ball(.016,2.557,.244,.045,.048,.017,light,true);
  for(const [u,v,w,h] of [[.01,.09,-.026,-.025],[-.02,-.012,-.12,-.121],[-.026,-.016,.087,-.127],[-.004,.07,-.12,.013],[.004,.069,.108,.002]])
    p.rod([u,2.44+v,.247],[w,2.44+h,.247],.021,light,true);
  p.glow(0,2.44,.27,1.263,light);
  p.wall(0,0,.173,.173,1.8)
}
export function roadsideTransit(k,items,owns,features,roads,occupied){
  for(const s of items){
    if(s.parts)continue;
    const {x,z,type}=s;
    occupied.push([x,z]);
    if(type===1)for(const u of [-1.78,1.78])occupied.push([x+u*Math.cos(s.angle),z-u*Math.sin(s.angle)]);
    if(owns(x,z))type===1?pavilion(k,s):post(k,s)
  }
  for(const s of items){
    if(!s.signal)continue;
    for(const t of [-1,1]){
      const a=t===1?s.parts[0]:s.parts.at(-1),dx=t*a.dx/a.l,dz=t*a.dz/a.l;
      const [px,pz]=t===1?s.path[0]:s.path.at(-1);
      for(const side of [1,-1]){
        const x=px-dz*2.784*side,z=pz+dx*2.784*side;
        // The busier kerb at the theatre turns across the west post.
        if(s.authored&&t===1&&side===1)continue;
        if(obstructed(features,x,z)||occupied.some(([u,v])=>Math.hypot(u-x,v-z)<2.43))continue;
        if(roads.some(r=>lineDistance(x,z,r.line)<r.f.width/2+.35))continue;
        if(owns(x,z))signal(k,x,z,Math.atan2(dx,dz));
        occupied.push([x,z]);break
      }
    }
  }
}
