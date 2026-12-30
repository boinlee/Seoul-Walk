import {samil,eveningPaper} from './samil.js';
import {face,canopy,cream,iron,brass,planter} from './streets.js';
import {crossingLights} from './plazalights.js';
const teal=0x1b5153,red=0xb83d33,oak=0x804330,night=0x382434;
const shelves=[
  ['산책','영화','가을','서울','여행','꽃길'],
  ['골목','사진','커피','음악','노을','주말']
];
function paperRack(p,side){
  const colors=[0xffbd56,0x359d95,0xe2646e,0x7282c1,0xffebbf,0xa1ba71];
  for(let row=0;row<3;row++){
    const y=.757+row*.516;
    for(let i=0;i<3;i++){
      const x=side*1.873+(i-1)*.541,c=(i+row*2+(side>0?3:0))%6;
      p.box(x,y,1.039,.48,.549,.131,colors[c],0,-.154);
      p.sign(shelves[Number(side>0)][c],x,y+.157,1.101,.466,.172,colors[c],'#372738');
      p.ball(x-.066,y-.034,1.132,.131,.116,.015,cream);
      p.box(x+.069,y-.085,1.149,.211,.142,.021,c%2?red:teal);
      for(let j=0;j<3;j++)p.box(x,y-.187+j*.024,1.162,.344,.012,.022,night)
    }
    p.box(side*1.873,y-.228,1.013,1.77,.081,.418,oak);
    p.box(side*1.873,y-.141,1.239,1.77,.033,.023,brass)
  }
}
function stand(k,x,z){
  const p=face(k,x,z,-Math.PI/2);
  p.box(0,1.58,0,5.89,3.16,1.89,teal);
  p.box(0,1.455,.937,5.69,2.092,.079,night);
  p.box(0,1.599,.991,1.752,1.674,.041,0xffcf88,0,0,0,true);
  p.box(0,.714,1.027,1.826,.667,.201,oak);
  p.box(0,1.044,1.073,1.951,.098,.405,brass);
  p.sign('오늘의 석간',0,.751,1.142,1.678,.432,'#9d3732','#fff0bf',true);
  for(let i=0;i<5;i++)p.box(-.401,1.131+i*.073,1.093,.837,.065,.265,i%2?0xccaf87:cream);
  p.cyl(.451,1.296,1.119,.147,.368,red,.198);
  for(const s of [-1,1]){
    paperRack(p,s);
    for(const u of [s*.926,s*2.84])p.box(u,1.47,.998,.101,2.188,.131,brass);
    p.sign('호외',s*2.529,2.951,1.056,.623,.566,'#ba3429','#ffeab8',true);
    p.sign('잡지  ·  신문',s*2.955,1.761,0,1.744,.535,'#164047','#fff0dc',true,s*Math.PI/2);
    p.ball(s*2.714,2.353,1.323,.115,.119,.096,cream,true);
    p.glow(s*2.714,2.353,1.333,1.63,0xff9e47);
    planter(p,s*3.21,.456,.341,s>0?0xf09d8c:0xffb45c)
  }
  p.box(0,2.931,.98,5.783,.782,.14,teal);
  p.sign('삼일대로   저녁신문',0,2.942,1.064,4.219,.623,'#184347','#ffe0a2',true);
  canopy(p,0,2.597,.981,5.78,red,.718,17);p.shade(0,5.8,1.815);
  p.box(0,3.447,0,6.196,.182,2.514,iron);
  p.box(0,3.546,0,6.282,.043,2.597,brass);
  p.cyl(0,3.935,0,.177,.694,teal);
  p.rod([0,4.355,-.16],[0,4.355,.169],.723,teal);
  p.rod([0,4.355,.179],[0,4.355,.213],.62,cream,true);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    p.box(.514*Math.sin(a),4.355+.514*Math.cos(a),.226,.041,.114,.031,teal,0,0,-a)
  }
  p.rod([0,4.355,.239],[-.252,4.569,.239],.038,teal);
  p.rod([0,4.355,.245],[.337,4.658,.245],.031,red);
  k.pool(x-1.457,z,0,5.7,7.4,0xffb475)
}
export function paperCorner(k,owns){
  const [x,z]=eveningPaper.target;
  if(owns(x,z))stand(k,x,z);
  for(const i of [0,3,5])crossingLights(k,owns,[samil[i],samil[i+1]],2.375)
}
export function cornerPaint(g,x,z,w,pattern){
  if(x>7768||x+w<7710||z>2671||z+w<2584)return;
  g.save();g.lineJoin='round';g.lineCap='round';g.setLineDash([]);
  for(const path of [samil.slice(1,4),samil.slice(4,6),samil.slice(6,9)]){
    g.beginPath();for(const p of path)g.lineTo(...p);
    g.strokeStyle='#eeb673';g.lineWidth=3.44;g.stroke();
    g.strokeStyle=pattern;g.lineWidth=3.08;g.stroke()
  }
  g.restore()
}
