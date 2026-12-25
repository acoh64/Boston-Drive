import * as T from 'three'
import {batch} from '../../architectural.js'
import {ink,rect} from '../../panels.js'
import {disposeObject} from '../../raceMarks.js'
import {releaseCanvas} from '../../staticBuffers.js'
import {floorY as Y} from './plan.js'
const {sin,cos,PI}=Math
const cream='#fff1c5',gilting='#f5c777'

function emblem(c,kind){
 function polygon(color,pts){
  c.beginPath()
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath();c.fillStyle=color;c.fill()
 }
 function disk(color,x,y,r){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
 function line(color,w,...pts){
  c.beginPath()
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 c.lineJoin='round';c.lineCap='round'
 disk(gilting,0,0,70)
 disk('#1b2a29',0,0,67)
 disk('#334542',0,0,59)
 if(kind==='tail'){
  polygon(cream,[-54,-34,-19,-27,0,-10,22,-32,54,-36,44,-12,30,-4,18,2,11,24,-8,27,-15,5,-38,-7,-49,-21])
 }else if(kind==='pine'){
  for(const [x,y,w] of [[26,-31,17],[-31,-21,15],[-5,-53,22]]){
   rect(c,x-2,y+38,4,35,gilting)
   for(let i=0;i<3;i++)polygon(cream,[x,y+i*14,x-w,y+32+i*14,x+w,y+32+i*14])
  }
 }else if(kind==='letter'){
  ink(c,'A',0,6,0,112,gilting,'bold 125px Georgia')
  ink(c,'A',0,6,0,110,'#d64932','bold 111px Georgia')
 }else if(kind==='dome'){
  disk(gilting,0,-4,31)
  rect(c,-33,-4,70,26,'#334542')
  line(gilting,5,-36,-2,36,-2)
  for(let x=-28;x<=28;x+=14)rect(c,x-2,-2,5,29,cream)
  rect(c,-39,27,78,6,gilting);rect(c,-2,-46,4,17,gilting)
 }else if(kind==='wall'){
  for(let i=0;i<3;i++)for(let j=0;j<4-i%2;j++)rect(c,-44+j*22+i%2*11,3+11*i,20,9,cream)
  line(gilting,4,0,-39,0,0,-19,-22)
  line(gilting,3,0,-17,24,-32)
 }else if(kind==='gable'){
  for(const [x,y] of [[20,-32],[-27,-28],[0,-44]]){
   polygon(gilting,[x-16,y+23,x,y,x+16,y+23,x+16,30,x-16,30])
   rect(c,x-4,y+22,8,11,'#334542')
  }
  rect(c,-7,9,14,22,'#334542')
 }else if(kind==='lantern'){
  disk(gilting,0,-34,13);disk('#334542',0,-34,8)
  polygon(gilting,[-24,-17,-10,-30,10,-30,24,-17])
  rect(c,-23,30,46,7,gilting);rect(c,-15,-11,30,36,cream)
  for(const x of [-20,20])line(gilting,4,x,-17,x,30)
  polygon('#e5a347',[0,14,-7,7,1,-5,6,7])
 }else if(kind==='wheat'){
  line(cream,3,0,41,0,-48)
  for(let j=0;j<5;j++)for(const s of [-1,1]){
   const y=25-j*14
   polygon(gilting,[s*3,y,s*20,y-9,s*25,y-21,s*6,y-14])
  }
 }else if(kind==='fish'){
  polygon(cream,[-50,0,-24,-16,1,-17,23,-2,41,-16,41,16,23,2,3,17,-26,16])
  disk('#334542',-29,-4,4)
  line('#334542',3,-16,-16,-11,0,-16,16)
 }else if(kind==='ship'){
  polygon(cream,[-42,18,-13,18,-13,-42])
  polygon(gilting,[-6,17,-6,-42,37,17])
  polygon(cream,[-39,24,37,24,26,32,-27,32])
  rect(c,-12,-47,3,74,gilting)
 }else{
  const color=kind==='wing'?'#112021':cream
  polygon(color,[-30,29,-27,-6,3,-36,44,-46,32,-11,4,21,-23,27])
  line(gilting,3,-46,44,29,-35)
  for(let j=-3;j<=2;j++)line(gilting,1,j*8,-j*8,j*8+17,-j*8-2)
 }
 if(['tail','fish','pine'].includes(kind))for(const z of [26,35]){
  const pts=[]
  for(let i=-40;i<=40;i+=3)pts.push(i,z+sin(i*.2)*2)
  line(gilting,2,...pts)
 }
}
function cover(c,b,num){
 const {symbol,title,author,cover}=b
 rect(c,0,0,320,464,cover)
 for(let i=0;i<320;i+=2)rect(c,i,0,1,464,'#ffdda209')
 for(const x of [5,11,17,24])rect(c,x,0,2,464,x===17?'#18071492':'#ffdf8a55')
 c.save()
 c.translate(171,214)
 c.strokeStyle=gilting
 for(const inset of [0,6]){
  c.lineWidth=inset?1:3
  c.strokeRect(-127+inset,-193+inset,254-inset*2,424-inset*2)
 }
 c.translate(0,-91);emblem(c,symbol);c.restore()
 const bySymbol={
  gable:['The House of','the Seven','Gables'],ship:['Two Years','Before the Mast'],
  letter:['The Scarlet','Letter'],wall:['North of','Boston'],fish:['Captains','Courageous'],
  lantern:['Paul Revere’s','Ride'],wheat:['The Blithedale','Romance']
 }
 const lines=bySymbol[symbol]||[title]
 for(const [i,line] of lines.entries()){
  ink(c,line,171,264+39*(i-(lines.length-1)*.5),0,213,cream,'bold 39px Georgia, serif')
 }
 rect(c,93,334,156,2,gilting)
 ink(c,author,171,362,0,218,cream,'italic 23px Georgia, serif')
 ink(c,'Nº 0'+num,171,402,0,136,gilting,'bold 23px Georgia, serif')
}
function makeBook(index){
 const canvas=document.createElement('canvas')
 canvas.width=320;canvas.height=464
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 const mesh=new T.Group()
 const surface=new T.MeshBasicMaterial({map:texture})
 const face=new T.Mesh(new T.PlaneGeometry(.299,.434),surface)
 face.position.set(0,.217,.044)
 const binding=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const B=batch(T,binding),f=B.frame(0,0)
 f.block(0,.006,0,.286,.422,.061,0xdec595)
 for(const s of [-1,1])f.block(0,0,s*.036,.299,.434,.012,0x402416)
 f.block(-.143,0,0,.017,.434,.086,0x4b291b)
 f.block(0,.001,0,.339,.015,.194,0x694429)
 f.block(0,.013,.086,.324,.006,.024,0xd9a449)
 f.block(0,.019,.091,.324,.012,.01,0x805127)
 const body=B.mesh('Lost Volumes · oak book rest')
 body.castShadow=false;body.receiveShadow=false
 mesh.add(body,face)
 mesh.rotation.y=-PI/2
 const x=2.302,z=-10.72+(index-1)*.418
 function draw(book){
  if(!book)return
  cover(canvas.getContext('2d'),book,index+1)
  texture.needsUpdate=true
 }
 function set(lift=0,dim=false){
  mesh.position.set(x-.06*lift,Y+.792+lift*.047,z)
  surface.color.setScalar(dim?.29:1)
 }
 set()
 return {mesh,draw,set,canvas}
}
export function referenceDesk(v){
 const books=Array.from({length:3},(_,i)=>makeBook(i))
 const group=new T.Group()
 group.name='Lost Volumes · reference desk'
 for(const b of books)group.add(b.mesh)
 v.group.add(group)
 let arranged
 function display(items){
  if(arranged!==items){
   arranged=items
   books.forEach((book,i)=>book.draw(items[i]))
  }
 }
 function place(out,chosen){
  books.forEach((book,i)=>book.set(i===chosen?1:0,out?.has(i)||chosen!=null&&chosen!==i))
 }
 return {display,place,close(){
  disposeObject(group)
  for(const b of books)releaseCanvas(b.canvas)
 }}
}
