import * as T from 'three';

// One instanced strip of small enamel chevrons. Sample them once per walk
// from the destination backwards so they stay put as the camera rotates.
function paint(draw){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const g=canvas.getContext('2d');g.lineJoin='round';g.lineCap='round';
  draw(g);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  return texture
}
export function footlights(scene){
  const mark=paint(g=>{
    g.beginPath();g.moveTo(64,15);g.lineTo(118,72);g.lineTo(103,97);g.lineTo(64,68);
    g.lineTo(25,97);g.lineTo(10,72);g.closePath();
    g.strokeStyle='#8b4731';g.lineWidth=13;g.stroke();g.strokeStyle='#fff6c3';g.lineWidth=9;g.stroke();
    g.fillStyle='#ffac38';g.fill()
  });
  const pin=paint(g=>{
    g.beginPath();g.moveTo(64,120);
    g.bezierCurveTo(54,106,19,82,19,53);g.arc(64,53,45,Math.PI,2*Math.PI);
    g.bezierCurveTo(109,82,74,106,64,120);g.closePath();
    g.fillStyle='#ae403b';g.strokeStyle='#ffe9ac';g.lineWidth=6;g.fill();g.stroke();
    g.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,r=i%2?12:26;g.lineTo(64+r*Math.sin(a),53-r*Math.cos(a))
    }
    g.fillStyle='#fff2bd';g.fill()
  });
  const path=new T.InstancedMesh(new T.PlaneGeometry(1.04,1.31).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:mark,transparent:true,depthWrite:false,opacity:.91}),32);
  path.frustumCulled=false;path.count=0;
  const flag=new T.Sprite(new T.SpriteMaterial({map:pin,depthWrite:false}));
  const group=new T.Group();scene.add(group);group.add(flag,path);
  const shape=new T.Object3D(),samples=[];
  let active,activeSpan,renderedStep,lastStep;
  function setup(route,plaza){
    active=route;activeSpan=plaza;renderedStep=undefined;samples.length=0;
    const {points,remaining}=route;
    // On inter-district walks only stamp the local crossing or bridge.
    const end=plaza?.end??points.length-1;
    for(let i=end,d=remaining[end]+1.86;i>(plaza?.start??0);i--){
      const [a,b]=points[i-1],[x,z]=points[i],yaw=Math.atan2(a-x,b-z);
      for(;d<remaining[i-1];d+=2.83){
        const t=(d-remaining[i])/(remaining[i-1]-remaining[i]);
        shape.position.set(x+(a-x)*t,.087,z+(b-z)*t);
        shape.rotation.y=yaw;shape.updateMatrix();
        samples.push({i,d,matrix:shape.matrix.clone()})
      }
    }
  }
  return {
    update(route,step,pos,t,hidden,plaza){
      group.visible=!!(route?.local||plaza)&&!hidden;
      if(!group.visible)return;
      if(route!==active||activeSpan!==plaza)setup(route,plaza);
      flag.visible=!!route.local||plaza.end===route.points.length-1;
      const [x,z]=route.points.at(-1);
      const dist=Math.hypot(x-pos.x,z-pos.z),size=Math.min(2.46,.85+dist*.048);
      flag.scale.setScalar(size);flag.position.set(x,1.87+size*.42+.11*Math.sin(t*3),z);
      const [a,b]=route.points[step],remaining=route.remaining[step]+Math.hypot(a-pos.x,b-pos.z);
      // Refresh only when the visible span changes.
      const index=Math.floor((remaining-(plaza?route.remaining[plaza.end]:0)-1.86-.78)/2.83);
      if(renderedStep===index&&lastStep===step)return;
      lastStep=step;
      renderedStep=index;path.count=0;
      for(let j=Math.min(index,samples.length-1);j>=0&&path.count<32;j--){
        const sample=samples[j];
        if(sample.i>=step)path.setMatrixAt(path.count++,sample.matrix)
      }
      path.instanceMatrix.needsUpdate=true
    },
    dispose(){
      group.removeFromParent();mark.dispose();pin.dispose();path.dispose();
      path.material.dispose();path.geometry.dispose();flag.material.dispose()
    }
  }
}
