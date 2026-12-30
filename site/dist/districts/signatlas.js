// A texture belongs to one streamed block. Turn vertical panels sideways and
// pair small menu boards to keep their original aspect ratios without blank
// columns. Padding and half-texel UV insets isolate adjacent signs.
const pad=4;
export function dimensions(width,height,side,compact=true){
  const small=compact&&Math.max(width,height)<=1.38;
  const long=small?side/2-pad:side;
  const short=Math.max(small?40:width>height?60:64,Math.round(long*Math.min(width,height)/Math.max(width,height)));
  return width>height?[long,short]:[short,long]
}
export function layout(entries,side,limit=2048){
  const stride=side+2*pad,lanes=Math.floor(limit/stride);
  if(!Number.isInteger(lanes)||side<64||lanes<1)throw RangeError('Sign exceeds texture limit');
  const rows=[],small=[];
  for(const b of entries){
    const h=Math.min(b.w,b.h)+2*pad;
    const long=Math.max(b.w,b.h);
    if(!(long<=side&&h>2*pad))throw RangeError('Invalid sign size');
    if(long<=side/2-pad)small.push({b,h});
    else rows.push({parts:[b],h})
  }
  small.sort((a,b)=>b.h-a.h);
  for(let i=0;i<small.length;i+=2)rows.push({h:small[i].h,parts:small.slice(i,i+2).map(q=>q.b)});
  rows.sort((a,b)=>b.h-a.h);
  const sheets=[];
  while(rows.length){
    let best;
    for(let n=1;n<=Math.min(lanes,rows.length);n++){
      const tops=Array(n).fill(0),places=[];
      for(const row of rows){
        const y=Math.min(...tops),column=tops.indexOf(y);
        if(y+row.h>limit)break;
        places.push([column*stride,y]);tops[column]+=row.h
      }
      const height=Math.max(...tops),width=stride*n;
      if(!best||places.length>best.places.length||
          places.length===best.places.length&&width*height<best.width*best.height)best={width,height,places}
    }
    const parts=[];
    let width=0;
    for(const [i,row] of rows.splice(0,best.places.length).entries()){
      const [x,y]=best.places[i];
      for(const [j,b] of row.parts.entries()){
        b.left=x+pad+j*stride/2;b.top=y+pad;
        width=Math.max(width,b.left+Math.max(b.w,b.h)+pad);
        parts.push(b)
      }
    }
    sheets.push({parts,width,height:best.height})
  }
  return sheets
}

export function addSignSheets(T,group,signs,size){
  function draw(ctx,b){
    const {left,top,w,h}=b;
    ctx.save();
    if(w<h){ctx.translate(left+h,top);ctx.rotate(Math.PI/2)}
    else ctx.translate(left,top);
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    b.paint(ctx,w,h);
    ctx.restore()
  }
  for(const sheet of layout(signs.values(),size)){
    const {width,height,parts}=sheet;
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d'),pos=[],uv=[],indices=[];
    for(const b of parts){
      draw(ctx,b);
      for(const [x,y,z,w,h,angle] of b.faces){
        const i=pos.length/3,c=Math.cos(angle),s=Math.sin(angle);
        for(const [u,v] of [[0,1],[1,1],[1,0],[0,0]]){
          const dx=(u-.5)*w;
          pos.push(x+c*dx,y+(.5-v)*h,z-s*dx);
          const a=.5+u*(b.w-1),d=.5+v*(b.h-1);
          uv.push((b.left+(b.w<b.h?b.h-d:a))/width,1-(b.top+(b.w<b.h?a:d))/height)
        }
        indices.push(i,i+1,i+2,i,i+2,i+3)
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const panel=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.19}));
    panel.userData.signSheet=true;group.add(panel)
  }
  signs.clear()
}
