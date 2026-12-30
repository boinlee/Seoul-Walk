import {brass,iron,cream,wood,ink,face,strand,blade} from './streets.js';
import {clothCrossings as marks} from './clothwalk.js';

const dyes=[0x4c979b,0xf56775,0xffb14d,0x9e78bf,0xf1cabb,0x444e89,0xffd992,0x4cac96];
const panels=[0x203955,0x762742,0x1b4e50,0x583458];
const paper=['#172d4e','#70223d','#123e43','#4d2c51'];
const neon=['#ffde92','#ffceb9','#8fffe6','#f4d3ff'];
function hanger(p,u,col,dress){
  p.rod([u,2.22,.205],[u,2.057,.205],.014,brass);
  for(const s of [-1,1]){
    p.rod([u,2.059,.205],[u+s*.337,1.926,.205],.028,wood);
    p.box(u+s*.306,1.761,.204,.235,.391,.087,col,0,0,s*.455);
    p.box(u+s*.366,1.593,.216,.243,.062,.096,cream,0,0,s*.455);
    p.box(u+s*.088,1.844,.294,.048,.283,.025,cream,0,0,-s*.574)
  }
  p.box(u,1.739,.224,.46,.441,.117,col);
  if(dress){
    p.cyl(u,1.151,.127,.364,.809,dress,.207);
    for(let i=-2;i<=2;i++)p.rod([u+i*.082,1.536,.337],[u+i*.128,.776,.489-.035*i*i],.011,cream);
    p.box(u+.111,1.609,.323,.056,.407,.021,0xab2242,0,0,.19)
  }
}
export function clothFront(k,p,w,item){
  const i=item.fabric,palette=panels[i%4],dye=n=>dyes[(i*5+n)%dyes.length];
  p.box(0,1.719,.035,w+.047,3.41,.082,palette);
  p.box(0,1.302,.097,w-.143,1.971,.052,ink);
  p.box(0,1.36,.133,w-.254,1.672,.027,i%2?0x844451:0x526467);
  p.box(0,.421,.215,w-.073,.146,.327,brass);
  p.box(0,2.28,.188,w-.073,.05,.236,0xffe7a5,0,0,0,true);
  const bay=w*.231;
  for(const side of [-1,1]){
    const u=bay*side,index=i+(side>0?1:0);
    if(index%4===0){
      for(let n=0;n<3;n++)hanger(p,u+(n-1)*.618,dye(n),dye(n+3))
    }else if(index%4===1){
      // Passementerie samples on a rail. A contrasting ribbon ties each bolt.
      for(let j=-4;j<=4;j++){
        const x=u+j*.218,h=1.18+.214*Math.sin(j*1.7+i);
        p.cyl(x,.503+h/2,.267,.099,h,dye(j+4));
        p.cyl(x,.537+h,.267,.053,.072,wood);
        p.cyl(x,.873,.267,.105,.078,cream);
        for(let n=0;n<3;n++)p.cyl(x,.63+n*.068,.267,.103,.026,dye(j+5))
      }
    }else if(index%4===2){
      for(let j=0;j<3;j++){
        const y=.513+.547*j;
        p.box(u,y,.237,2*bay-.13,.044,.244,wood);
        for(let n=-3;n<=3;n++){
          const x=u+.281*n;
          p.cyl(x,y+.239,.237,.095,.339,dye(n+3+2*j));
          for(const v of [.067,.406])p.cyl(x,y+v,.237,.119,.054,cream);
          p.cyl(x,y+.242,.237,.096,.046,brass)
        }
      }
    }else{
      // A patchwork window of silk swatches, edged in gold.
      for(let j=0;j<5;j++)for(let n=0;n<4;n++){
        const x=u+(j-2)*.377,y=.771+n*.392;
        p.box(x,y,.194,.363,.374,.05,dye(j+n*3+1));
        p.box(x,y,.227,.193,.193,.036,dye(j+n*3+4),0,0,.785);
        p.ball(x,y,.258,.038,.038,.021,brass,true)
      }
    }
  }
  for(const x of [-w*.485,0,w*.485])p.box(x,1.35,.331,.059,1.944,.078,brass);
  p.sign(item.name,0,2.829,.184,w-.102,.898,paper[i%4],neon[i%4],true);
  p.box(0,3.354,.321,w+.075,.141,.61,palette);
  p.box(0,3.372,.637,w+.071,.046,.031,brass,0,0,0,true);
  for(let j=-2;j<=2;j++){
    const u=j*w*.188;
    p.box(u,3.151,.621,.261,.326,.061,dye(j+2));
    p.box(u,3.141,.658,.104,.104,.028,cream,0,0,.785)
  }
  if(!(i%2))blade(p,item.blade.split('').join('\n'),w*.393,4.71,.662,2.043,paper[i%4],neon[i%4]);
  if(i%3===1)strand(k,p.point(-w*.48,3.555,.68),p.point(w*.48,3.555,.68),.461,11,[cream,0xffab81,0x88f1dc],.064);
  if(i===3||i===7){
    p.sign(i===3?'동대문 원단길':'원단 · 한복 · 자수',0,7.12,.133,w+.22,2.148,paper[i%4],neon[i%4],true);
    for(const h of [6.025,8.223])p.box(0,h,.164,w+.35,.115,.239,brass)
  }
}

// Set the reflectors on the edges of each crossing, following its bends.
export function clothLights(k,owns){
  for(let i=1;i<marks.length;i++){
    const [x,z]=marks[i-1],[a,b]=marks[i];
    const length=Math.hypot(a-x,b-z),n=Math.ceil(length/1.84);
    const p=face(k,x,z,Math.atan2(a-x,b-z));
    for(let j=0;j<n;j++){
      const v=length*(j+.5)/n;
      for(const u of [-2.51,2.51]){
        const [cx,,cz]=p.point(u,0,v);if(!owns(cx,cz))continue;
        p.box(u,.02,v,.217,.036,.62,iron);
        p.box(u,.049,v,.123,.026,.413,u<0?0x64ffce:0xffcf6f,0,0,0,true);
        if(j%2===0)p.glow(u,.096,v,.88,u<0?0x64ffce:0xffcf6f)
      }
    }
  }
}
