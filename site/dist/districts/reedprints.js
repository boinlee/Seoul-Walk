// Three student prints in the recessed bays facing the campus café.
// Paint directly into the street's existing sign atlas, including at night.
import {face,brass,iron,wood,cream} from './streets.js';
const prints=[
  ['물안개를 지나','#125872','#f3c696','#539e99','#28656b','#ffffdd'],
  ['노을을 접어','#81466b','#ffbc79','#cc6962','#5a415f','#ffe192'],
  ['별이 내리는 밤','#20244f','#866199','#5b5183','#262e55','#fff6cc']
];
function block(g,w,h,i){
  g.save();g.scale(w/720,h/360);
  const [,top,bottom,far,near,disc]=prints[i];
  const sky=g.createLinearGradient(0,0,0,267);
  sky.addColorStop(0,top);sky.addColorStop(1,bottom);g.fillStyle=sky;g.fillRect(0,0,720,360);
  function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  function tile(c,...points){
    g.beginPath();g.fillStyle=c;
    for(const [x,y] of points)g.lineTo(x,y);
    g.closePath();g.fill()
  }
  const u=158+211*i;
  for(let j=0;j<97;j++)dot(j*97%720,(j*23+j*j)%147,.7+(j%5)*.34,disc);
  dot(u,128,72,disc);
  if(i===2)dot(u-27,108,60,'#484071');
  for(let j=0;j<14;j++){
    const x=(j*233+i*115)%720,y=81+(j*87)%117;
    g.fillStyle='#fff0c57c';g.fillRect(x,y,54+j%4*15,3);g.fillRect(x+25,y-5,48,2)
  }
  for(let j=0;j<9;j++){
    const x=j*103-41;
    tile(far,[x-174,261],[x,179+41*Math.sin(j*4.157+i)],[x+109,261])
  }
  for(let j=0;j<42;j++){
    const x=j*18,y=202+(j*81%41)+12*Math.cos(j+i);
    g.fillStyle=near;g.fillRect(x,y,19,267-y);
    g.fillStyle=disc;for(let p=0;p<4;p++)g.fillRect(x+5+(p%2)*7,y+5+Math.floor(p/2)*9,3,4)
  }
  g.fillStyle=top;g.fillRect(0,259,720,101);
  for(let j=0;j<136;j++){
    g.fillStyle=j%3?far:bottom;g.fillRect(j*43%720,261+((j*j+34*j)%97),10+j%19,1.5)
  }
  g.fillStyle=near;g.fillRect(0,267,720,9);
  for(let j=0;j<10;j++){
    const x=16+j*78;g.fillRect(x,275,11,31);
    dot(x+5,263,3,disc);g.fillRect(x-6,304,24,3)
  }
  function crane(x,y,s,r){
    g.save();g.translate(x,y);g.scale(s,s);g.rotate(r);
    tile('#ffb789',[-12,11],[9,-12],[70,-90],[42,6]);
    tile('#ffdeb3',[-125,-35],[14,11],[27,48]);
    tile('#ff9175',[14,11],[27,48],[68,8]);
    tile('#fffbe4',[14,11],[68,8],[97,-65]);
    tile('#ffa55f',[97,-65],[87,-41],[133,-31]);
    tile('#fff7e1',[-81,-101],[-36,-2],[21,12]);
    tile('#f3d1ae',[-81,-101],[12,-23],[21,12]);g.restore()
  }
  crane(i?249:465,142,1.07,-.105+i*.08);
  crane(i?454:302,169,.45,-.264);crane(i?105:602,94,.34,.021);
  for(let j=0;j<56;j++){
    const x=j*91%727,y=316+24*Math.sin(j*.516+i),h=16+j%13;
    tile(near,[x-15,360],[x,y],[x+7,360]);dot(x,y-h*.46,3.3,j%2?disc:bottom)
  }
  g.restore()
}
export function reedPrint(k,x,z,angle,w,i){
  const p=face(k,x,z,angle);
  p.box(0,1.98,.006,w,3.86,.153,iron);
  p.box(0,2.06,.087,w-.153,3.4,.086,brass);
  k.sign('행당 판화 '+i,...p.point(0,2.06,.14),w-.309,3.26,angle,null,null,false,(g,a,b)=>block(g,a,b,i));
  p.box(0,.312,.154,2.638,.491,.145,wood);
  p.sign(prints[i][0],0,.312,.23,2.523,.402,'#283f4b','#ffebbd',true);
  p.box(0,3.942,.174,w+.148,.124,.571,wood);
  p.box(0,3.855,.358,w-.31,.045,.052,cream,0,0,0,true);
  for(const side of [-1,1]){
    const u=side*(w/2-.04);
    p.box(u,1.965,.109,.135,3.936,.234,wood);
    p.glow(u,3.792,.298,1.36,0xffc377)
  }
  p.shade(0,w,.47,.262)
}
