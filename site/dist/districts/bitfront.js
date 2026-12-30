// Small illuminated mosaics above the real walking line. The neighbours
// share a canopy but the shop emblems are legible from both approaches.
import {supply,riverStands} from './yongsanwalk.js';
import {face,iron,brass,cream,ink,strand} from './streets.js';
import {shop,cart} from './streetlife.js';
const mosaics={
  yarn:['...aa...','..baab..','.acccca.','acaaacaa','aaacaaac','.acaaac.','..aaab.a'],
  book:['...c....','aaa.aaa.','accaacca','abbaabba','accaacca','aaa.aaa.','...a....'],
  grocery:['....aa..','...ba...','.aa.aa..','acaabaa.','aaaaaaa.','.aaaaa..','..a.a...'],
  flower:['..aaa...','.aacaa..','aacccaa.','.aacaa..','..aaa.b.','.b.a.b..','..bbb...'],
  print:['aaaaaaa.','acccccb.','acbcccb.','acccabb.','acabbbb.','abbbbba.','aaaaaaa.'],
  game:['..bbb...','.bbbbb..','bbcbcbb.','bbbbbbb.','.bbbbb..','..a.a...','.a...a..'],
  radio:['.....c..','....c...','aaaaaaa.','accacba.','acbacba.','aaaccca.','aaaaaaa.'],
  camera:['..aaa...','aaaaaab.','bbcccbb.','bcaaacb.','bcabacb.','bbcccbb.','bbbbbbb.'],
  light:['.....aa.','..aaa.a.','.acaaaa.','acbaaaa.','.aaaa.a.','..aaa.a.','.....aa.']
};
const colors=[0xe6765a,0x318073,0xe34f4b,0xbc5a94,0xd1763f,0x03a8bb,0xe66a42,0xd2a042,0xdf4350];
function emblem(p,f){
  const i=f.kind-55,pattern=mosaics[f.item],tone=colors[i],size=.224;
  p.box(0,4.912,.928,2.318,2.065,.182,ink);
  for(const side of [-1,1]){
    p.box(side*1.082,4.912,1.041,.044,1.947,.055,tone,0,0,0,true);
    p.box(0,4.912+side*.949,1.041,2.22,.051,.055,cream,0,0,0,true);
    p.box(side*.8,4.771,.511,.105,1.996,.876,iron)
  }
  const palette={a:tone,b:i>4?0x6cfafa:0xffc759,c:cream};
  for(const [y,row] of pattern.entries())for(const [x,ch] of [...row].entries()){
    if(ch==='.')continue;
    p.box((x-3)*size,4.912+(3-y)*size,1.053,.205,.208,.073,palette[ch],0,0,0,true)
  }
  for(const d of [-1,1]){
    const u=f.w*.443*d;
    p.box(u,3.55,.694,.14,2.022,.834,ink);
    for(const side of [-1,1])p.sign(f.stock.blade.split('').join('\n'),u+side*.078,3.55,.694,.77,1.94,'#252743',i%2?'#99ffdf':'#ffbf87',true,side*Math.PI/2);
    p.ball(u,2.448,.695,.095,.097,.095,brass,true);
    p.glow(u,2.471,.695,1.277,tone)
  }
}
const neighbours=new Map([
  [353,['밤샘 수리점','radio','수리']],[354,['주파수 음반점','record','음반',0]],
  [421,['저녁 회로실','board','부품']],[82,['오르막 다방','coffee','커피']]
]);
export function hillFront(k,f){
  const m=supply.get(f.booth.index);
  if(!m){
    const {x,z,angle,width,index}=f.booth,alt=neighbours.get(index);
    if(!alt)return false;
    const [name,item,blade,n]=alt;
    shop(k,x,z,angle,width,index%12,5,true,{name,item,blade,caption:blade,seed:index%71,n,yongsan:true});
    return true
  }
  const {x,z,angle,w,stock,kind,title,goods,door}=m,p=face(k,x,z,angle);
  shop(k,x,z,angle,w,kind%12,5,true,stock);
  emblem(p,m);
  const u=w*.473;
  strand(k,p.point(-u,3.725,.948),p.point(u,3.725,.948),.28,17,[cream,colors[kind-55],0xffbb61],.058);
  for(const d of [-1,1])p.rod([d*u,3.594,.06],[d*u,3.728,.958],.034,iron);
  k.stalls.push({x:door[0],z:door[1],y:0,kind,title,goods,hillside:m});
  return true
}

export function standLights(k,owns,occupied){
  for(const q of riverStands){
    const {x,z,angle,title}=q;if(!owns(x,z))continue;
    cart(k,x,z,angle,q.cart,q);occupied.push([x,z]);
    const p=face(k,x,z,angle),tone=[0xff9751,0xffcd49,0xff8fa3][q.kind-64];
    p.box(0,3.082,0,2.963,.806,.137,ink);
    for(const d of [-1,1]){
      p.sign(title,0,3.084,.082*d,2.833,.682,'#244051','#fff5b3',true,d<0?Math.PI:0);
      p.cyl(d*1.586,1.873,0,.032,3.726,iron);
      p.ball(d*1.586,3.786,0,.106,.116,.106,cream,true);
      p.glow(d*1.586,3.786,0,1.681,tone);
      for(const u of [1.189,1.357])p.cyl(d*u,2.761,0,.023,.615,brass)
    }
    strand(k,p.point(-1.585,3.72,0),p.point(1.585,3.72,0),.133,13,[cream,tone],.052);
    for(const u of [-1.712,1.712]){
      for(let i=0;i<3;i++)p.ball(u,2.124+i*.475,0,.17,.194,.17,i%2?cream:tone,true);
      p.rod([u,2.098,0],[u,3.212,0],.014,brass)
    }
  }
}
