// All roofs follow their courtyard or building ring. The three bands of the
// shared map are the clay tiles, the round end caps and the exposed rafters.
import * as T from 'three';

export function roofMap(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const g=canvas.getContext('2d');
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  rect(0,0,256,256,'#342f40');
  for(let i=0;i<8;i++){
    const x=i*32,ridge=g.createLinearGradient(x,0,x+32,0);
    for(const [at,c] of [[0,'#494558'],[.28,'#3f3e50'],[.35,'#6a6a81'],[.47,'#888598'],[.63,'#534e60'],[.75,'#353746'],[1,'#494558']])ridge.addColorStop(at,c);
    rect(x,0,32,129,ridge);
    for(let j=0;j<4;j++){
      rect(x,j*32,32,3,'#2e29497a');rect(x,j*32+28,32,2,'#dacccc4e')
    }
    for(const [r,col] of [[15,'#292839'],[13,'#9b9194'],[11,'#494359'],[7,'#817985'],[4,'#544e5e']]){
      g.beginPath();g.arc(x+16,146,r,0,Math.PI*2);g.fillStyle=col;g.fill()
    }
    rect(x,164,32,92,'#684032');rect(x+6,164,18,92,'#c98052');
    rect(x+8,164,3,92,'#e9b77d');rect(x+21,164,5,92,'#874333')
  }
  rect(0,168,256,6,'#462d30');rect(0,175,256,3,'#f0b178');
  return canvas
}

const white=new T.Color(0xffffff);
export function eaves(lines,h,court,batch,tri){
  if(!lines.length)return;
  const winding=Math.sign(lines.reduce((a,s)=>a+s.x*s.dz-s.dx*s.z,0))*(court?-1:1);
  const corners=lines.map((s,i)=>{
    const t=lines[(i+lines.length-1)%lines.length];
    const x=s.dz/s.l+t.dz/t.l,z=-s.dx/s.l-t.dx/t.l;
    // Limit the mitre on acute corners and short returns.
    const r=winding*Math.min(.78,s.l*.6,t.l*.6)/Math.max(1,(x*x+z*z)*.5);
    return [x*r,z*r]
  });
  function band(a,b,c,d,u,v,top,bottom){
    tri(batch,white,a,b,c,[u,top],[v,top],[v,bottom]);
    tri(batch,white,c,d,a,[v,bottom],[u,bottom],[u,top])
  }
  for(const [i,s] of lines.entries()){
    const [ax,az]=corners[i],[bx,bz]=corners[(i+1)%lines.length];
    const n=s.l<2?1:s.l<5?2:4,repeat=Math.max(1,Math.round(s.l/.204))/8;
    let prev;
    for(let j=0;j<=n;j++){
      const t=j/n,x=s.x+t*s.dx,z=s.z+t*s.dz;
      const X=x+ax+(bx-ax)*t,Z=z+az+(bz-az)*t,y=h-.22+.24*(2*t-1)**4;
      const edge=[[x,h+.52,z],[X,y,Z],[X,y-.164,Z],[x,h-.181,z]];
      if(prev){
        const u=repeat*(j-1)/n,v=repeat*t;
        band(prev[0],edge[0],edge[1],prev[1],u,v,.994,.501);
        band(prev[1],edge[1],edge[2],prev[2],u,v,.493,.365);
        band(prev[2],edge[2],edge[3],prev[3],u,v,.352,.008)
      }
      prev=edge
    }
  }
}

export function paperHouse(walls,lights){
  const g=walls.getContext('2d'),e=lights.getContext('2d');
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  for(let j=0;j<2;j++){
    const y=j*128;
    rect(0,y,256,128,'#f3d9b7');
    rect(0,y,256,12,'#553334');rect(0,y+7,256,3,'#a8613c');
    const shade=g.createLinearGradient(0,y+12,0,y+39);
    shade.addColorStop(0,'#78332da1');shade.addColorStop(1,'#92382100');
    rect(0,y+12,256,30,shade);
    for(let i=0;i<2;i++){
      const x=i*128;
      rect(x,y,10,110,'#6a3f33');rect(x+1,y,3,110,'#ac6036');
      rect(x+14,y+21,110,79,'#4f3031');rect(x+15,y+23,108,4,'#bc7645');
      for(let k=0;k<4;k++){
        const u=x+18+26*k,b=y+29,lit=i!==j||k<2;
        const gradient=g.createLinearGradient(u,b,u+20,b+65);
        gradient.addColorStop(0,lit?'#af6755':'#605663');gradient.addColorStop(1,lit?'#ffda98':'#d7aa99');
        rect(u,b,23,63,gradient);
        if(lit){e.fillStyle=i?'#ffc27c':'#ffac58';e.fillRect(u,b,23,63)}
        for(let v=1;v<=3;v++){
          const dx=u+6*v-1.5;
          rect(dx,b,1.45,63,'#684037');e.clearRect(dx,b,1.45,63)
        }
        for(const dy of [6,12,18,32,45,51,57]){
          rect(u,b+dy,23,1.56,'#593735');e.clearRect(u,b+dy,23,1.56)
        }
        rect(u,b+65,23,3,'#965334')
      }
      rect(x+10,y+99,118,4,'#b5683d');rect(x+10,y+103,118,7,'#65382e')
    }
    rect(0,y+110,256,18,'#796464');
    for(let a=0;a<2;a++)for(let b=-1;b<8;b++){
      const x=32*b+a*16;
      rect(x,y+111+9*a,31,8,['#bc9e86','#b39280','#927d74','#b79780'][(a+b+4)%4]);
      rect(x,y+111+9*a,31,1,'#dfb798')
    }
  }
}
