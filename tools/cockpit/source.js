// Offline component pass. The reconstruction's clean glTF already has
// the controls, but each moving part belongs to a larger material group.
// Separate whole islands in the original, unsimplified local car frame.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {Matrix4,Matrix3,Vector3} from 'three'

export async function readCabin(file){
 const req=createRequire(resolve(file))
 const {NodeIO}=req('@gltf-transform/core')
 const {ALL_EXTENSIONS}=req('@gltf-transform/extensions')
 const doc=await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(file)
 const src=[],R=new Matrix4().makeRotationY(-Math.PI/2),M=new Matrix4(),N=new Matrix3(),v=new Vector3()
 for(const node of doc.getRoot().listNodes()){
  const part=node.getExtras().assembly
  if(!['cabin','lining','roof'].includes(part))continue
  M.fromArray(node.getWorldMatrix()).premultiply(R)
  N.getNormalMatrix(M)
  for(const p of node.getMesh()?.listPrimitives()||[]){
   const mat=p.getMaterial(),name=mat.getName().replace(/^Interior \| /,'')
   if(part==='roof'&&!/^(Interior \||Cabin_v2)/.test(mat.getName()))continue
   // The radio and clock have live segments. No static green P.
   if(/^(Dash clock|Gear lamp|Dash radio)$/.test(name))continue
   const P=p.getAttribute('POSITION'),U=p.getAttribute('TEXCOORD_0'),normal=p.getAttribute('NORMAL'),C=p.getAttribute('COLOR_0')
   const q=P.getCount(),pos=new Float32Array(q*3),norm=new Float32Array(q*3)
   const uv=new Float32Array(q*2),shade=new Float32Array(q)
   const buf=[]
   for(let i=0;i<q;i++){
    v.fromArray(P.getElement(i,buf)).applyMatrix4(M).toArray(pos,i*3)
    v.fromArray(normal.getElement(i,buf)).applyNormalMatrix(N).toArray(norm,i*3)
    shade[i]=C?C.getElement(i,buf)[0]:1
    if(U){U.getElement(i,buf);uv[i*2]=buf[0];uv[i*2+1]=buf[1]}
   }
   src.push({panel:node.getParentNode()?.getExtras().joint,part,name,mat,pos,norm,uv,shade,index:p.getIndices().getArray()})
  }
 }
 if(!src.some(q=>q.name==='Dial backlight'))throw Error('Use the cleaned Highlander assembly with the new cabin')
 return src
}

export function pieces({pos,index}){
 const state=new Int32Array(pos.length/3)
 function root(i){
  let r=i
  while(state[r]!==r)r=state[r]
  while(i!==r){const k=state[i];state[i]=r;i=k}
  return r
 }
 // Merge hard normals at the same geometric point, not neighboring
 // pieces that merely touch after quantization.
 const points=new Map()
 for(let i=0;i<state.length;i++){
  const key=pos[i*3]+'/'+pos[3*i+1]+'/'+pos[3*i+2]
  const prev=points.get(key)
  if(prev==null)points.set(key,i)
  state[i]=prev??i
 }
 for(let i=0;i<index.length;i+=3){
  const r=root(index[i])
  state[root(index[i+1])]=r;state[root(index[i+2])]=r
 }
 const map=new Map()
 for(let i=0;i<index.length;i++){
  const k=index[i],j=root(k)
  let a=map.get(j)
  if(!a){a={lo:[10,10,10],hi:[-10,-10,-10],ids:[]};map.set(j,a)}
  for(let n=0;n<3;n++){
   const x=pos[k*3+n]
   if(x<a.lo[n])a.lo[n]=x
   if(x>a.hi[n])a.hi[n]=x
  }
  a.ids.push(k)
 }
 return Array.from(map.values(),a=>{
  const mid=a.lo.map((x,k)=>(x+a.hi[k])/2)
  return {...a,x:mid[0],y:mid[1],z:mid[2]}
 })
}

function joint(name,{x,y,z}){
 if(y>.883&&y<.982&&Math.abs(x)<.105){
  const Y=y-.887,Z=z+.47,i=Math.round(x/.076)
  const d=Math.hypot(x-i*.076,.943*Y-.334*Z-.048)
  if(.334*Y+.943*Z>.012&&d<.026)return ['fan','mix','vent'][i+1]
 }
 if(name==='Dial needles'||name==='Acrylic edge'){
  return x<-.501?'rpm':x<-.393?'mph':y>1?'fuel':'temp'
 }
 if(name.startsWith('Wheel |')&&z>-.288&&name!=='Wheel | column shell')return 'wheel'
 if(name==='Nickel'&&Math.abs(x+.433)<.031&&Math.abs(y-1.057)<.024&&Math.abs(z+.198)<.017)return 'wheel'
 if(name==='Slot lining'&&Math.abs(x-.006)<.006&&Math.abs(z+.294)<.009&&Math.abs(y-.629)<.012)return 'shift'
 if(/^(Fawn hide|Graphite leather|Piping|Mushroom trim)$/.test(name)&&Math.abs(x)<.047&&z>-.349&&z<-.278&&y>.637&&y<.801)return 'shift'
 if(/^(Column controls|Column legends|Graphite buttons)$/.test(name)&&y>.943&&y<1.095&&z<-.28&&z>-.376&&Math.abs(x+.433)>.073&&Math.abs(x+.433)<.235)return x<-.433?'indicator':'wiper'
 return 'shell'
}
function luminous(name,{x,y,z}){
 if(name.startsWith('Dormant arrow'))return x<-.433?2:3
 if(name==='Dash indicators'){
  if(y>1)return x<-.041?4:x>.041?6:5
  if(y>.81)return 7
  if(x>0)return 8
  return 10
 }
 if(name==='Mushroom trim'&&Math.abs(x+.044)<.001&&Math.abs(y-.621)<.001&&Math.abs(z+.284)<.003)return 11
 if(name==='Mushroom trim'&&Math.abs(x+.044)<.001&&Math.abs(y-.604)<.001&&Math.abs(z+.252)<.003)return 12
 if(name==='Dash hazard')return 9
 if(/Dash (hot|cool|legends)|Column legends|Warm white/.test(name)&&z<-.225&&y>.57&&Math.abs(x)<.78)return 1
 if(name==='Dial needles')return 13
 return 0
}
export function classify(bits){
 const groups=new Map()
 for(const b of bits){
  const {mat,name}=b
  for(const island of pieces(b)){
   let motion=b.panel||joint(name,island)
   if((name==='Column controls'||name==='Graphite buttons')&&island.hi[0]-island.lo[0]<.016){
    const r=Math.hypot(island.x+.335,island.y-1.02,island.z+.453)
    const s=Math.hypot(island.x+.317,island.y-.988,island.z+.444)
    if(Math.min(r,s)<.008)motion=r<s?'fuel':'temp'
   }
   const lit=luminous(name,island)
   const kind=name==='Dial backlight'?'instruments':name==='Instrument glass'?'glass':
    ['Dial needles','Acrylic edge'].includes(name)?'hand':mat.getBaseColorTexture()?name:'fittings'
   const id=motion+'/'+kind
   if(!groups.has(id))groups.set(id,{motion,kind,mat,items:[]})
   groups.get(id).items.push({b,lit,island})
  }
 }
 return [...groups.values()]
}
