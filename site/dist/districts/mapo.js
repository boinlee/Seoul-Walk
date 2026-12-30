// Record shops in Sangsu, independents along Dongmak-ro and a tea counter
// on the approach to Sogang Bridge. Stock follows the order of the street.
import {shop,lantern} from './streetlife.js';
import {face,iron,cream,brass,wood,ink,blade,strand,storefront} from './streets.js';
const vendors=new Map([[929,[12,'상수 노을 레코드']],[1473,[13,'강바람 다실']]]);
export function mapoDoor(f){
  const b=f.booth;
  if(b?.mapo&&vendors.has(b.metres))return [b.x+1.86*Math.sin(b.angle),b.z+1.86*Math.cos(b.angle)]
}
function tea(p,w,name,i){
  const teal=0x2f5854,red=0x943834;
  p.box(0,1.62,-.016,w,3.29,.18,teal);
  storefront(p,wood);
  p.box(0,2.926,.122,w-.15,.871,.171,wood);
  p.sign(name,0,2.937,.238,w-.264,.719,'#214443','#ffefb2',true);
  blade(p,'찻\n집',w*.41,3.56,.65,1.55,'#943c34','#ffd79a');
  p.shade(0,w,1.01);
  for(let j=0;j<w/.18;j++){
    const u=-w/2+.09+j*.18;
    p.rod([u,3.65,-.02],[u,3.393,.95],.098,iron);
    p.rod([u,3.393,.95],[u,3.393,.97],.052,brass)
  }
  for(const side of [-1,1]){
    const u=w*.303*side;
    p.box(u,1.424,.117,w*.332,1.997,.086,0xfbc27e,0,0,0,true);
    for(let j=-2;j<=2;j++)p.box(u+.41*j,1.393,.194,.042,2.03,.037,wood);
    for(let j=0;j<2;j++){
      const y=.776+j*.684;
      p.box(u,y,.321,w*.336,.082,.436,wood);
      for(let a=-1;a<=1;a++){
        const h=u+a*.552,c=[cream,0x86ab99,0xe88662][(i+j+a+1)%3];
        if(a===0){
          p.ball(h,y+.241,.37,.204,.166,.184,c);
          p.cyl(h,y+.39,.37,.113,.065,teal);
          p.ball(h,y+.447,.369,.049,.044,.048,brass);
          p.rod([h+.131,y+.2,.37],[h+.291,y+.361,.37],.042,c);
          for(let l=0;l<7;l++){
            const at=t=>[h-.164-.109*Math.sin(t*Math.PI/7),y+.241+.121*Math.cos(t*Math.PI/7),.37];
            p.rod(at(l),at(l+1),.018,wood)
          }
        }else{
          p.cyl(h,y+.14,.36,.083,.168,c,.137);
          p.cyl(h,y+.229,.36,.122,.01,0x753f36);
          p.cyl(h,y+.068,.36,.174,.031,c)
        }
      }
    }
    p.box(u,2.3,.255,w*.346,.313,.134,i%2?teal:red);
    lantern(p,side*(w*.426),2.264,.671,i%2?0xff8751:0xffce87)
  }
}
export function mapoShop(k,f){
  const {x,z,width:w,angle,index:i,metres:m}=f.booth;
  const vendor=vendors.get(m),p=face(k,x,z,angle),n=m===929?0:(i*7+Math.floor(i/12))%12;
  if(m===1473||m>1170&&i%5===2){
    tea(p,w,vendor?.[1]||['서강 찻집','다향','여울 다원','해질녘 차','숲의 다실'][Math.floor(i/5)%5],i);
    k.pool(x,z,angle,7,7,0xff9a67)
  }else{
    const stock={n,seed:i%21,place:'상수',name:vendor?.[1]||'',
      blade:['음반','기타','레코드','제과','서점','문구','의류','수선','꽃집','그림','사진','극장'][n]};
    const roots=['상수','해질녘','물결','당인리','모퉁이','청록','새벽','무화과','산책','밤섬','한낮','강변'];
    if(!stock.name)stock.name=roots[(Math.floor(i/12)+n*3)%12]+' '+['레코드','악기점','음반사','크림빵','헌책방','문구점','옷가게','양장점','꽃집','화실','필름','소극장'][n];
    stock.caption=['한정 음반','기타 수리','오늘의 곡','단팥빵','독립 출판','엽서 세트','여름옷','옷 수선','꽃다발','작은 전시','필름 현상','저녁 상영'][n];
    shop(k,x,z,angle,w,n,7,true,stock);
    if(n<3||m===929){
      // A vinyl blade sign, grooved on both faces, and a shelf of sleeves.
      const u=-w*.388;
      p.box(u,3.97,.747,.085,.083,1.5,ink);
      for(const s of [-1,1]){
        const disc=(r,d,col,lit=false)=>p.rod([u,3.88,.884],[u+s*d,3.88,.884],r,col,lit);
        disc(.788,.064,0xff7f88,true);disc(.731,.072,0x292539);
        disc(.514,.083,0x575266);disc(.489,.092,0x292539);
        disc(.291,.104,0x73d9cd,true);disc(.055,.115,cream)
      }
      p.glow(u,3.77,.894,2.78,0xff2977)
    }
  }
  if(vendor){
    const [a,b]=mapoDoor(f);
    k.stalls.push({x:a,z:b,y:0,kind:vendor[0],title:vendor[1]})
  }
  if(m<1110||i%3===0)strand(k,p.point(-w/2,4.918,.536),p.point(w/2,4.918,.536),.49,12,[0xffb85d,cream,m<1110?0xff8ab5:0x91edff],.062)
}
