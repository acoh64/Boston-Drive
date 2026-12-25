import * as T from 'three'
import {batch} from './architectural.js'
import {pathKit} from './footbridges.js'
import {areaDetail,site,shrub} from './publicWorks.js'
import {ink,rect,panelAtlas} from './panels.js'
import {lamp} from './spans.js'
import {launchAxis} from './northPoint.js'

const {min,max,sin,cos,abs,hypot,ceil}=Math
const rock=0xa7a294,wall=0xbdb9ab,iron=0x233031,verde=0x316963,rail=0x475355,pewter=0x869395

function bridge(scene,g,B,art,b){
 const high=b===g.north.paths.girder
 const w=b.w-.079,shade=high?0x252d33:verde
 const {pos,frame,beam,quad}=pathKit(B,b)
 const fence=art.plate(high?'net':'posts',320,104,(c,w,h)=>{
  if(high){
   c.strokeStyle='#495658';c.lineWidth=1.7
   for(let x=-100;x<w+140;x+=16)for(let a of [-1,1]){
    c.beginPath();c.moveTo(x,0);c.lineTo(x+a*h,h);c.stroke()
   }
  }else for(let i=0;i<20;i++)rect(c,i*16,0,3.3,h,'#20534c')
  rect(c,0,95,w,6,high?'#535b5c':'#295954')
 })
 function toll(d,i){
  const f=frame(d,i*(w-.072),i)
  f.lathe(0,0,[[.21,0],[.188,.26],[.126,.39],[.102,.599],[.066,4.11],[.093,4.142],[.076,4.313],[0,4.486]],iron,9)
  f.beam([0,3.595,0],[0,4.263,-.82],.038,iron)
  f.beam([0,4.263,-1.151],[0,4.263,.115],.057,iron)
  f.lathe(0,-.963,[[.294,3.927],[.286,3.987],[.139,4.137],[.079,4.26]],iron,9)
  f.lathe(0,-.963,[[.025,3.722],[.133,3.752],[.222,3.923],[.208,3.972]],0xffedc8,8,16)
  lamp(scene,f.p(0,3.773,-.986),.558,0xffe7ae,b.y(d))
 }
 // Symmetric inclined space truss. The walking deck rises and falls
 // independently of the Warren diagonals as the path crosses the slip.
 const half=3.216
 function build(d,D,j){
  const end=d<2||D>b.length-3
  const strut=high&&d>63&&D<b.length-43
  const h0=strut?1.68:1.164,l=strut?-1.18:-.483
  beam(d,D,0,0,-.359,.31,2*w+.14,high?pewter:verde)
  quad(d,D,-w,w,-w,w,-.049,-.049,-.049,-.049,high?wall:0x737572,4)
  quad(d,d+.027,-w,w,-w,w,-.04,-.04,-.04,-.04,0x545654)
  for(const i of [-1,1]){
   const a=i*w,m=a+i*.104,u=a+i*.491
   beam(d,D,a,a,-.063,.174,.146,shade)
   beam(d,D,a,a,1.164,.063,.082,shade)
   if(!(b===g.north.paths.slip&&i===1&&abs(b.links[0].d-(d+D)*.5)<2.463)){
    frame(d,a).block(0,.027,0,.074,1.161,.094,shade)
    fence.face([pos(d,a,.117),pos(D,a,.117),pos(D,a,1.171),pos(d,a,1.171)])
   }
   if(strut){
    const p=pos(d,m,l),q=pos(D,m,l),r=pos(d,u,h0),s=pos(D,u,h0)
    const f=B.frame(0,0,1,0)
    f.beam(p,q,.144,iron,7)
    f.beam(r,s,.136,iron,7)
    f.beam(j%2===0?p:r,j%2===0?s:q,.128,iron,7)
    if(j%2===0){
     f.beam(p,pos(d,0,-.389),.115,iron,7)
     f.beam(p,pos(d,a,-.126),.087,shade,6)
    }else f.beam(r,pos(d,a,.324),.072,shade,7)
   }else{
    beam(d,D,m,m,l,.374,.128,shade)
    if(!end&&!high&&j%7===0)toll(d,i)
   }
  }
 }
 for(let j=0;j*half<b.length-.017;j++)build(j*half,min((j+1)*half,b.length),j)
 for(const d of b.posts){
  const f=frame(d)
  if(high){
   const truss=d>=64&&d<b.length-42
   f.block(0,-17,0,1.314,14.363,1.82,rock,4)
   for(const i of [-1,1]){
    f.beam([0,-3.742,i*.49],[0,-.764,i*(w-.086)],.48,wall,7)
    f.block(0,-1.314,i*w,1.442,.263,.898,rock,4)
    f.block(0,truss?-1.091:-.982,i*w,.716,truss?.29:.519,.541,iron)
   }
   f.block(0,-1.36,0,1.433,.458,2*w+.68,wall,4)
  }else{
   f.block(0,-10,0,1.34,9.336,2*w-.542,rock,5)
   f.block(0,-.976,0,1.519,.541,2*w+.141,wall,4)
   f.block(0,-.436,0,1.126,.152,2*w-.118,iron)
  }
 }
}
function headwall(S,B,scene,art){
 const f=S.F(0,0)
 const gate=art.plate('traffic',198,150,(c,w,h)=>{
  rect(c,0,0,w,h,'#f7f2e1',7);rect(c,4,4,w-8,41,'#b32717',4)
  ink(c,'DANGER',99,27,32,176)
  ink(c,'DUCK BOAT',99,68,26,173,'#2d2b2a','900')
  ink(c,'CROSSING',99,96,25,170,'#2d2b2a','900')
  ink(c,'KEEP CLEAR',99,129,22,172,'#9c2919','800')
 })
 const fence=art.plate('diamond',322,198,(c,w,h)=>{
  c.lineWidth=2.6;c.strokeStyle='#637277'
  for(let x=-210;x<w+220;x+=16.1)for(let i of [1,-1]){
   c.beginPath();c.moveTo(x,0);c.lineTo(x+i*h,h);c.stroke()
  }
 })
 // Ground-grade apron. Use the same draped concrete as the paths so
 // the last pair of wheels stays on the slope right down to the river.
 const corners=[[-26.44,-4.57],[-24.18,4.57],[.048,4.598],[.048,-4.607]]
 S.surface(corners,0x938e80,4,.026,1.97)
 for(let i=0;i<81;i++){
  const x=-24+i*.296
  S.path(x,-4.577,x,4.573,i%12?.018:.036,i%12?0x726f63:0x524f49,0,.033)
 }
 for(const i of [-1,1]){
  S.path(-26,i*3.831,0,i*3.877,.136,0xefd77a,0,.042)
  S.path(-24,i*1.179,-3,i*.973,.37,0x635f54,4,.034)
  const nodes=(i===1?[[-24,5],[-17,5],[-11,5],[-5,4.91],[0,4.63],[9,4.86],[25,6.75],[32,7.76],[35,9.18],[20.8,27.2]]:
    [[-24,5],[-17,5],[-11,5],[-5,4.87],[0,4.63],[7,4.98],[28,7.13],[39,6.94],[42,6.39],[54,5.98]]).map(([x,z])=>[x,z*i])
  for(let n=1;n<nodes.length;n++){
   const [p,q]=nodes[n-1],[a,h]=nodes[n],w=hypot(a-p,h-q),M=S.F((p+a)*.5,(q+h)*.5,(a-p)/w,(h-q)/w)
   const H=n<4?2.644:2.544,edge=i*.197
   M.block(0,-2,i*1.224,w+.061,H+1.89,2.384,0x959180,5)
   M.block(0,H-.265,edge,w+.06,.301,.603,wall,4)
   M.block(0,-.427,-i*.046,w+.047,.606,.133,0x48493e,5)
   for(let a=0;a<w;a+=1.86){
    const z=a-w/2
    M.block(z,H,edge,.062,1.164,.069,rail)
    M.block(z,H+.894,edge,.089,.183,.084,pewter)
    if(n>4){
     M.block(z,-.106,-i*.093,.221,2.632,.17,0x534d3e,4)
     M.block(z,2.32,-i*.096,.246,.117,.192,0xe2dfd5)
    }
    if(n<=6)S.post(p+(a/w)*(nodes[n][0]-p),q+(a/w)*(h-q),.19)
   }
   for(let r=0;r<4;r++)M.block(0,H+.142+r*.327,edge,w+.076,r===3?.083:.044,.076,rail)
   if(n>=5&&n<=8){
    for(let j=0;j<w;j+=.81){
     const X=j-w/2
     M.lathe(X,i*(.832+.311*sin(j)),[[1.076,.063],[.969,1.513],[.648,2.279+.395*cos(j*3.124)],[0,2.651+.256*cos(j)]],j%2<1?rock:0x817e74,6,4)
    }
   }
  }
  for(let j=0;j<5;j++){
   const x=-31+j*3.26,z=i*5.012,y=S.Y(x,z)
   f.beam([x,y-.31,z],[x,y+2.128,z],.061,pewter)
   const Y=S.Y(x+3.26,z)
   f.beam([x,y+2.064,z],[x+3.26,Y+2.064,z],.049,pewter)
   fence.face([f.p(x,y,z),f.p(x+3.26,Y,z),f.p(x+3.26,Y+2.067,z),f.p(x,y+2.067,z)])
  }
  const sign=S.F(-20.51,4.744*i,0,1,S.Y(-20.51,4.744*i))
  sign.block(0,-.119,0,.094,2.894,.069,pewter)
  sign.block(0,1.441,0,1.06,.806,.081,wall)
  gate(sign,0,1.442,.045,1.054,.798)
  for(let j=0;j<2;j++){
   const m=S.F(-11+j*26,6.19*i,0,1,2.53)
   m.lathe(0,0,[[.138,0],[.115,.302],[.083,4.97],[.135,5.084],[0,5.142]],verde)
   m.beam([0,4.952,0],[-i*.806,4.417,0],.044,verde)
   m.block(-i*.784,4.383,0,.689,.213,.322,0x545f5e)
   m.block(-i*.784,4.336,0,.594,.066,.288,0xffe7b2,16)
   lamp(scene,m.p(-i*.784,4.31,0),.786,0xffdda2,1.212)
  }
 }
}

export function slipway(scene,g,mat){
 const B=batch(T,mat),group=new T.Group(),art=panelAtlas(512,{lit:true})
 const r=launchAxis,S=site(B,g,r.x,r.z,Math.atan2(r.v,r.u))
 S.clear((d,l)=>d>-63&&d<67&&l>-56&&l<31||d>-109&&d<=-63&&l>-15&&l<16)
 const f=S.F(0,0)
 headwall(S,B,scene,art)
 for(const b of Object.values(g.north.paths))bridge(scene,g,B,art,b)
 for(const [x,z,s] of [[-28,-10,.872],[-24,27,.793],[-11,-17,.826],[-34,12,.594],[-48,19,.71],
  [-59,16,.778],[24,-14,.581],[33,-19,.79],[43,-31,.608],[16,12,.816],[6,14,.757],[-15,19,.791],[-17,-22,.73]]){
  S.tree(x,z,s,0xb8b76a)
  for(let i=0;i<5;i++){
   const X=x+sin(i+z)*2.67,Z=z+cos(x+i)*2.39
   shrub(B,f,X,S.Y(X,Z)-.154,Z,3.82,1.362+i*.21,i&1?0x778f4b:0x91a65d,x,5)
  }
 }
 group.add(B.mesh('North Point · slip, overhead truss and park paths'))
 art.finish(group,'Picket railings and crossing signs')
 return areaDetail(scene,'North Bank Bridge',700,-1727,837,group)
}
