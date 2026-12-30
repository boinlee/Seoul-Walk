import {composeTriptych} from './triptych.js';
import {skyLamps,lampStops} from './lanternpath.js';
import {lampMark} from './lanternshops.js';

const schemes=[
  ['살구빛','#903d5f','#ffa579','#7c3b51','#512c48','#fff2bd'],
  ['남빛','#252148','#966491','#50416a','#232244','#ffde99'],
  ['비취빛','#124055','#66b4ac','#265d6b','#1a3848','#ffeaab']
];
const title='별동물 등불 엽서';
export const lampFrames=photos=>lampStops.map(name=>photos.filter(p=>p.place?.startsWith(name+' · ')));
export function showLampPrint(kit,photos,panel,grid){
  const rows=lampFrames(photos),count=rows.filter(row=>row.length).length;
  if(!count)return;
  const {el}=kit,summary=el('div','','railSummary');panel.insertBefore(summary,grid);
  if(count<3){
    const next=skyLamps[rows.findIndex(row=>!row.length)];
    summary.append(el('strong',title+'  ·  '+count+' / 3'),el('small',next.name+' 사진을 앨범에 담아 보세요.'));return
  }
  composeTriptych(kit,summary,rows,{
    title,button:'별동물 등불 엽서 만들기',intro:'세 등불이 비추는 골목의 하늘빛을 골라 보세요.',
    preview:'별동물 등불 엽서 미리보기',names:lampStops,short:skyLamps.map(e=>e.short),
    label:'북아현 → 충정로',file:'북아현-등불길',schemes,draw
  })
}

function draw(cv,frames,index){
  const g=cv.getContext('2d'),[,top,bottom,hill,night,gold]=schemes[index],rice='#fff2d8';
  const rect=(x,y,w,h,c,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
  const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  const type=(s,x,y,size,c,max,align='center')=>{
    g.fillStyle=c;g.font='bold '+size+'px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
    g.textAlign=align;g.fillText(s,x,y,max)
  };
  const sky=g.createLinearGradient(0,0,0,990);sky.addColorStop(0,top);sky.addColorStop(1,bottom);
  rect(0,0,1920,1170,sky);
  for(let i=0;i<190;i++)circle(i*2371%1920,i*i*127%913,i%9?1.55:3.6,rice);
  circle(1602,162,82,gold);circle(1575,138,75,top);
  for(const side of [-1,1]){
    g.save();if(side<0){g.translate(1920,0);g.scale(-1,1)}
    let last;
    for(let j=0;j<20;j++){
      const x=j*31,y=103-((x-228)/32)**2;
      if(last){g.strokeStyle=night;g.lineWidth=4;g.beginPath();g.moveTo(...last);g.lineTo(x,y);g.stroke()}
      last=[x,y];
      if(j%3===0)continue;
      const offset=j%3===1?58:25;
      rect(x-1.6,y,3.2,offset,night);rect(x-11,y+offset-4,22,9,night,3);
      rect(x-16,y+offset,32,42,j%2?gold:'#ff8a81',14);
      rect(x-9,y+offset+40,18,6,night);rect(x-2,y+offset+46,4,16,gold)
    }
    g.restore()
  }
  for(const layer of [0,1])for(let i=-1;i<=56;i++){
    const x=37*i+layer*18,y=892+layer*110+Math.sin(i*.3)*60-(i*i*3%61);
    rect(x,y,38,1170-y,layer?night:hill);
    for(let a=0;a<2;a++)for(let j=0;j<4;j++)if((i+i*a+j*7)%5<2)rect(x+6+a*14,y+8+j*13,7,7,gold)
  }
  type('북아현   ·   경기대로9길   ·   충정로',960,91,29,gold,630);
  type('별동물 등불길',960,190,83,rice,710);
  for(let i=0;i<3;i++){
    const {img}=frames[i],x=346+614*i,y=i===1?652:606;
    g.save();g.translate(x,y);g.rotate((i-1)*.045);
    rect(-282,-281,580,615,night+'80',19);rect(-290,-294,580,615,rice,19);
    rect(-268,-265,536,439,night,9);
    // Preserve the full photo, including the map credit and vertical shots.
    const fit=Math.min(526/img.naturalWidth,427/img.naturalHeight);
    const w=img.naturalWidth*fit,h=img.naturalHeight*fit;
    g.drawImage(img,-w/2,-45-h/2,w,h);
    type(skyLamps[i].name,0,238,39,night,494);
    type(skyLamps[i].view,0,282,25,hill,491);
    g.translate(-69,-367);lampMark(g,138,138,i,false);g.restore()
  }
  rect(0,1054,1920,116,night);rect(56,1066,1808,2,gold);
  type('노을 산책 서울',59,1134,33,rice,405,'left');
  type('달토끼      ✦      단풍여우      ✦      구름고래',960,1131,28,gold,650);
  type('© OpenStreetMap contributors · ODbL',1860,1131,22,rice,504,'right')
}
