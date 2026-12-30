import * as T from 'three';
import {clay,glazes} from './ceramics.js';

// Paint around the circumference, with two compositions half a turn apart.
// The border and trailing branches meet at the back seam.
function underglaze(canvas,tone,art){
  const g=canvas.getContext('2d');
  const [,base,ink,mid,accent]=glazes[tone],gold='#d59745';
  g.save();g.scale(canvas.width/1200,canvas.height/480);
  g.fillStyle=base;g.fillRect(0,0,1200,480);g.lineCap='round';g.lineJoin='round';
  function oval(x,y,w,h,c,a=0){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill()
  }
  function stroke(c,w,...coords){
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...coords[0]);
    for(const p of coords.slice(1))p.length===2?g.lineTo(...p):g.bezierCurveTo(...p);
    g.stroke()
  }
  for(const [y,w,c] of [[11,9,gold],[23,4,ink],[56,3,mid],[62,2,gold],[404,2,ink],[414,6,gold],[454,5,mid],[468,9,gold]])
    stroke(c,w,[0,y],[1200,y]);
  for(let i=0;i<40;i++){
    const x=i*30;stroke(mid,2,[x,451],[x+15,423],[x+30,451]);
    oval(x+15,442,3.4,8,ink);oval(x+15,39,3.6,5.9,ink);
    stroke(mid,2,[x,32],[x+6,51,x+24,51,x+30,32])
  }
  for(const origin of [0,600,1200]){
    g.save();g.translate(origin,0);
    if(art===0){
      for(let i=0;i<3;i++){
        g.globalAlpha=.23+i*.11;
        stroke(mid,3,[-220,333-i*12],[-150,300,-98,365,-29,333], [27,311,94,321,193,301-i*12])
      }
      g.globalAlpha=1;
      oval(72,164,43,44,accent);oval(82,157,39,41,base);
      stroke(ink,12,[-208,359],[-133,352,-160,289,-84,259],[-55,246,-54,197,-17,195]);
      for(const path of [[[-148,311],[-130,260,-170,167,-102,136]],[[-84,259],[-63,230,15,285,102,218]],[[-71,236],[-60,210,-85,149,-20,123]],[[217,331],[149,300,159,254,188,179]],[[-50,214],[0,163,23,210,35,183]]])
        stroke(ink,4,...path);
      for(const [x,y,r] of [[-134,206,12],[-97,145,18],[-58,182,15],[-27,129,11],[-41,211,23],[-11,193,13],[68,235,16],[94,216,10],[17,250,12],[177,211,18],[172,254,13],[-90,270,15],[-151,277,17]]){
        oval(x+r*1.44,y-r*.67,r*.91,r*.26,mid,-.58);
        for(let i=0;i<5;i++){
          const a=i*1.257;
          oval(x+r*.74*Math.cos(a),y+r*.74*Math.sin(a),r*.681,r*.501,accent,a)
        }
        oval(x,y,r*.35,r*.35,gold);
        for(let i=0;i<5;i++)oval(x+r*.5*Math.cos(i*1.257),y+r*.5*Math.sin(i*1.257),1.6,1.6,ink)
      }
      for(const x of [117,148])stroke(ink,3,[x-15,120-x*.13],[x-4,120-x*.13],[x,127-x*.13],[x+11,117-x*.13])
    }else if(art===1){
      for(const [x,y,r] of [[123,130,24],[-163,348,18],[-92,147,9],[96,310,11],[189,279,12]]){
        for(let i=0;i<3;i++){
          g.globalAlpha=.3+i*.18;stroke(mid,2,[x-r-i*11,y],[x-r*.63,y+11+i*5,x+r*.63,y+11+i*5,x+r+i*11,y])
        }
      }
      g.globalAlpha=1;
      for(const [x,y,a,c] of [[-39,187,-.37,accent],[41,286,2.74,ink]]){
        g.save();g.translate(x,y);g.rotate(a);
        for(const d of [-1,1]){
          oval(-75,d*15,34,11,c,-d*.58);oval(8,d*31,24,9,mid,-d*.61)
        }
        oval(4,0,65,30,c);oval(33,0,18,27,gold);oval(53,-5,5,5,base);oval(54,-5,3,3,ink);
        for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)
          stroke(base,1.82,[j*12-33,12*i-5],[j*12-25,12*i-3,j*12-25,12*i+3,j*12-33,12*i+5]);
        g.restore()
      }
      for(const x of [-149,157])for(let i=-2;i<=2;i++)oval(x+i*10,231+Math.abs(i)*6,8,22,i%2?gold:mid,i*.57)
    }else{
      oval(43,148,35,35,accent);
      for(let i=0;i<3;i++){
        g.globalAlpha=.48+i*.25;
        const y=298+i*25;g.beginPath();g.moveTo(-300,y);
        for(let j=-6;j<=6;j++)g.lineTo(j*46,y-29-101*Math.abs(Math.cos(j*1.26+i*4))*(1-i*.25));
        g.lineTo(300,y);g.closePath();g.fillStyle=i===0?mid:ink;g.fill();
        for(let k=0;k<7;k++)stroke(base,2,[k*63-184,y-10],[k*63-137,y-10])
      }
      g.globalAlpha=1;
      for(let j=-3;j<=3;j++)stroke(gold,2,[j*49-19,363],[j*49+16,363]);
      for(const x of [-120,-65,118]){
        for(let i=0;i<4;i++)stroke(base,4,[x-i*4-8,243+i*14],[x,225+i*14],[x+i*4+8,243+i*14]);
        stroke(base,2,[x,226],[x,307])
      }
    }
    g.restore()
  }
  g.restore()
}
function profile(shape,curve){
  const points=[[.001,0],[.217,0],[.222,.043],[.219,.079]];
  const outline=[
    [[.333,.129],[.47,.317],[.51,.512],[.457,.696],[.304,.851],[.156,.919],[.161,.976],[.181,1]],
    [[.253,.156],[.251,.315],[.344,.561],[.399,.745],[.353,.831],[.124,.927],[.115,.962],[.142,1]],
    [[.275,.102],[.42,.274],[.43,.413],[.363,.567],[.166,.69],[.124,.89],[.147,.957],[.211,1]]
  ][shape];
  const line=new T.SplineCurve(points.slice(2).concat(outline).map(([r,y])=>new T.Vector2(r+(curve-10)*.009*Math.sin(Math.PI*y)**2,y)));
  const profile=[...points.slice(0,2).map(p=>new T.Vector2(...p)),...line.getPoints(42)];
  // Return through a real rim and a recessed inner neck, with a closed base.
  const lip=outline.at(-1)[0];
  profile.push(new T.Vector2(lip-.022,1),new T.Vector2(lip-.034,.977));
  for(let i=profile.length-6;i>=6;i-=2)profile.push(new T.Vector2(profile[i].x-.027,profile[i].y));
  profile.push(new T.Vector2(.001,.119));
  const geo=new T.LatheGeometry(profile,64,-Math.PI),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,Math.min(1,profile[i%profile.length].y));
  return geo
}
export function pottery(group,x,y,z,size,id=10,large=false){
  const canvas=document.createElement('canvas');canvas.width=large?1536:768;canvas.height=large?640:320;
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const material=new T.MeshStandardMaterial({map,roughness:.24,metalness:.045});
  let prev=clay(id);
  underglaze(canvas,prev.tone,prev.art);
  const pot=new T.Mesh(profile(prev.shape,prev.curve),material);
  pot.position.set(x,y,z);pot.scale.setScalar(size);group.add(pot);
  function change(next){
    const spec=clay(next);
    if(spec.shape!==prev.shape||spec.curve!==prev.curve){pot.geometry.dispose();pot.geometry=profile(spec.shape,spec.curve)}
    if(spec.art!==prev.art||spec.tone!==prev.tone){
      underglaze(canvas,spec.tone,spec.art);map.needsUpdate=true
    }
    prev=spec
  }
  return {pot,change}
}
