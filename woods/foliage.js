import * as T from 'three'
import {random} from '../roads.js'
import {staticTexture} from '../staticBuffers.js'

const {sin,cos,floor,min,max,PI}=Math
const TAU=2*PI
const blade=[
 // Red maple, white oak, compound and lanceolate leaf silhouettes.
 [[0,0],[.11,-.39],[.23,-.294],[.256,-.529],[.42,-.418],[.55,-.511],[.49,-.233],
  [.794,-.342],[.753,-.176],[1,0]],
 [[0,0],[.103,-.074],[.075,-.182],[.254,-.232],[.276,-.146],[.331,-.309],[.485,-.335],
  [.452,-.183],[.65,-.308],[.731,-.199],[.656,-.107],[.817,-.197],[.944,-.118],[1,0]],
 [[0,0],[.268,-.311],[.522,-.338],[.782,-.264],[.944,-.189],[1,0]],
 [[0,0],[.291,-.173],[.633,-.222],[.836,-.15],[1,0]]
]
export function leaf(c,kind,size,paint,vein){
 const pts=blade[kind%4]
 c.fillStyle=paint
 c.beginPath()
 for(let j=0;j<pts.length;j++){
  const [x,y]=pts[j]
  c.lineTo(x*size,y*size)
 }
 for(let j=pts.length-2;j>=0;j--){
  const [x,y]=pts[j]
  c.lineTo(x*size,-y*size)
 }
 c.closePath()
 c.fill()
 if(vein){
  c.fillStyle=vein
  c.beginPath()
  c.moveTo(-size*.194,.013*size)
  c.lineTo(-size*.194,-size*.041)
  c.lineTo(size*.951,0)
  c.fill()
  c.fillStyle='#100f031f'
  c.beginPath()
  c.moveTo(0,0)
  for(let j=1;j<pts.length;j++){
   const [x,y]=pts[j]
   c.lineTo(x*size,y*size)
  }
  c.fill()
 }
}
function sprays(c,tile){
 const i=floor(tile/3),r=random(879607+tile*49881)
 const needle=i===3
 const n=tile%3===2?6:8
 const color=(v,x,y)=>'rgb('+floor(v*x)+','+v+','+floor(v*y)+')'
 function stroke(x,y,X,Y,width,col){
  c.beginPath()
  c.lineWidth=width;c.strokeStyle=col
  c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 const branches=[]
 function twig(x,y,a,w,d){
  const dx=cos(a),dy=sin(a)
  const X=x+w*dx,Y=y-w*dy
  const col=needle?116:99+r()*35|0
  stroke(x,y,X,Y,d===0?5:d===1?3:1.82,color(col,1.19,.71))
  if(d===2){
   branches.push([x,y,X,Y,a])
  }else{
   const b=2+floor(2*r())
   for(let j=0;j<=b;j++){
    const k=j===b?.926:.207+.605*(j+r())/b
    const shift=j===b?0:(j%2?1:-1)*(.529+.539*r())
    twig(x+k*w*dx,y-k*w*dy,a+shift,w*(.491+.226*r()),d+1)
   }
  }
 }
 c.lineCap='round'
 // Several small branching ends per spray, with gaps between sprays.
 for(let j=0;j<n;j++){
  const a=PI*(.5+.774*(j%2?1:-1)*j/n)+r()*.213
  twig(256,278,a,(67+36*r())*(j%2?1:.907),0)
 }
 branches.sort((a,b)=>b[1]-a[1])
 for(const [x,y,X,Y,a]of branches){
  if(needle){
   for(let s of [-1,1])for(let j=0;j<13;j++){
    const t=j/13,angle=a+s*(.396+.748*r()),w=11+22*r()
    const u=x+(X-x)*t,v=y+(Y-y)*t
    stroke(u,v,u+cos(angle)*w,v-sin(angle)*w,1.574+r()*2.361,color(125+126*r()|0,.91,.915))
   }
  }else{
   const k=i===2?8:5
   for(let j=0;j<k;j++){
    const t=(j+r())/k
    const u=x+(X-x)*t,v=y+(Y-y)*t
    const rot=a+(j===k-1?0:(j%2?-1:1)*(.623+.86*r()))
    const value=105+floor(150*r()**.831)
    const size=(19+r()*22)*(i===2?.701:1)
    c.save()
    c.translate(u,v);c.rotate(-rot);c.scale(1,.56+.56*r())
    leaf(c,i,size,color(value,.968+r()*.12,.864+.142*r()),'#fff7d981')
    c.restore()
   }
  }
 }
}
function bark(c,tile){
 const r=random(67033+tile*147),plane=tile===14,birch=tile===15
 c.fillStyle=birch?'#deded9':'#b7b1ae'
 c.fillRect(0,0,512,512)
 for(let i=0;i<4200;i++){
  const x=512*r(),y=512*r()
  const w=1+r()*(birch?33:9),h=(r()*r()*(birch?4:58)+.861)
  const n=119+131*r()|0
  c.fillStyle=birch&&r()<.071?'#493a32bb':'rgba('+n+','+n+','+n+',.568)'
  c.beginPath()
  c.ellipse(x,y,w,h,plane?(r()-.5)*1.37:(r()-.5)*.348,0,TAU);c.fill()
 }
 if(plane){
  for(let i=0;i<280;i++){
   const x=r()*512,y=r()*512,w=8+26*r()
   c.fillStyle=['#f8edd5d9','#6a644cd1','#7b755acc','#cbc8a4d5'][i%4]
   c.beginPath()
   for(let j=0;j<22;j++){
    const a=TAU*j/22,s=w*(.524+r()*.513)
    c.lineTo(x+cos(a)*s,y+1.135*sin(a)*s)
   }
   c.closePath()
   c.fill()
  }
 }else if(!birch){
  for(let i=0;i<842;i++){
   let x=r()*512,y=r()*512
   const n=(tile===12?6:12)*r()+2
   c.beginPath()
   c.moveTo(x,y)
   for(let j=0;j<n;j++){
    x+=r()*10.11-5.1;y+=3+6*r()
    c.lineTo(x,y)
   }
   c.lineWidth=1.42+r()*5.78;c.strokeStyle='#fff8e663';c.stroke()
   c.lineWidth=.946+r()*3.17;c.strokeStyle='#281b16ad';c.stroke()
  }
 }
}
export function arborAtlas(){
 const c=document.createElement('canvas')
 c.width=c.height=2048
 const ctx=c.getContext('2d')
 for(let k=0;k<16;k++){
  ctx.save()
  ctx.translate(k%4*512,floor(k/4)*512)
  ctx.beginPath()
  ctx.rect(k>=12?0:4,k>=12?0:4,k>=12?512:504,k>=12?512:504)
  ctx.clip()
  if(k<12)sprays(ctx,k)
  else bark(ctx,k)
  ctx.restore()
 }
 const texture=new T.CanvasTexture(c)
 texture.anisotropy=4
 return staticTexture(texture)
}
