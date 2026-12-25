import * as T from 'three'
import {batch} from '../../architectural.js'
import {panelAtlas,ink,rect} from '../../panels.js'
import {offset} from '../common.js'
import {colors,stub} from './ticket.js'

const {sin,cos,PI}=Math
const brass=0xdfb55f,bronze=0x976e3c,ivory=0xf6e0b0,leather=0x392827,lacquer=0x2e2830
function canopy(B,f,lamp,shade){
 // Twelve radial seams. The stretched cloth droops between the ribs
 // and terminates in a scalloped valance with a contrasting hem.
 const center=-.14
 f.beam([0,.9,center],[0,2.98,center],.026,bronze,10)
 f.lathe(0,center,[[.026,2.93],[.087,2.941],[.081,2.99],[.036,3.021],[.019,3.095],[0,3.125]],brass,12)
 const h=(r,t)=>2.98-.62*r-.063*r*sin(PI*t)-.046*sin(PI*r)
 const point=(j,r,t,dy=0)=>{
  const a=(j+t)*PI/6
  return [r*.843*cos(a),h(r,t)+dy,r*.849*sin(a)+center]
 }
 const at=(...args)=>f.p(...point(...args))
 for(let j=0;j<12;j++){
  const color=j%2?shade:ivory
  f.beam([0,2.956,center],point(j,1,0),.0095,brass)
  f.beam([0,2.423,center],point(j,.57,0,-.035),.007,bronze)
  for(let k=0;k<6;k++){
   const u=k/6,v=(k+1)/6
   for(let i=0;i<4;i++)B.poly([at(j,i/4,u),at(j,(i+1)/4,u),at(j,(i+1)/4,v),at(j,i/4,v)],color,0,null,[.93,.89,.89,.93])
   const drop=t=>-.104-.051*sin(PI*t)
   for(const [d,D,tint] of [[0,.019,brass],[.019,.036,color],[.036,.065,brass]]){
    B.poly([at(j,1,u,d?drop(u)+.065-d:0),at(j,1,v,d?drop(v)+.065-d:0),
     at(j,1,v,drop(v)+.065-D),at(j,1,u,drop(u)+.065-D)],d? tint:color)
   }
  }
  const [x,y,z]=point(j,.94,0,-.127)
  lamp.lathe(x,z,[[0,y+.016],[.019,y],[.022,y-.031],[.014,y-.047],[0,y-.051]],0xffd28b,7)
 }
}
function kiosk(B,light,art,run,q,g,desk){
 const {x,z}=q.stand,y=g.height(x,z)+.133
 const yaw=q.yaw-.602,a=cos(yaw),b=-sin(yaw)
 const f=B.frame(x,z,a,b,y),lamp=light.frame(x,z,a,b,y)
 const [paint,shade,piping]=colors[run.accent]
 // A fluted wooden podium with panels, brass corners and return slot.
 f.block(0,.045,0,.76,.966,.463,shade)
 for(const [h,w,d,t,j]of [[-.057,.802,.489,.162,leather],[.102,.788,.47,.017,brass],
  [.914,.784,.478,.029,bronze],[.943,.82,.495,.014,brass],[.957,.872,.535,.076,leather],
  [1.028,.809,.49,.018,paint]])f.block(0,h,0,w,t,d,j)
 for(const i of [-1,1]){
  for(const l of [-1,1]){
   f.block(i*.352,.131,l*.223,.034,.775,.034,brass)
   f.block(i*.329,.136,l*.225,.016,.767,.029,bronze)
   for(const h of [.215,.852])f.block(i*.352,h,l*.223,.041,.029,.04,ivory)
  }
  f.block(i*.385,.249,0,.022,.54,.34,bronze)
  f.block(i*.396,.277,0,.012,.487,.293,paint)
  for(const k of [-1,0,1])f.block(i*.404,.295,.089*k,.006,.451,.006,shade)
 }
 f.block(0,.19,.239,.581,.61,.018,brass)
 f.block(0,.21,.252,.544,.572,.017,paint)
 f.block(0,.818,.242,.27,.039,.036,bronze)
 f.block(0,.829,.262,.231,.016,.004,lacquer)
 const logo=art.plate('north-end',188,151,c=>{
  rect(c,0,0,188,151,shade)
  for(const k of [-1,0,1])ink(c,'✦',94+29*k,31,23,28,'#edc787')
  ink(c,'VALET',94,76,44,169,'#fff0c6','bold 44px Georgia, serif')
  ink(c,'NORTH END',94,118,19,153,'#edc787')
  rect(c,65,140,58,2,'#dbb87c')
 })
 logo(f,0,.297,.276,.495)
 // Key drawers and fobs on the rear. A folded register and pen stay
 // tucked behind the lip so the guest placard remains legible head-on.
 for(let k=0;k<4;k++)for(let j=0;j<3;j++){
  const X=k*.145-.218,Y=j*.236+.226
  f.block(X,Y,-.243,.135,.222,.026,paint)
  f.block(X,Y+.115,-.266,.077,.034,.028,brass)
  f.block(X,Y+.077,-.276,.047,.013,.035,bronze)
 }
 f.block(-.137,1.054,.041,.293,.021,.216,ivory)
 for(let i=0;i<6;i++)f.block(-.153,1.075,i*.023-.038,.225,.005,.002,bronze)
 f.beam([-.138,1.083,-.056],[-.021,1.085,.137],.007,lacquer,8)
 for(const i of [-1,1]){
  const X=.34*i
  f.lathe(X,-.01,[[.057,1.045],[.052,1.089],[.02,1.098],[.02,1.265]],brass,9)
 }
 f.block(0,1.208,0,1.052,.887,.113,shade)
 f.block(0,1.214,.01,1.032,.864,.124,brass)
 f.block(0,1.236,.024,.992,.818,.126,lacquer)
 const ticket=art.plate(q.code,222,182,c=>stub(c,q.code,run.accent,'VALET'))
 ticket(f,0,1.247,.106,.963)
 // A matching panel for someone coming back around the block.
 ticket.face([f.p(.48,1.247,-.075),f.p(-.48,1.247,-.075),f.p(-.48,2.035,-.075),f.p(.48,2.035,-.075)])
 for(const i of [-1,1]){
  const X=i*.501
  f.lathe(X,.008,[[.032,2.083],[.034,2.112],[.014,2.125],[0,2.134]],brass,8)
  lamp.beam([X,1.263,.081],[X,2.047,.081],.007,0xffd997)
 }
 if(desk)canopy(B,f,lamp,paint)
 else{
  f.block(0,2.094,0,1.091,.044,.166,leather)
  for(let i=0;i<3;i++){
   const X=.295*(i-1)
   f.beam([X,2.139,.016],[X,2.191,.166],.013,bronze,6)
   f.lathe(X,.174,[[0,2.201],[.041,2.18],[.074,2.13],[.069,2.119]],brass,10)
   lamp.lathe(X,.174,[[.064,2.119],[.029,2.099],[0,2.099]],0xffdda3,10)
  }
 }
 // Small velvet barrier. Individual footers sit at sidewalk height.
 for(const k of [-1,1]){
  const X=k*.602,Z=.38
  const [xx,,zz]=f.p(X,0,Z),foot=g.height(xx,zz)+.118-y
  f.lathe(X,Z,[[.15,foot-.051],[.143,foot+.026],[.093,foot+.045],[.044,foot+.056],
   [.037,foot+.12],[.023,foot+.177],[.023,.749],[.058,.79],[.059,.821],[.029,.843],
   [.049,.877],[.047,.91],[0,.942]],brass,11)
  for(const u of [-1,1]){
   let last
   for(let t=0;t<=8;t++){
    const w=t/8
    const next=[k*(.602-.201*w),.821-.118*sin(w*PI)+.02*w,.38-.151*w+u*.004]
    if(last)f.beam(last,next,.0195,u<0?piping:paint)
    last=next
   }
  }
 }
}
function streetMarks(root,g,run,q,art){
 const bright=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
 const B=batch(T,bright)
 const w=run.width*.5,l=run.length*.5
 const at=(x,z)=>{
  const a=offset(q,x,z)
  return [a.x,g.height(a.x,a.z)+.074,a.z]
 }
 const quad=(x,z,X,Z,c)=>B.poly([at(x,z),at(X,z),at(X,Z),at(x,Z)],c)
 // Surface ribbons follow the grade instead of projecting a flat plane
 // through the downhill paving in the final leg.
 for(const i of [-1,1]){
  for(const j of [-1,1]){
   quad(i*(w-.129),j*(l-.137),i*w,j*(l-1.018),0xffffff)
   quad(i*.51,j*l,i*w,j*(l-.137),0xffffff)
   for(let k=1;k<=4;k++){
    const d=(l-1.3)*(1-k*.217)
    quad(i*(w-.056),j*d,i*w,j*(d+.364),0xe3c88c)
   }
  }
  const marks=[[0,0],[.65,-.38],[.65,-.164],[0,.205]]
  B.poly(marks.map(([x,z])=>at(i*x,z+2.41)),0xffeac1)
 }
 const stencil=art.plate('stencil'+q.code,178,122,c=>{
  rect(c,0,0,178,122,'#253141')
  rect(c,3,3,172,116,'#ffd574',7);rect(c,7,7,164,108,'#293745',4)
  ink(c,q.code,89,64,85,162,'#ffde94','bold 85px Digits, monospace')
 })
 stencil.face([at(-1.05,-1.21),at(1.05,-1.21),at(1.05,.97),at(-1.05,.97)])
 const marks=B.mesh('Reflective bay lines')
 marks.receiveShadow=marks.castShadow=false
 root.add(marks)
 return s=>{
  const here=s.near&&s.spot.q===q
  bright.color.setHex(here&&s.ready?0x71ffc9:here?0xfff8dc:0xffd681)
 }
}

export function stands(root,g,run){
 const B=batch(T,new T.MeshPhongMaterial({vertexColors:true,shininess:35,specular:0x5e4837,side:T.DoubleSide,emissive:0x180f08}))
 const glow=batch(T,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}))
 const art=panelAtlas(512,{pack:true})
 const marks=[]
 for(const q of run.bays){
  kiosk(B,glow,art,run,q,g,q.i===0)
  marks.push(streetMarks(root,g,run,q,art))
 }
 const wood=B.mesh('Brass stands and striped parasol')
 wood.userData.sunCaster=4
 const lights=glow.mesh('Valet lanterns')
 lights.castShadow=lights.receiveShadow=false
 root.add(wood,lights)
 art.finish(root,'Dinner rush claim checks')
 return s=>marks.forEach(paint=>paint(s))
}
