// The same two-sided enamel ribbon projects over the awning on the approach
// from Sinchon and on the walk back from Ahyeon. Use the block's sign atlas.
import {brass,cream,half} from './streets.js';

function bow(g,w,h){
  g.save();g.scale(w/300,h/200);g.translate(150,83);
  g.lineJoin='round';g.lineCap='round';
  function ink(fill,stroke,width=5){
    g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=width;g.stroke()
  }
  for(const side of [-1,1]){
    g.save();g.scale(side,1);
    g.beginPath();g.moveTo(2,5);
    g.bezierCurveTo(12,39,22,91,88,105);g.lineTo(81,73);g.lineTo(116,62);
    g.quadraticCurveTo(57,50,31,-2);g.closePath();ink('#c23969','#ffe59e',6);
    const silk=g.createLinearGradient(18,0,132,19);
    for(const [x,c] of [[0,'#f0557f'],[.49,'#ffb7b1'],[.73,'#ff7996'],[1,'#d7436d']])silk.addColorStop(x,c);
    g.beginPath();g.moveTo(6,0);g.bezierCurveTo(52,-47,118,-97,134,-55);
    g.bezierCurveTo(154,-4,144,73,97,60);g.quadraticCurveTo(45,43,6,10);
    g.closePath();ink(silk,'#fff5c9',7);
    g.beginPath();g.moveTo(24,6);g.bezierCurveTo(62,16,105,-17,122,-4);
    g.bezierCurveTo(149,25,121,76,75,46);g.closePath();ink('#8e2f58','#fd81a2',4);
    g.beginPath();g.moveTo(46,-17);g.quadraticCurveTo(118,-78,120,-43);g.strokeStyle='#ffe5c9';g.lineWidth=5;g.stroke();
    g.restore()
  }
  for(let i=0;i<5;i++){
    g.beginPath();g.ellipse(0,-19,15,21,0,0,Math.PI*2);ink('#fff5df','#f9a98a',2);g.rotate(Math.PI*.4)
  }
  g.beginPath();g.arc(0,0,13,0,Math.PI*2);ink('#ffb541','#ffdd78',4);g.restore()
}

export function pearFront(k,p,w,angle){
  const pink=0xe6718c,plum=0x883954;
  const blossom=(u,y,v,r,c)=>{
    for(let j=0;j<5;j++){
      const a=j*2*Math.PI/5;
      k.bud(...p.point(u+.64*r*Math.sin(a),y+.64*r*Math.cos(a),v),.51*r,.53*r,.38*r,c,true)
    }
    k.bud(...p.point(u,y,v+r*.23),.44*r,.44*r,.37*r,0xffad44,true)
  };
  // Carved pink pelmet with brass piping, scalloped lace and pearl lamps.
  p.box(0,2.47,.61,w+.05,.14,.94,plum);
  for(let i=-8;i<=8;i++){
    const x=i*w/17;
    p.box(x,2.497,.643,w/17,.112,.945,i%2?0xffe6c2:pink,0,.117);
    p.ball(x,2.39,1.078,w/33,.155,.074,i%2?cream:0xffa3ac,true);
    p.ball(x,2.271,1.12,.038,.038,.038,0xffdf84,true)
  }
  p.box(0,2.49,1.104,w+.05,.036,.031,brass,0,0,0,true);
  p.box(0,2.956,.282,w-.085,.88,.062,plum);
  p.sign('배꽃 리본 가게',0,2.956,.324,3.916,.788,'#82314f','#ffedbc',true);
  for(const s of [-1,1]){
    for(const j of [-1,0,1])blossom(s*(2.323+.27*j),2.95-j*.13,.39,j?.119:.223,j?0xffa0ac:cream);
    const x=s*(w/2-.136);
    p.box(x,1.14,.311,.229,2.28,.23,plum);
    for(let i=0;i<5;i++){
      const y=.326+i*.42;
      p.ball(x,y,.456,.052,.052,.052,cream,true);
      if(i%2)p.glow(x,y,.471,.64,0xff8c5b)
    }
    // Twining pear branches frame the nameboard without covering the text.
    let prev=[s*.18,3.9,.54];
    for(let i=1;i<=13;i++){
      const u=s*(.16+i*.2),y=3.945-.34*Math.sin(i*Math.PI/12),v=.51+Math.sin(i)*.06;
      p.rod(prev,[u,y,v],.027,brass);prev=[u,y,v];
      k.bud(...p.point(u,y+.085,v),.145,.131,.099,i%2?0x518677:0x72a16f);
      if(i>3&&i%2===0)blossom(u,y+.132,v+.092,i===10?.199:.142,i%4?cream:0xffaaa0)
    }
  }
  // Brass bracket, enamel edges and two outward faces on the perpendicular sign.
  const u=-w*.403;
  p.rod([u,4.61,.12],[u,4.61,2.21],.063,brass);
  p.rod([u,4.13,.13],[u,4.61,.773],.039,brass);
  p.ball(u,4.61,2.224,.109,.109,.109,cream,true);
  for(const side of [-1,1]){
    p.rod([u,4.59,1.37+side*.484],[u,4.14,1.37+side*.484],.02,brass);
    k.sign('나리의 배꽃 매듭',...p.point(u+side*.052,3.749,1.37),2.029,1.353,angle+side*half,null,null,true,bow)
  }
  k.sign('나리의 배꽃 매듭',...p.point(0,4.088,.687),2.29,1.526,angle,null,null,true,bow);
  p.glow(0,4.129,.746,1.31,0xff7991);p.glow(u,3.756,1.506,1.79,0xff95a9);
  p.shade(u,.27,2.35)
}
