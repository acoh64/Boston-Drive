// Original in-game plate. Dimensions in mm within each plate's local frame.
const W=304.8,H=152.4
function dies(T){
 // Condensed stamped capitals. Right and left strokes have the same weight
 // even when drawn in a browser without a condensed font installed.
 function path(data,hole=false){
  const p=hole?new T.Path():new T.Shape()
  for(let i=0;i<data.length;i++){
   const q=data[i]
   if(q.length===4)p.quadraticCurveTo(...q)
   else if(i)p.lineTo(...q)
   else p.moveTo(...q)
  }
  p.closePath();return p
 }
 function counter(lo,hi){
  return path([[8,lo],[19.8,lo],[27,lo,27,lo+7],[27,hi-7],[27,hi,19.8,hi],[8,hi]],true)
 }
 const B=path([[0,0],[0,76],[19.5,76],[35,76,35,60],[35,48],[35,41,29.5,38],[35,35,35,28],[35,16],[35,0,19.5,0]])
 B.holes.push(counter(8,34),counter(42,68))
 const C=path([[35,23],[35,16],[35,0,19.7,0],[15.5,0],[0,0,0,16],[0,60],[0,76,15.5,76],[19.7,76],[35,76,35,60],[35,53],[27,53],[27,60],[27,68,19.5,68],[15.5,68],[8,68,8,60],[8,16],[8,8,15.5,8],[19.5,8],[27,8,27,16],[27,23]])
 const h=path([[0,0],[0,76],[8,76],[8,42],[27,42],[27,76],[35,76],[35,0],[27,0],[27,34],[8,34],[8,0]])
 const E=path([[0,0],[0,76],[34,76],[34,68],[8,68],[8,42],[29,42],[29,34],[8,34],[8,8],[34,8],[34,0]])
 const R=path([[0,0],[0,76],[19.5,76],[35,76,35,60],[35,49],[35,36,24,34.5],[36,0],[27.4,0],[15.7,34],[8,34],[8,0]])
 R.holes.push(counter(42,68))
 const F=path([[0,0],[0,76],[34,76],[34,68],[8,68],[8,42],[30,42],[30,34],[8,34],[8,0]])
 return [B,C,h,E,R,F]
}
function artwork(T,letters,rear,high){
 const cv=document.createElement('canvas'),w=high?1536:1024
 cv.width=w;cv.height=w/2
 const c=cv.getContext('2d'),k=w/W
 c.setTransform(k,0,0,k,w*.5,w*.25)
 const paint=c.createLinearGradient(0,-76,0,76)
 paint.addColorStop(0,'#d7dadd');paint.addColorStop(.15,'#f5f6f2')
 paint.addColorStop(.7,'#f2f4f1');paint.addColorStop(1,'#dadcd9')
 c.fillStyle=paint;c.fillRect(-W/2,-H/2,W,H)
 const blue='#164982'
 function label(txt,x,y,width,font,color=blue){
  c.save();c.font=font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.translate(x,y);c.scale(width/c.measureText(txt).width,1)
  c.fillText(txt,0,0);c.restore()
 }
 label('Massachusetts',0,-55.9,155,'bold 22px "Times New Roman",serif')
 label('The Spirit of America',0,55,152,'italic bold 16px "Times New Roman",serif')
 label('NOV',-122.5,-55.6,26,'bold 11px Arial,sans-serif')
 if(rear){
  c.save();c.translate(122.5,-55.5);c.rotate(-.018)
  c.fillStyle='#143f32';c.fillRect(-15.2,-10.65,30.4,21.3)
  c.fillStyle='#88cf7c';c.fillRect(-14.7,-10.15,29.4,20.3)
  label('27',0,1.94,16,'bold 14px Arial,sans-serif','#17291f')
  label('MASS',0,-6.76,11,'bold 3.55px Arial,sans-serif','#17291f')
  c.restore()
 }
 for(const x of [-88.9,88.9])for(const y of [-60.3,60.3]){
  c.beginPath();c.moveTo(x-3.85,y);c.lineTo(x+3.85,y)
  c.lineCap='round';c.strokeStyle='#b0b1aa';c.lineWidth=8;c.stroke()
  c.strokeStyle='#353634';c.lineWidth=6.4;c.stroke()
 }
 for(let i=0;i<letters.length;i++){
  const pts=letters[i].extractPoints(10)
  c.save();c.translate((i-2.5)*43-17.5,38);c.scale(1,-1)
  c.beginPath()
  for(const p of [pts.shape,...pts.holes]){
   for(let j=0;j<p.length;j++)j?c.lineTo(p[j].x,p[j].y):c.moveTo(p[j].x,p[j].y)
   c.closePath()
  }
  c.shadowColor='rgba(35,14,17,.38)';c.shadowBlur=.65*k;c.shadowOffsetY=1.05*k
  c.fillStyle='#b9001e';c.fill('evenodd')
  c.restore()
 }
 const map=new T.CanvasTexture(cv)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=high?8:4
 return map
}
function geometry(T,letters,high){
 const pos=[],colors=[],uv=[],color=new T.Color()
 function vertex(v,tone){
  pos.push(...v);color.set(tone??0xffffff);colors.push(color.r,color.g,color.b)
  if(tone==null)uv.push(.5+v[0]/W,.5+v[1]/H)
  else uv.push(.95,.5)
 }
 function tri(a,b,c,tone){vertex(a,tone);vertex(b,tone);vertex(c,tone)}
 function profile(w,h,r,z){
  const loop=[],n=high?6:3
  for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
   const a=(j+i/n)*Math.PI/2
   loop.push([(j===0||j===3?1:-1)*(w/2-r)+r*Math.cos(a),(j<2?1:-1)*(h/2-r)+r*Math.sin(a),z])
  }
  return loop
 }
 function band(a,b,col){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   tri(a[i],a[j],b[i],col);tri(b[i],a[j],b[j],col)
  }
  return b
 }
 function cap(a,c,col,invert=false){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   tri(c,a[invert?j:i],a[invert?i:j],col)
  }
 }
 // Tapered ABS mounting plinth, graphite surround, rolled alloy lip.
 let edge=profile(282,119,8,-25)
 cap(edge,[0,0,-25],0x22262a,true)
 for(const [w,h,r,z,col] of [
  [289,127,8,-6.5,0x23272a],[310,158,10,-5.5,0x151a1e],
  [313,161,11,-3.9,0x33383d],[313,161,11,.8,0x202427],
  [311,159,10,2.15,0x585c5f],[305,153,8,2.15,0x171b1d],
  [303,151,7,1.56,0xb7bcc0],[301,149,6.5,.14,0x717982],
  [299,147,6,0,0xc9cacc]
 ])edge=band(edge,profile(w,h,r,z),col)
 cap(edge,[0,0,0])
 for(const x of [-88.9,88.9])for(const y of [-60.3,60.3]){
  const rim=(r,z,n)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n),z])
  const n=high?16:8
  let a=rim(6.1,0,n)
  a=band(a,rim(5.85,1.3,n),0x727b82)
  band(a,rim(4,1.4,n),0xc6c7c5)
  a=band(rim(4.52,1.36,6),rim(4.52,3.51,6),0x858988)
  a=band(a,rim(3.77,4.1,6),0xd9dada)
  cap(a,[x,y,4.1],0x9fa5a8)
  for(const axis of [0,1]){
   const dx=axis?.52:2.7,dy=axis?2.7:.52,z=4.25
   const p=[x-dx,y-dy,z],q=[x+dx,y+dy,z]
   tri(p,[x+dx,y-dy,z],q,0x252626);tri(p,q,[x-dx,y+dy,z],0x252626)
  }
 }
 if(high)for(let i=0;i<letters.length;i++){
  const g=new T.ExtrudeGeometry(letters[i],{curveSegments:7,depth:.92,bevelEnabled:true,bevelSegments:2,bevelThickness:.46,bevelSize:.32})
  const p=g.getAttribute('position')
  for(let j=0;j<p.count;j++)vertex([p.getX(j)+(i-2.5)*43-17.5,p.getY(j)-38,p.getZ(j)+.1],0xc0001e)
  g.dispose()
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.scale(.001,.001,.001);g.computeVertexNormals()
 return g
}
export function addPlates(T,root,mode='game'){
 const high=mode==='tour',letters=dies(T),g=geometry(T,letters,high)
 let hatch
 if(high)root.traverse(o=>{if(o.userData.joint==='H')hatch=o})
 function mount(rear){
  const map=artwork(T,letters,rear,high)
  const m=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.415,metalness:.095})
  m.name='BCHERF | reflective enamel'
  const plate=new T.Mesh(g,m)
  plate.name='BCHERF '+(rear?'rear':'front')
  plate.userData=rear?{assembly:'body',hinge:'H'}:{assembly:'body'}
  plate.position.set(0,rear?.952:.605,rear?2.276:-2.274)
  plate.rotation.order='YXZ'
  plate.rotation.y=rear?0:Math.PI
  plate.rotation.x=rear?-.232:-.073
  if(high){
   plate.position.applyAxisAngle(new T.Vector3(0,1,0),Math.PI/2)
   plate.rotation.y+=Math.PI/2
  }
  root.add(plate)
  if(rear&&hatch)hatch.attach(plate)
  return plate
 }
 return {front:mount(false),rear:mount(true)}
}
