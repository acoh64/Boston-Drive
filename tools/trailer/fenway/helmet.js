import {T,PI,cos,sin,min,max,tau,v,group,material,add,oval,sweep,paint,cord,navy,bone} from './model.js'
import data from './profile.json' with {type:'json'}

function face(parent){
 const geo=new T.BufferGeometry()
 const read=(name,Type)=>new Type(Uint8Array.fromBase64(data[name]).buffer)
 const p=read('position',Int16Array),rgb=read('color',Uint8Array),f=read('faces',Uint16Array)
 const colors=[]
 for(let i=0;i<rgb.length;i+=3){
  const c=new T.Color().setRGB(rgb[i]/255,rgb[i+1]/255,rgb[i+2]/255,T.SRGBColorSpace)
  colors.push(c.r,c.g,c.b)
 }
 const tri=[]
 for(let i=0;i<f.length;i+=4)tri.push(f[i],f[i+1],f[i+2],f[i],f[i+2],f[i+3])
 geo.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(p,q=>q*.00001),3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(tri);geo.computeVertexNormals()
 add(parent,geo,material(0xffffff,{vertexColors:true}),'Profile')
 for(const s of [-1,1]){
  oval(parent,0x9b8270,[s*.031,0,.081],[.0127,.0126,.0125])
  oval(parent,0x31201c,[s*.034,-.002,.092],[.0059,.0059,.0025])
  cord(parent,0x42291e,[[s*.016,.014,.104],[s*.033,.019,.1],[s*.052,.014,.086]],.0039)
 }
 // The head tracks the pitch while the shoulders rotate underneath.
 // Skin the base of the neck to the collar, leaving the jaw rigid.
 const low=[]
 const position=geo.getAttribute('position')
 for(let i=0;i<position.count;i++){
  const q=v().fromBufferAttribute(position,i)
  const top=-.06-.059*min(1,max(0,(q.z-.009)/.061))
  if(q.y>=top)continue
  const u=min(1,(top-q.y)/(.152+top))
  const depth=q.z+.021
  const shrink=min(1,.062/Math.hypot(q.x,depth))
  low.push({i,p:q,u:u*u*(3-2*u),neck:v(q.x*shrink,q.y+.159,depth*shrink)})
 }
 return p=>{
  const inv=parent.quaternion.clone().invert()
  const floor=p.chest.clone().sub(parent.position).applyQuaternion(inv)
  const extension=inv.multiply(p.torso)
  for(const pt of low){
   const end=pt.neck.clone().applyQuaternion(extension).add(floor)
   const q=pt.p.clone().lerp(end,pt.u)
   position.setXYZ(pt.i,q.x,q.y,q.z)
  }
  position.needsUpdate=true
  geo.computeVertexNormals()
 }
}

// Single-ear shell on the pitcher's side for a right-handed hitter, with
// a moulded lip and a bill that arches across his eye line.
export function helmet(parent){
 const root=group(parent,'Batting helmet')
 const portrait=face(root)
 const cap=material(navy,{roughness:.31,metalness:.16,envMapIntensity:.72,side:T.DoubleSide})
 const lip=material(0x1d2e48,{roughness:.44})
 const edge=(a,h)=>{
  const r=cos(PI*.5*h)
  const y=.019+.006*cos(a)-.024*(1-cos(a))**2*.45
  return v(.093*r*sin(a),y+(.134-y)*sin(PI*.5*h),.003+.119*r*cos(a))
 }
 sweep(root,'Moulded navy shell',cap,64,24)((u,h)=>edge(u*tau,h))
 cord(root,lip,Array.from({length:48},(_,i)=>edge(tau*i/48,0).toArray()),.0034,true)
 const brim=(u,t)=>{
  const x=2*u-1
  return v(x*(.08+.004*t),.024-.019*x*x-.009*t*t,.069+.04*(1-x*x)+t*(.068-.043*x*x))
 }
 sweep(root,'Cupped visor',cap,40,12)(brim,false)
 cord(root,lip,Array.from({length:31},(_,i)=>brim(i/30,1).toArray()),.003)
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   const a=s*(.88+.325*j),h=.46+.037*j
   const q=edge(a,h)
   const hole=oval(root,0x070e15,q.toArray(),[.0046,.0023,.009])
   hole.rotation.set(0,a,-s*.46,'YXZ')
  }
 }
 oval(root,cap,[.083,-.012,.007],[.021,.068,.059],'Ear guard')
 oval(root,lip,[.087,-.034,.018],[.016,.055,.047])
 oval(root,0x090e17,[.104,-.012,.014],[.0015,.016,.014])
 const number=paint(192,104,c=>{
  c.fillStyle='#f5eee2';c.font='900 88px Georgia';c.textAlign='center'
  c.fillText('04',96,77)
 })
 const ink=material(bone,{map:number,transparent:true,alphaTest:.25})
 sweep(root,'Helmet number',ink,16,10)((u,h)=>{
  const p=edge(PI+(u-.5)*.625,.063+h*.104)
  p.z-=.001
  return p
 },false)
 return p=>{
  root.position.copy(p.crown).add(v(0,.041,.004).applyQuaternion(p.head))
  root.quaternion.copy(p.head)
  portrait(p)
 }
}
