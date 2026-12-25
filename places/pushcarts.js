import {ink,rect} from '../panels.js'
import {type} from './redSign.js'
import {passenger} from '../passengers.js'
import {kiosks} from './lanes.js'

const {cos,sin,PI,min,max}=Math
const trim=0x424040,brass=0xc8a267,cream=0xeee5c9,oak=0x94592e,steel=0x302d2c
const label=['BOSTON','SOX','B','BOSTON','MIT','BEAN','BOSTON','HARVARD']
const colors=['#942437','#15436d','#285e42','#eee3cf','#593233','#ac8548','#ae3d25','#162d52']
function souvenirs(art,kind,index){
 const id=(kind==='sports'||kind==='cap')?'sports':kind
 const n=index%2
 return art.plate(id+' items '+n,326,233,(c,w,h)=>{
  rect(c,0,0,w,h,'#322723')
  if(id==='iris'||id==='record'){
   for(let j=0;j<3;j++){
    const x=(j+.5)*w/3,y=103+(j%2)*48
    c.beginPath();c.arc(x,y,52,0,2*PI);c.fillStyle='#121012';c.fill()
    for(let i=1;i<92;i++){
     c.beginPath()
     const t=i*.923,a=27+sin(i*j*451.26)*6
     if(id==='iris'){c.moveTo(x+cos(t)*a,y+sin(t)*a);c.lineTo(x+44*cos(t),y+44*sin(t))}
     else c.arc(x,y,19+i*.32,0,2*PI)
     c.strokeStyle=id==='iris'?[['#98cac6','#81afad'],['#af7847','#e9d785'],['#6784a7','#83c5ef']][j][i%2]:'#565255'
     c.lineWidth=id==='iris'?2.7:.215;c.stroke()
    }
    if(id==='record'){c.beginPath();c.arc(x,y,17,0,2*PI);c.fillStyle=colors[2*j];c.fill()}
   }
   return
  }
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
   const x=(i+.5)*w/6,y=(j+.5)*h/3,k=(i+3*j+2*n)%8
   const col=colors[k],tone=k===3?'#922333':'#fff4e9'
   if(id==='sports'){
    rect(c,x-24,y-22,48,21,col,4);rect(c,x-17,y-22,34,50,col,3)
    rect(c,x-6,y-23,12,6,'#29201b',3)
    ink(c,label[k],x,y,10,31,tone)
   }else if(id==='jewelry'){
    rect(c,x-25,y-31,50,65,k%2?'#21252d':'#4a3b32',5)
    c.lineWidth=2;c.beginPath();c.arc(x,y-17,19,0,PI);c.strokeStyle='#d4b267';c.stroke()
    c.beginPath();c.arc(x,y+6,6,0,2*PI);c.fillStyle=['#bdcecd','#779c8a','#e1b675'][k%3];c.fill()
   }else{
    rect(c,x-25,y-31,50,66,'#eddfc2')
    rect(c,x-21,y-26,42,49,col)
    for(let l=0;l<5;l++){
     const H=11+8*sin(k*38+l*10)
     rect(c,x-18+7.2*l,y+5-H,6,H,tone)
    }
    ink(c,'BOSTON',x,y+16,9,37,tone)
   }
  }
 })
}
function rack(f,x,z,kind,j){
 for(let i=0;i<3;i++){
  const u=x+i*.225-.227,c=[0x3b557c,0xa34e34,0xedd9b9,0x993d45,0x2f523d][(j+i)%5]
  if(kind==='cap'){
   f.lathe(u,z,[[.105,.992],[.097,1.084],[.059,1.139],[0,1.151]],c,8)
   f.block(u,.998,z+.106,.174,.017,.111,c)
   f.block(u,1.039,z+.091,.043,.049,.009,cream)
  }else if(kind==='jewelry'){
   f.block(u,.986,z,.186,.136,.139,trim)
   f.block(u,1.123,z,.036,.034,.032,brass)
  }else{
   f.block(u,.986,z,.199,.137,.186,c)
   f.block(u,1.039,z+.094,.096,.03,.01,cream)
   f.block(u,1.127,z,.201,.083,.173,cream)
  }
 }
}
function vending(V,s,d,name,kind,color,id){
 const {B,S,art}=V,k=13.169*s,y=S.Y(k,-d)+.031
 const front=V.frame(k,-d,0,-s,y).f
 front.block(0,-.135,0,4.285,.28,3.07,trim,4)
 front.block(0,.104,0,4.141,.818,2.939,color)
 front.block(0,.137,.013,4.229,.146,3.036,brass)
 front.block(0,.873,0,4.411,.106,3.178,oak)
 front.block(0,2.143,0,4.44,.191,3.257,trim)
 front.block(0,2.278,0,4.506,.263,3.367,color)
 front.block(0,2.514,0,4.541,.088,3.39,cream)
 front.block(0,.972,-.025,3.071,1.266,.217,steel)
 for(const k of [-1,1])for(const i of [-1,1]){
  front.block(2.045*k,.938,1.406*i,.118,1.241,.117,trim)
  front.block(1.911*k,.994,1.391*i,.069,1.139,.067,brass)
 }
 const sign=type(art,name,'#fff1cf',id%3?'bold':'bold 34px Georgia',417,49)
 for(const side of [-1,1]){
  const f=V.frame(k,-d,0,-s*side,y).f
  sign(f,0,2.291,1.69,3.339,.208)
  f.block(0,2.111,1.428,3.046,.027,.068,0xffdfac,16)
  souvenirs(art,kind,id)(f,.428,.985,.121,2.151,1.131)
  for(const i of [-1,0,1]){
   f.block(i*1.346,.273,1.484,1.253,.493,.024,trim)
   f.block(i*1.346,.33,1.498,1.142,.379,.023,color)
  }
  rack(f,.025,1.345,kind,id)
  rack(f,1.057,1.318,kind,id+1)
  const q=V.frame(k,-d,-side*s,0,y).f
  q.block(0,1.018,1.756,2.309,1.071,.611,oak)
  souvenirs(art,kind,id+1)(q,0,1.051,2.071,2.231,.964)
 }
 if(id%3!==2)passenger(B,front,-1.237,1.079,.823,1647+id,{standing:true,turn:PI,pose:id%2?'cup':'phone',indoor:true})
}
export function stalls(V){
 for(const [i,row]of kiosks.entries())vending(V,...row,i)
}
