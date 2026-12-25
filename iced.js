import * as T from 'three'
import {batch,dice} from './architectural.js'
import {ink,rect} from './panels.js'
import {disposeObject} from './raceMarks.js'
import {clamp} from './roads.js'

const {sin,cos,PI}=Math
const tints=[0xaf7246,0xd3a476,0x592c19,0x8e5634,0xc38757,0xddae7e]
export const flavors=['Iced regular','Oat milk','Cold brew','Mocha','Caramel','Extra cream']
function cupWrap(){
 const c=document.createElement('canvas');c.width=1024;c.height=320
 const g=c.getContext('2d')
 for(let i=0;i<2;i++){
  g.save();g.translate(257+i*512,186)
  for(const [j,t] of ['D','U','N','K','I','N','’'].entries()){
   ink(g,t,(j-3)*49,0,78,j===4?43:53,j===6?'#ea2a80':'#ff781f','900 78px Arial')
  }
  rect(g,-71,-123,138,46,'#f49525',12)
  ink(g,'ICED',0,-98,39,118,'#ffffff','900')
  g.restore()
 }
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
export function icedCup(flavor=0,wrap=cupWrap(),tint=tints[flavor%6]){
 const group=new T.Group(),color=tint,r=dice(8467+flavor)
 const glass=new T.MeshStandardMaterial({color:0xe7f0f6,envMapIntensity:1.7,metalness:.12,roughness:.127,
  opacity:.19,transparent:true,side:T.DoubleSide,depthWrite:false})
 const outer=new T.CylinderGeometry(.047,.031,.163,32,1,true)
 const clear=new T.Mesh(outer,glass)
 clear.position.y=.084;group.add(clear)
 const wrapMesh=new T.Mesh(new T.CylinderGeometry(.04345,.036,.075,32,1,true),
  new T.MeshBasicMaterial({map:wrap,alphaTest:.56,side:T.DoubleSide,toneMapped:false}))
 wrapMesh.position.y=.089;wrapMesh.rotation.y=flavor*1.19;group.add(wrapMesh)
 const B=batch(T,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.32,metalness:.126})),f=B.frame(0,0)
 const h=0xb9c5cb
 f.lathe(0,0,[[.028,.002],[.032,.002],[.032,.006],[.031,.007]],h,24)
 f.lathe(0,0,[[.046,.163],[.05,.163],[.05,.166],[.047,.168],[.046,.17],[.045,.171],[.044,.173],[.042,.173]],0xededdd,32)
 f.beam([0,.005,.004],[.014,.174,-.008],.003,0xc56523,7)
 f.beam([.014,.174,-.008],[.02,.259,-.014],.0032,flavor%2?0xec3a8a:0xff7717,9)
 f.block(.014,.172,-.008,.012,.001,.007,0xeeeeed)
 group.add(B.mesh('Lid, foot and straw'))
 const liquid=new T.CylinderGeometry(.0458,.029,.153,28,5,false)
 const v=liquid.attributes.position,base=v.array.slice(),colors=[]
 for(let j=0;j<v.count;j++){
  const a=v.getY(j)/.153+.5
  const col=new T.Color(color).multiplyScalar(.53+.49*a+.061*r())
  if(a>.97)col.lerp(new T.Color(0xffdfba),.14)
  colors.push(...col.toArray())
 }
 liquid.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const drink=new T.Mesh(liquid,new T.MeshStandardMaterial({vertexColors:true,roughness:.246,side:T.DoubleSide}))
 group.add(drink)
 const ice=new T.InstancedMesh(new T.BoxGeometry(.014,.016,.014),new T.MeshPhongMaterial({
  color:0xfcd7ab,opacity:.54,depthWrite:false,transparent:true,specular:0xffffff,shininess:97}),10)
 ice.frustumCulled=false
 const chunks=Array.from({length:10},(_,i)=>{
  const a=i*PI*2/7,s=i<7?.027:.009
  return [cos(a)*s,sin(a)*s,r(),r(),r()]
 })
 group.add(ice)
 const obj=new T.Object3D()
 function set(fill=1,x=0,z=0){
  const plane=(u,d)=>clamp(.003+fill*.151+x*u+z*d,.003,.162)
  for(let j=0;j<v.count;j++){
   const t=base[j*3+1]/.153+.5,X=base[j*3],Z=base[j*3+2],y=plane(X,Z)*t
   const s=(.0296+.096*y)/(.029+.0168*t)
   v.setXYZ(j,X*s,.005+y,Z*s)
  }
  v.needsUpdate=true
  for(const [i,[a,b,c,d,e]] of chunks.entries()){
   obj.position.set(a,Math.min(.159,plane(a,b)+c*.0053),b)
   obj.rotation.set(x*.3+c*PI,d*PI,z*.4+e*PI);obj.updateMatrix();ice.setMatrixAt(i,obj.matrix)
  }
  ice.instanceMatrix.needsUpdate=true
 }
 set()
 group.name=flavors[flavor%6]
 return {root:group,set,liquid:drink,ice,print:wrapMesh}
}
export function sixPack(g){
 const root=new T.Group(),wrap=cupWrap(),cups=[]
 const B=batch(T,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.92})),f=B.frame(0,0)
 f.block(0,.018,0,.368,.038,.282,0xa79375)
 f.block(0,.007,0,.342,.029,.257,0x8b7d65)
 for(let i=0;i<6;i++){
  const x=(i%3-1)*.114,z=i>=3?.069:-.069
  const cup=icedCup(i,wrap);cups.push(cup)
  f.lathe(x,z,[[.056,.054],[.044,.063],[.043,.048],[.034,.01]],0xc1ae90,12)
  cup.root.position.set(x,.026,z);root.add(cup.root)
 }
 for(let s of [-1,1])f.block(.061*s,.051,0,.021,.024,.17,0xa79375)
 root.add(B.mesh('Pulp carrier'))
 root.position.set(.398,.694,-.096)
 g.car?.root.add(root)
 return {root,
  paint(s){
   for(let i=0;i<6;i++){
    const q=s.drinks[i]
    cups[i].root.visible=!q.delivered
    if(!q.delivered)cups[i].set(q.fill,q.x,q.z)
   }
  },
  dispose(){disposeObject(root)}
 }
}
