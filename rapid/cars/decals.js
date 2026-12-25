import * as T from 'three'
import {ink,rect} from '../../panels.js'
import {staticTexture} from '../../staticBuffers.js'
import {label,lcd,number} from './layout.js'

export const numbers=['01834','01835','01860','01861','01808','01809','01822','01823','01872','01873','01848','01849']
const inkBlack='#0c1013',paper='#fffdf5'
export function disc(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
}
export function line(c,points,w,col){
 c.beginPath()
 for(const [i,[x,y]] of points.entries())if(i)c.lineTo(x,y);else c.moveTo(x,y)
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
export function roundel(c,x,y,r){
 disc(c,x,y,r,inkBlack);disc(c,x,y,.905*r,paper)
 rect(c,x-r*.66,y-.53*r,1.32*r,.274*r,inkBlack)
 rect(c,x-r*.151,y-.31*r,.302*r,.927*r,inkBlack)
}
function access(c,x,y){
 rect(c,x,y,128,128,'#194892',7)
 disc(c,x+46,y+17,10,paper)
 c.beginPath();c.arc(x+52,y+75,32,.411,4.25);c.strokeStyle=paper;c.lineWidth=9;c.stroke()
 line(c,[[x+46,y+30],[x+52,y+64],[x+86,y+64],[x+100,y+94],[x+114,y+89]],9,paper)
 rect(c,x+49,y+41,27,8,paper)
}
export function dotMatrix(c,text,x,y,w,h,color,field,spacing=5){
 rect(c,x,y,w,h,field)
 c.save();c.translate(x,y)
 c.shadowBlur=5;c.shadowColor=color
 ink(c,text,w*.5,h*.54,h*.824,w*.962,color,'bold '+Math.floor(.865*h)+'px monospace')
 c.shadowBlur=0
 for(let i=0;i<w;i+=spacing)rect(c,i,0,1,h,'#0e0a0acc')
 for(let j=0;j<h;j+=spacing)rect(c,0,j,w,1,'#0e0a0ab5')
 c.restore()
}
export function transfers(){
 const size=1024
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const c=canvas.getContext('2d')
 for(const [i,d] of ['ASHMONT','ALEWIFE','BRAINTREE'].entries()){
  dotMatrix(c,d,0,128*i,626,119,'#ffde4a','#17180d',6)
 }
 roundel(c,121,523,116)
 access(c,263,456)
 for(const [j,id] of numbers.entries())ink(c,id,892,32+j*64,61,216,inkBlack,'900')
 rect(c,23,675,688,89,paper)
 rect(c,27,679,78,81,'#cd2636')
 ink(c,'!',66,720,64,62,paper)
 ink(c,'DO NOT LEAN ON DOOR',410,721,50,575,inkBlack,'900')
 rect(c,406,462,231,121,inkBlack)
 ink(c,'EMERGENCY',519,490,30,212,paper)
 ink(c,'EXIT',520,549,56,213,paper)
 rect(c,26,795,675,97,'#bb192a')
 ink(c,'DO NOT HOLD DOORS',364,847,58,637,paper,'900')
 // Stars and stripes flags on the operator-end posts.
 for(let i=0;i<13;i++)rect(c,761,824+7*i,172,7,i%2?paper:'#b52a34')
 rect(c,761,824,71,49,'#243b63')
 for(let j=0;j<9;j++)for(let i=0;i<6-(j%2);i++)disc(c,767+11.75*i+(j%2)*6,828+5*j,1.45,paper)
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 function stamp(u,v,w,h,code=label){
  const U=(u+w-.5)/size,V=1-(v+h-.5)/size
  u=(u+.5)/size;v=1-(v+.5)/size
  return (B,f,x,y,z,length,height=length*h/w)=>{
   const a=x-length/2,b=x+length/2
   B.poly([f.p(a,y,z),f.p(b,y,z),f.p(b,y+height,z),f.p(a,y+height,z)],0xffffff,code,[u,V,U,V,U,v,u,v])
  }
 }
 return {
  tex:staticTexture(tex),
  route:stamp(3,3,620,113,lcd),id:stamp(782,1,220,62,number),
  logo:stamp(1,403,240,240),access:stamp(263,456,128,128),
  warning:stamp(23,675,688,89),exit:stamp(406,462,231,121),
  hold:stamp(26,795,675,97),flag:stamp(761,824,172,91)
 }
}
