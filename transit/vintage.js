import {ink,rect} from '../panels.js'
import {sides} from './subwayTrack.js'
import {iron,silver} from './hallKit.js'

const cream=0xf9e8bf,navy=0x17232b,glass=0x394949,rim=0x68615c
const {PI,cos,sin}=Math
function heritageCar(B,k,art,d,pcc){
 const half=pcc?7.174:6.728,corner=pcc?1.187:.723,w=1.218
 const paint=pcc?0xf38534:0xe96620
 const a=k.face(d,10.118,1)
 const id=pcc?'3295':'5734',route=pcc?'RIVERSIDE':'PARK ST'
 const number=art.plate('car'+id,90,35,c=>ink(c,id,45,18,31,84,'#ffefbb'))
 const scroll=art.plate('roll'+id,173,37,(c,w,h)=>{
  rect(c,0,0,w,h,'#181813');ink(c,route,86,20,24,164,'#f9edd5')
 })
 const plate=art.plate('history'+id,161,97,(c,w,h)=>{
  rect(c,0,0,w,h,'#f5e9c7');rect(c,5,5,w-10,31,'#242929')
  ink(c,(pcc?'PCC • ':'TYPE 5 • ')+id,80,21,21,136)
  ink(c,pcc?'Picture Window':'Semi-convertible',80,55,16,147,'#1e2222')
  ink(c,pcc?'1951':'1924',80,78,17,135,'#1e2222')
 })
 // The PCC's rounded nose is swept continuously through the belt rail,
 // front windshield, small marker band and overhanging roof.
 const sections=[
  [.974,.361,iron],[.998,.563,rim],[1,.63,cream],[1.012,1.476,paint],[1.016,1.544,navy],
  [1.012,1.617,cream],[1,1.716,paint],[.988,2.541,glass],[.977,2.642,cream],
  [.965,2.893,pcc?cream:paint],[.99,2.949,navy],[.944,3.127,0x7a7064],[.736,3.301,0x5a5550]
 ]
 const knots=[]
 for(const [sx,sz,theta] of [[1,1,0],[-1,1,PI/2],[-1,-1,PI],[1,-1,3*PI/2]]){
  for(let i=0;i<=5;i++){
   const t=theta+PI*i/10
   knots.push([sx*(half-corner)+corner*cos(t),sz*(w-corner)+corner*sin(t)])
  }
 }
 const pt=([x,z],[scale,y])=>a.p(x*(.728+scale*.272),y,z*scale)
 for(let j=0;j<knots.length;j++){
  const u=knots[j],v=knots[(j+1)%knots.length]
  for(let i=1;i<sections.length;i++){
   const l=sections[i-1],r=sections[i]
   B.poly([pt(u,l),pt(v,l),pt(v,r),pt(u,r)],r[2],0,null,[.78,.78,1,1])
  }
  const cap=sections.at(-1)
  B.poly([pt(u,cap),pt(v,cap),a.p(0,3.351,0)],rim)
 }
 for(const s of sides){
  const view=k.face(d,10.118-s*(w+.009),s)
  const end=k.cross(d+s*half,10.118,s)
  const n=pcc?8:12,sw=2*(half-corner)/n
  for(let i=0;i<n;i++){
   const x=(i-(n-1)*.5)*sw
   view.block(x-sw*.493,1.69,-.031,.071,.897,.097,cream)
   view.panel(x,1.787,.002,sw-.084,.652,navy)
   view.panel(x,1.83,.005,sw-.143,.55,i%3?glass:0x4b5958)
   view.panel(x,2.222,.008,sw-.12,.034,silver)
   view.panel(x,2.682,-.03,sw-.123,.128,pcc?0x313734:cream)
  }
  for(const x of pcc?[.761,4.927]:[-5.291,5.291]){
   view.block(x,.54,.017,1.076,2.121,.052,pcc?paint:0x7b4625)
   view.block(x,.545,.05,.048,2.134,.031,iron)
   for(const b of [-.257,.257]){
    view.panel(x+b,1.239,.049,.384,1.174,navy)
    view.panel(x+b,1.307,.053,.301,1.031,glass)
   }
   view.block(x,.454,.083,1.054,.091,.165,silver)
  }
  number(view,-4.271,.944,.019,.618)
  const label=art.plate('crest',81,81,c=>{
   c.fillStyle='#fffcec';c.beginPath();c.arc(40.5,40.5,40,0,PI*2);c.fill()
   ink(c,'T',41,46,71,62,'#171d1e','900')
  })
  label(view,-1.317,.826,.022,.498)
  scroll(end,0,2.558,-.018,1.326)
  end.block(0,1.717,-.01,.082,.842,.064,cream)
  end.block(0,.372,-.147,1.9,.224,.47,rim)
  end.block(0,1.014,.014,.367,.34,.101,iron)
  end.block(0,1.058,.073,.226,.234,.047,cream)
  number(end,0,.671,.039,.637)
  for(const j of sides){
   end.beam([j*.274,1.738,.006],[j*.619,2.241,-.14],.024,iron)
   end.block(j*.672,.906,-.148,.14,.127,.107,0xa8371d)
   a.block(s*half*.601,.09,j*.734,2.298,.511,.394,navy)
   for(const u of sides)a.beam([s*half*.601+u*.678,.349,j*.812],[s*half*.601+u*.678,.349,j*1.069],.354,iron,14)
  }
 }
 a.block(0,3.309,0,pcc?6.21:10.429,.122,pcc?.783:1.226,rim)
 a.beam([-2.077,3.336,0],[3.886,5.111,0],.038,iron)
 a.beam([3.62,5.105,0],[4.307,5.105,0],.047,rim)
 const f=k.face(d,8.412)
 f.block(0,1.171,0,.923,.615,.081,iron)
 plate(f,0,1.196,.049,.859)
}
export function museum(B,k,art){
 for(let i=-12;i<=12;i++){
  const f=k.face(k.a+i*3.129,8.554)
  f.block(0,.329,0,.078,2.501,.078,iron)
  for(let b=1;b<16;b++)f.block(b*.195,.411,0,.017,2.297,.024,rim)
  for(const h of [.37,.947,2.651,2.729])f.block(1.56,h,0,3.149,.059,.061,iron)
 }
 if(k.s<0){
  heritageCar(B,k,art,k.m-9.981,true)
  heritageCar(B,k,art,k.m+7.171,false)
 }
}
