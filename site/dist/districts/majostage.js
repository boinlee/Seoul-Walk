import * as T from 'three';
import {diary} from '../journey.js';
import {stage,actOf} from './majopath.js';
import {panorama} from './majoart.js';
import {paintedModel} from './waterfront.js';
import {ink,brass,cream,blade} from './streets.js';

const {PI,sin,cos}=Math;
const gold=0xffca58,berry=0xc11d44,red=0xea3951,blue=0x1a405b,teal=0x008b88;
function star(p,x,y,z,r,c){
  const path=new T.Shape();
  for(let j=0;j<10;j++){
    const a=j*PI/5,b=r*(j%2?.495:1);
    path[j?'lineTo':'moveTo'](sin(a)*b,cos(a)*b)
  }
  path.closePath();p.add(new T.ExtrudeGeometry(path,{depth:.043,bevelEnabled:false}),c,x,y,z,true)
}
function flyer(p){
  // The two strings, tied through the canopy, carry a little paper boat.
  for(const d of [-1,1]){
    p.tube([d*.73,.45,0],[d*.547,-.91,0],.015,cream,true);
    p.tube([d*.63,1.5,0],[d*.63,2.95,-.42],.009,cream,true)
  }
  const paper=0xfff0d2;
  for(const d of [-1,1]){
    const x=d*.228;
    for(const [y,z,w,h,c] of [[.195,0,.148,.392,paper],[.19,.081,.076,.299,0xff9b98]]){
      p.add(new T.SphereGeometry(1,12,10).scale(w,h,.087).rotateZ(-d*.224),c,x,y,z,true)
    }
  }
  p.oval(0,-.33,0,.54,.491,.245,paper,true);
  for(const d of [-1,1]){
    p.oval(d*.182,-.277,.237,.049,.072,.036,ink,true);
    p.oval(d*.175,-.256,.27,.019,.024,.012,cream,true);
    p.oval(d*.337,-.403,.191,.106,.064,.032,0xff9681,true);
    p.tube([0,-.43,.239],[d*.065,-.487,.23],.017,ink,true)
  }
  p.oval(0,-.413,.255,.048,.032,.022,0xe06463,true);
  p.oval(.249,.134,.158,.215,.081,.095,red,true);
  p.oval(.254,.194,.131,.148,.096,.072,berry,true);
  p.oval(.308,.289,.124,.042,.05,.041,gold,true);
  p.oval(0,-.829,0,.51,.151,.18,teal,true);
  p.box(.444,-.801,.212,.346,.114,.08,0x49cdbe,true,0,.436);
  for(const d of [-1,1])p.oval(.364*d,-.942,.304,.123,.137,.074,paper,true);
  for(const [coords,z,c] of [
    [[[-.989,-.807],[-.426,-1.397],[.382,-1.397],[.988,-.807],[0,-1]],.219,0xf58041],
    [[[-.712,-.93],[0,-1.397],[.76,-.925],[0,-1.06]],.262,0xffc456],
    [[[-.446,-1.397],[0,-1.04],[0,-1.397]],.276,0xffac45]
  ]){
    const path=new T.Shape(coords.map(([x,y])=>new T.Vector2(x,y)));
    p.add(new T.ExtrudeGeometry(path,{depth:.022,bevelEnabled:false}),c,0,0,z,true)
  }
  star(p,0,-1.188,.325,.148,cream);
  // The canopy is folded from alternating sections of coloured card.
  for(let j=0;j<12;j++){
    const a=j*PI/6,b=a+PI/6;
    const layer=new T.SphereGeometry(.954,4,9,a,PI/6+.002,0,2.085);
    p.add(layer.scale(1,1,.59),j%2?0xffbe62:0xda3d58,0,1.163,0,true);
    p.oval(-.812*cos((a+b)/2),.71,.476*sin((a+b)/2),.218,.178,.123,j%2?0xffe7ac:0xff7362,true)
  }
  p.oval(0,2.103,0,.14,.087,.091,gold,true);
  star(p,0,1.28,.568,.391,0xffebad)
}
function windKey(p){
  p.ring(.235,0,0,.209,.055,gold,true);
  p.ring(-.235,0,0,.209,.055,gold,true);
  p.oval(0,0,0,.132,.132,.08,brass,true)
}
function clouds(p){
  for(const d of [-1,1]){
    const x=d*2.783;
    for(let n=-2;n<=2;n++)p.oval(x+.33*n,d*.68-.051*n*n,0,.374,.313-.044*n*n,.082,0xffefcd,true);
    for(const [dx,y,r] of [[.142,.612,.163],[-.46,-.627,.198],[.55,-.458,.124]])star(p,x+dx,d*.68+y,.07,r,gold);
  }
}
function actPanel(){
  // One texture, three theatrical flats. Change the UV offset, never
  // reallocate a map (or repaint the sky) on a turn of the key.
  const sheet=document.createElement('canvas');sheet.width=896;sheet.height=3*448;
  const g=sheet.getContext('2d');
  for(let i=0;i<3;i++){panorama(g,896,448,i);g.translate(0,448)}
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.repeat.y=1/3;
  const screen=new T.Mesh(new T.PlaneGeometry(8.74,4.37),new T.MeshBasicMaterial({map}));
  screen.position.set(0,2.862,.201);return screen
}
export function theatre(k,p,angle){
  k.feature=stage.key;
  const group=new T.Group();
  group.rotation.y=angle;group.position.set(...p.point(0,0,0));k.group.add(group);
  const backdrop=actPanel(),boat=paintedModel(flyer),key=paintedModel(windKey),mist=paintedModel(clouds);
  group.add(backdrop,boat,key,mist);key.position.set(0,.484,1.172);
  p.box(0,2.984,.044,12.64,5.968,.201,blue);
  p.box(0,2.873,.153,9.2,4.74,.056,brass);
  for(const d of [-1,1]){
    const u=d*5.334;
    p.box(u,2.711,.262,1.85,5.324,.29,0x682234);
    for(let n=-2;n<=2;n++){
      const x=d*(4.034+n*.18);
      p.rod([x,5.012,.774],[x+d*.31,2.165,.68],.171,n%2?berry:red,true);
      p.rod([x+d*.31,2.165,.68],[x,.782,.82],.171,n%2?berry:red,true)
    }
    p.box(d*4.31,2.183,.892,.881,.134,.117,gold,0,0,0,true);
    p.ball(d*3.97,2.137,1.005,.113,.122,.064,cream,true);
    p.rod([d*3.97,2.118,1],[d*3.844,1.792,1],.025,brass,true);
    p.cyl(d*3.844,1.731,1,.086,.211,gold,.039,true);
    for(const a of [4.651,6.072]){
      p.rod([d*a,.514,.55],[d*a,5.298,.55],.122,brass);
      for(const y of [.72,4.838])p.cyl(d*a,y,.55,.18,.312,cream,.16)
    }
    p.box(u,2.059,.452,1.194,2.424,.103,brass);
    p.sign(d<0?'마\n조\n로':'극\n장',u,2.061,.511,1.023,2.278,'#13444f','#fff1b7',true);
    p.ball(u,3.953,.531,.343,.444,.26,0xffd57a,true);p.glow(u,3.953,.842,2.23);
    for(const y of [3.494,4.41])p.cyl(u,y,.53,.218,.112,ink);
    p.box(u,.722,.566,1.752,.152,.834,brass)
  }
  p.box(0,.411,.529,9.671,.824,1.093,0x532234);
  p.box(0,5.384,.494,12.721,.95,1.059,0x63223e);
  for(let j=-5;j<=5;j++){
    p.ball(j*.824,4.958,.623,.576,.406,.188,0xffb550,true);
    p.ball(j*.824,5.045,.72,.569,.413,.181,j%2?red:berry,true)
  }
  for(const [y,w] of [[.151,9.8],[.842,9.88],[4.983,12.8],[5.861,12.8]]){
    p.box(0,y,.618,w,.097,1.09,brass);
    p.box(0,y,1.167,w,.033,.045,gold,0,0,0,true)
  }
  p.sign('마조로 종이극장',0,5.423,1.041,5.55,.724,'#702036','#ffedb0',true);
  for(const d of [-1,1]){
    p.sign(d===1?'서울 여행':'달토끼의',d*1.836,.468,1.086,1.812,.478,'#63213c','#ffe89e',true);
    for(let j=0;j<9;j++){
      const x=d*(3.14+j*.348);
      p.ball(x,5.432,1.087,.091,.091,.073,cream,true);
      if(j%2===0)p.glow(x,5.432,1.2,.952,gold)
    }
    for(let j=0;j<12;j++)p.ball(d*(.742+j*.339),.461,1.088,.054,.054,.044,gold,true)
  }
  blade(p,'종\n이\n극\n장',-6.042,3.839,.775,2.028,'#98253d','#ffedac');
  p.shade(0,12.72,1.228);
  for(let i=-5;i<=5;i++)p.wall(i*1.102,.427,1.08,.91,5);
  for(const u of [-3,0,3]){
    const [x,,z]=p.point(u,0,1.62);k.pool(x,z,angle,5.42,6.6,0xffac60)
  }
  k.tick(t=>{
    const age=Math.min(1,Math.max(0,(t-(k.showtime?.start??-8))/1.12));
    const act=k.showtime?.act??actOf(diary),jump=sin(age*PI);
    backdrop.material.map.offset.y=(2-act)/3;
    key.rotation.z=-2*PI*(1-(1-age)**3);
    const a=t*.666+act*1.8;
    boat.position.set(.906*sin(a),2.446+.104*cos(1.56*a)+.238*jump,.879);
    boat.scale.setScalar(.922);boat.rotation.z=.079*sin(a*1.935)+jump*.205;
    mist.position.set(.286*cos(a),2.541+.084*sin(a*2),.416)
  })
}
