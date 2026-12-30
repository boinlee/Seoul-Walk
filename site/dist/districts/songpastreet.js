import {face,ink,brass,cream,half} from './streets.js';

// The packed cycleway 196078 bends across the end cap of the wide avenue.
// Its path, kerb and lamps all use one set of surveyed coordinates.
export const stationEdge=[[17562.5,8380.1],[17607.6,8445.8],[17615.4,8482.2],[17612.4,8498.2]];
const {sin,cos,hypot,atan2,PI}=Math;
const blue=0x214757,green=0x236662,honey=0xffcf73;
export function stationPaint(g,x,z,size,paving){
  if(x>17620||z>8502||x+size<17558||z+size<8376)return;
  g.save();
  // Reclaim the apron on the shop side of the bend only. The road on the
  // opposite side carries moving buses and must remain visible.
  g.beginPath();
  for(const a of [[17592,8425],[17608,8446],[17614,8476],[17604,8478],[17598,8449],[17586,8431]])g.lineTo(...a);
  g.closePath();g.fillStyle=paving;g.fill();
  g.beginPath();for(const a of stationEdge)g.lineTo(...a);
  g.lineCap='butt';g.lineJoin='round';g.setLineDash([]);
  for(const [w,c] of [[4.06,paving],[2.87,'#f2daaf'],[2.4,'#b35747']]){
    g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  g.setLineDash([1.23,2.67]);g.lineWidth=.126;g.strokeStyle='#ffdf97';g.stroke();
  g.restore()
}
function cycle(p){
  // Wheel outlines stay crisp when the 128 m road texture is mipmapped.
  const line=(a,b,c,d)=>p.rod([a,.002,b],[c,.002,d],.025,cream);
  for(const u of [-.49,.49]){
    for(let j=0;j<14;j++){
      const a=j*PI/7,b=(j+1)*PI/7;
      line(u+.236*cos(a),.244+.345*sin(a),u+.236*cos(b),.244+.345*sin(b))
    }
  }
  for(const e of [[-.49,.24,-.21,-.28],[-.49,.24,-.05,.24],[-.05,.24,-.255,-.492],
    [-.31,-.492,-.141,-.492],[-.21,-.28,.33,-.28],[.33,-.28,-.05,.24],
    [.49,.24,.25,-.624],[.25,-.624,.443,-.624]])line(...e)
}
export function stationLamps(k,owns){
  for(let i=1;i<stationEdge.length;i++){
    const [x,z]=stationEdge[i-1],[a,b]=stationEdge[i],length=hypot(a-x,b-z),angle=atan2(a-x,b-z);
    if(i>1&&owns(x,z)){
      // Close the outside of the elbow between the two straight kerbs.
      const [u,v]=stationEdge[i-2],previous=atan2(x-u,z-v);
      const mid=(angle+previous)/2,gap=2*1.71*sin((previous-angle)/2);
      const join=face(k,x,z,mid);
      join.box(1.71*cos((previous-angle)/2),.023,0,.47,.085,Math.abs(gap)+.065,0xa6978a);
      join.box(1.5*cos((previous-angle)/2),.072,0,.066,.017,Math.abs(gap),cream)
    }
    const n=Math.round(length/3);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,u=x+(a-x)*t,v=z+(b-z)*t;
      if(!owns(u,v))continue;
      const p=face(k,u,v,angle);
      p.box(1.71,.025,0,.47,.085,length/n-.042,0xa6978a);
      p.box(1.5,.074,0,.062,.017,length/n-.041,cream);
      if(j%2===0){
        p.box(1.73,.082,0,.187,.041,.32,honey,0,0,0,true);
        p.glow(1.73,.1,0,.94,honey)
      }
      if(j%6===3)cycle(p);
      if(i===1&&j<16||j%4!==1||j===n-1)continue;
      for(const s of [-1,1]){
        const d=s*.98;
        p.cyl(1.74,.326,d,.068,.652,blue);
        p.cyl(1.74,.631,d,.083,.174,cream,.083,true);
        p.cyl(1.74,.742,d,.098,.056,brass);
        p.glow(1.74,.676,d,1.19,honey);
        p.wall(1.74,d,.14,.14,.78)
      }
      // Short boxes follow the oblique rail without blocking the adjacent lane.
      for(const v of [-.72,-.24,.24,.72])p.wall(1.74,v,.096,.48,.56);
      for(const h of [.19,.488])p.box(1.74,h,0,.075,.068,1.96,blue);
      p.box(1.74,.535,0,.106,.031,1.96,brass);
      for(let q=-3;q<4;q++)p.box(1.74,.335,.247*q,.047,.3,.034,green);
      k.pool(u,v,angle,4.12,3.72,honey)
    }
  }
}
// A glowing cut-paper skyline and pendant lamps on the blank end wall
// of the light shop. Its front and its neighbour share the same chainage.
export function sunsetWindow(k,{x,z,width,depth,angle}){
  const [a,,b]=face(k,x,z,angle).point(-width/2,0,-depth/2);
  const p=face(k,a,b,angle-half);
  p.box(0,1.91,.056,3.76,3.64,.21,blue);
  p.box(0,1.85,.177,3.41,3.21,.059,0x914e61);
  for(let i=0;i<12;i++)p.box(0,1.213+i*.154,.225,3.37,.159,.052,
    [0xe36742,0xea7447,0xf07f4e,0xf48950,0xfa9755,0xfda35e,0xf69962,0xe88865,0xd97466,0xbe686b,0xa05b70,0x875373][i],0,0,0,true);
  p.ball(.52,2.216,.288,.493,.492,.062,honey,true);
  for(let i=0;i<17;i++){
    const h=.42+.28*cos(i*2.3)+(i===5?.86:0);
    p.box((i-8)*.2,1.17+h/2,.384,.201,h,.054,0x54384f);
    if(i%2===0)p.box((i-8)*.2,1.02+h,.423,.071,.088,.026,cream,0,0,0,true)
  }
  p.sign('해 질 녘   ·   조명',0,.767,.269,3.47,.723,'#234255','#ffedc7',true);
  p.box(0,3.693,.396,4.037,.142,1.075,blue);
  for(const s of [-1,1]){
    p.box(1.789*s,1.94,.198,.091,3.57,.125,brass);
    p.rod([1.495*s,3.614,.777],[1.495*s,3.217,.777],.017,ink);
    p.ball(1.495*s,3.091,.777,.163,.239,.163,cream,true);
    p.glow(1.495*s,3.097,.787,1.81,honey)
  }
  k.pool(a,b,angle,5.2,4.34,honey)
}
