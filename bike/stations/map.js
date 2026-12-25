import * as T from 'three'
import {nightMix} from '../../nightState.js'
import {board} from './hardware.js'

const {hypot,atan2,PI,abs}=Math
const navy='#0a345a',white='#ffffff',blue='#116ab1'
const W=448,H=752,R=470
function draw(c,g,stations,p){
 const px=x=>224+(x-p.cx)*206/R,pz=z=>344+(z-p.cz)*206/R
 function box(x,y,w,h,tone){
  c.fillStyle=tone
  c.fillRect(x,y,w,h)
 }
 function text(s,x,y,size,w,col,align='left'){
  c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
  c.font='bold '+size+'px Arial, sans-serif'
  c.fillText(s,x,y,w)
 }
 function circle(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
 }
 function polygon(index,col){
  const seen=new Set()
  c.fillStyle=col
  for(let x=p.cx-526;x<=p.cx+548;x+=31)for(let z=p.cz-556;z<=p.cz+572;z+=31){
   for(const q of index.at(x,z)){
    if(seen.has(q))continue
    seen.add(q)
    c.beginPath()
    for(const [u,v]of q.p)c.lineTo(px(u),pz(v))
    c.closePath();c.fill()
   }
  }
 }
 box(0,0,W,H,'#eeeae0')
 c.save()
 c.beginPath();c.rect(0,96,448,496);c.clip()
 if(g.parks?.at)polygon(g.parks,'#b0cf94')
 if(g.water?.at)polygon(g.water,'#8dcfe7')
 const main=[],other=[]
 for(const s of g.segments||[]){
  if(s.tube||s.l>p.cx+525||s.r<p.cx-525||s.t>p.cz+570||s.b2<p.cz-570)continue
  const road=s.w>=5?main:other
  road.push(s)
 }
 function streets(list,col,w){
  c.strokeStyle=col;c.lineWidth=w;c.lineCap='round'
  c.beginPath()
  for(const s of list){
   c.moveTo(px(s.a.x),pz(s.a.z))
   c.lineTo(px(s.b.x),pz(s.b.z))
  }
  c.stroke()
 }
 streets(other,'#d4ccbf',4);streets(other,white,3)
 streets(main,'#c1b497',7);streets(main,'#fffade',5)
 const names=new Set(),placed=[[224,344]]
 for(const s of [...main,...other].sort((a,b)=>b.len-a.len)){
  const n=s.road.n
  if(!n||names.has(n)||s.len<77)continue
  const x=px((s.a.x+s.b.x)/2),z=pz((s.a.z+s.b.z)/2)
  if(x<55||x>393||z<138||z>552||placed.some(([u,v])=>hypot(x-u,z-v)<87))continue
  c.save();c.translate(x,z)
  let angle=atan2(s.dz,s.dx)
  if(abs(angle)>PI/2)angle+=PI
  c.rotate(angle)
  text(n.replace('Street','St').replace('Avenue','Ave'),0,-6,11,97,'#494945','center')
  c.restore()
  names.add(n);placed.push([x,z])
  if(names.size>=11)break
 }
 const adjacent=[]
 for(const q of stations)if(q!==p){
  const d=hypot(q.cx-p.cx,q.cz-p.cz)
  adjacent.push({q,d})
  if(d>760)continue
  circle(px(q.cx),pz(q.cz),8.4,white)
  circle(px(q.cx),pz(q.cz),6.3,blue)
 }
 circle(224,344,15,white);circle(224,344,11,'#e64d2d');circle(224,344,4,white)
 box(162,360,124,28,navy)
 text('YOU ARE HERE',224,375,15,116,white,'center')
 circle(418,128,21,white);text('N',418,128,24,35,navy,'center')
 box(18,563,87,4,navy)
 text('200 m',17,550,15,64,navy)
 c.restore()
 box(0,0,W,96,navy)
 text('BLUEBIKES   /   STATION MAP',20,24,17,398,'#51d5fc')
 text(p.name,20,60,32,408,white)
 box(0,592,W,160,white)
 box(0,592,W,37,blue)
 text('NEARBY STATIONS',16,611,20,326,white)
 adjacent.sort((a,b)=>a.d-b.d)
 const dirs=['N','NE','E','SE','S','SW','W','NW']
 for(let i=0;i<3&&i<adjacent.length;i++){
  const {q,d}=adjacent[i],a=atan2(q.cx-p.cx,p.cz-q.cz)
  const y=650+39*i
  circle(20,y,7,blue)
  text(q.name,36,y,21,288,navy)
  text((d/1609.344).toFixed(1)+' mi '+dirs[(Math.round(a*4/PI)+8)%8],433,y,18,90,blue,'right')
 }
}

// Never allocate one texture per station. Repaint a handful of reusable
// boards on entering a neighborhood, independent of the frame rate.
export function wayfinding(scene,g,stations){
 const guides=[]
 function create(){
  const canvas=document.createElement('canvas')
  canvas.width=W;canvas.height=H
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const geo=new T.PlaneGeometry(board.w,board.h)
  const material=new T.MeshBasicMaterial({map})
  const meshes=[-1,1].map(s=>{
   const m=new T.Mesh(geo,material)
   m.name='Bluebikes · local map'
   m.matrixAutoUpdate=false
   scene.add(m)
   const offset=new T.Matrix4().makeRotationY(s<0?PI:0)
   offset.setPosition(board.x,board.y,board.z+s*.08)
   return {m,offset}
  })
  const guide={meshes,map,material,c:canvas.getContext('2d')}
  guides.push(guide)
  return guide
 }
 function show(p,pose){
  if(typeof document==='undefined')return
  const guide=guides.find(a=>a.station===p)||guides.find(a=>!a.active)||create()
  if(guide.station!==p){
   draw(guide.c,g,stations,p)
   guide.map.needsUpdate=true;guide.station=p
  }
  guide.active=true
  for(const {m,offset}of guide.meshes){
   m.matrix.multiplyMatrices(pose,offset)
   m.matrixWorldNeedsUpdate=true;m.visible=true
  }
 }
 function start(){
  for(const a of guides){
   a.active=false
   for(const {m}of a.meshes)m.visible=false
  }
 }
 function light(){
  for(const a of guides)if(a.active)a.material.color.setScalar(.926-.702*nightMix.value)
 }
 return {start,show,light}
}
