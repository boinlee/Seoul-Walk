import {creekClear} from './creekpath.js';
import {inFrame} from './ilgam.js';
// Lakeside and stream banks follow mapped water polygons. Do not put fences on
// the artificial cut at a tile edge, on a bridge, or across an approach path.
import {lakesidePath} from './lakewalk.js';
import {face,iron,wood,strand} from './streets.js';
import {segments,lineDistance,contains,size} from './geography.js';

export function promenade(k,features,owns,X,Z,width,rand){
  const roads=features.filter(f=>f.kind==='r');
  const near=(x,z)=>roads.some(f=>x>=f.x1-.7&&x<=f.x2+.7&&z>=f.z1-.7&&z<=f.z2+.7&&f.lines.some(s=>lineDistance(x,z,s)<f.width/2+.45));
  for(const f of features)if(f.kind==='a'){
    // A low rim and garden lanterns edge the shallow Mirror Pond.
    if(f.cx>12457&&f.cx<12461&&f.cz>5075&&f.cz<5079)continue;
    const lines=segments(f.p,true),sign=Math.sign(lines.reduce((a,s)=>a+s.x*s.dz-s.dx*s.z,0));
    for(const s of lines){
      if(s.dx===0&&s.x%size===0||s.dz===0&&s.z%size===0)continue;
      if(Math.min(s.x,s.x+s.dx)>X+width+2||Math.min(s.z,s.z+s.dz)>Z+width+2||Math.max(s.x,s.x+s.dx)<X-2||Math.max(s.z,s.z+s.dz)<Z-2)continue;
      const nx=sign*s.dz/s.l,nz=-sign*s.dx/s.l;
      const n=Math.ceil(s.l/2.72),w=s.l/n;
      for(let j=0;j<n;j++){
        const u=(j+.5)/n,x=s.x+s.dx*u+nx*.26,z=s.z+s.dz*u+nz*.26;
        if(!owns(x,z)||near(x,z))continue;
        const p=face(k,x,z,Math.atan2(nx,nz));
        const creek=x>6810&&x<13500&&z>2190&&z<3140;
        p.box(0,.039,0,w+.06,.221,.53,0xb69e89);
        if(creek){
          for(let l=0;l<5;l++){
            const r=rand(.19,.39);p.ball(rand(-w*.5,w*.5),.071,rand(-.52,.21),r,.56*r,.91*r,l%2?0x9a8980:0x887d77)
          }
        }else{
          p.box(-w*.5,.514,0,.12,1.014,.121,iron);
          p.box(-w*.5,.997,0,.17,.14,.167,0xffda85,0,0,0,true);
          for(let y of [.38,.68,.95])p.box(0,y,0,w+.077,y>.9?.094:.041,.106,y>.9?wood:iron)
        }
        if(lakesidePath(x,z)||f.id===155000080){
          strand(k,p.point(-w/2,.922,.108),p.point(w/2,.922,.108),.287,5,[0xffae69,0xffedbe,0xff9ba5],.049);
          if(j%2===1)p.glow(-w/2,.995,.121,1.294,0xffbd66)
        }
        if(j%4===0||n<4){
          const h=rand(.23,.53);
          for(let m=-3;m<=3;m++){
            const x=m*.16,y=rand(.51,1.51)*h,z=.37+rand(-.13,.18);
            p.rod([x,.063,z],[x+.123,y,z+.072],.022,0x898443);
            p.ball(x+.13,y,z+.074,.064,.123,.051,m%3===0?0xfbeabd:0xeab28a)
          }
        }
        const a=x+nx*1.34,b=z+nz*1.34;
        if(j%5===1&&!creekClear(a,b)&&!inFrame(a,b)&&!near(a,b)&&!contains(f,a,b)){
          if(j%10===1)k.lamp(a,b);
          else{
            for(let i=-2;i<=2;i++)p.box(.025,.505,1.48+i*.116,2.17,.08,.1,wood);
            for(const v of [-.84,.84])p.box(v,.225,1.48,.11,.474,.525,iron)
          }
        }
      }
    }
  }
}
