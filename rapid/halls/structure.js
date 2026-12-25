import {edge,end,H,overlooks,sides,steel,ink,graphite,cream,red} from './room.js'

const {abs}=Math
function column(k,sign,t,i){
 const {id,face,post,center}=k
 if(abs(t)>45&&abs(t)<63||id==='portr'||id==='davis')return
 if(id==='alfcl'&&abs(t)<29)return
 if(id==='pktrm'&&center&&abs(t)<7)return
 const x=edge+(id==='alfcl'?3.26:2.585),f=face(t,x)
 const y=k.suspension(t,x),round=id==='harsq'||id==='andrw'||id==='alfcl'
 const tiled=id==='brdwy'||id==='knncl'
 const tone=id==='harsq'&&k.dir<0?steel:post
 if(round){
  const r=id==='harsq'?.385:.294
  f.lathe(0,0,[[r+.036,H],[r+.036,H+.158,graphite],[r,H+.204,steel],[r,3.32,tone],
   [r+.018,3.353,steel],[r+.018,3.75,red,0],[r,3.78,steel],[r,y-.41,tone],
   [r+.196,y-.156,tone],[r+.196,y+.066,graphite]],tone,10,tone===steel?6:0)
 }else if(tiled){
  const w=id==='brdwy'?.731:.563
  f.block(0,H,0,w+.048,.186,w+.048,graphite,6)
  // Four independently tiled faces so the pattern wraps the pillar.
  for(const a of sides){
   const front=face(t,x,a),side=k.cross(t,x,a)
   for(const v of [front,side]){
    v.panel(0,H+.156,w*.5,w,3.259-H-.156,id==='knncl'?0xd7d2c6:cream,1)
    v.panel(0,3.259,w*.5,w,.5,red)
    v.panel(0,3.759,w*.5,w,y-3.748,post)
   }
  }
  f.block(0,y-.33,0,w+.343,.34,w+.372,post)
  if(id==='brdwy'){
   const tag=sign.tool(i)
   tag(f,0,2.034,w*.5+.012,.569,.586)
  }
 }else{
  // Riveted I-posts on the cut-and-cover stations.
  f.block(0,H,0,.53,.214,.458,graphite,6)
  f.block(0,H+.18,0,.151,y-H-.362,.281,tone)
  for(const j of sides)f.block(0,H+.175,j*.157,.422,y-H-.364,.078,tone)
  f.block(0,y-.407,0,.706,.418,.601,tone)
  f.block(0,y-.455,0,.752,.075,.64,graphite)
  for(const x of [-.136,.136]){
   for(const h of [H+.236,3.13])f.panel(x,h,.201,.057,.061,steel,6)
  }
  if(id==='pktrm'||id==='dwnxg'){
   for(const s of sides){
    f.beam([0,y-.878,0],[.96*s,y-.153,0],.106,tone,4)
   }
  }
 }
 if(i%4===1){
  // Customer assistance intercom with call button and speaker slots.
  const v=k.cross(t,x,i%8===1?1:-1)
  v.block(0,2.092,.278,.194,.537,.241,graphite)
  v.block(0,2.006,.445,.272,.712,.153,red)
  v.panel(0,2.062,.529,.215,.565,cream)
  v.block(0,2.15,.548,.085,.083,.044,red)
  for(let j=0;j<5;j++)v.panel(0,2.399+j*.034,.537,.14,.013,graphite)
 }
}

function rib(k,t,i){
 const {section,id,face,from,to,height,roof,post}=k
 const f=face(t,0,1)
 if(k.lower&&overlooks(t)){
  // A steel tie spanning the slot carries the lower light fittings.
  f.block(0,5.546,(from+to)*.5,.134,.167,to-from,graphite,6)
  f.block(0,5.687,(from+to)*.5,.193,.057,to-from,steel,6)
  return
 }
 if(section.length===2){
  const x=(from+to)*.5,deep=id==='davis'||id==='alfcl'
  f.block(0,height-(deep?.497:.264),x,deep?.686:.298,deep?.501:.272,to-from,roof,4)
  if(!deep)f.block(0,height-.302,x,.365,.063,to-from,id==='knncl'?post:graphite)
 }else{
  // Follow the actual facets of the vault. The ribs are folded sections,
  // open on top where they disappear into the concrete.
  const h=id==='portr'?.104:.177,w=id==='pktrm'?.215:.153
  const color=id==='portr'?0x908a82:id==='harsq'?0xd6ccb8:roof
  for(let j=1;j<section.length;j++){
   const [a,y]=section[j-1],[b,Y]=section[j]
   const A=f.p(-w,y-h,a),B=f.p(-w,Y-h,b),C=f.p(w,Y-h,b),D=f.p(w,y-h,a)
   k.B.poly([A,B,C,D],color,0,null,1.322)
   k.B.poly([A,B,f.p(-w,Y+.03,b),f.p(-w,y+.03,a)],color)
   k.B.poly([D,C,f.p(w,Y+.03,b),f.p(w,y+.03,a)],color)
  }
 }
 if(id==='sstat'||id==='cntsq'||id==='knncl'||id==='dwnxg'){
  // Power and signal conduits on brackets over the running line.
  const p=face(t,0)
  p.block(0,4.63,0,.162,height-4.617,.073,graphite)
  p.block(0,4.62,0,.116,.062,1.47,steel)
 }
 if(i%4===1&&id!=='portr'){
  const x=edge+1.888,g=face(t,x),h=4.524
  g.block(0,h,0,.085,k.suspension(t,x)-h,.086,graphite)
  g.lathe(0,0,[[.162,h+.07],[.21,h+.03],[.21,h-.061],[.16,h-.079],
   [.118,h-.181,ink],[.028,h-.218,ink]],cream,8)
 }
}

function fixtures(k,t,i){
 const {face,id,light,suspension}=k
 const x=edge+.639,f=face(t,x),y=suspension(t,x)
 const h=id==='alfcl'?4.917:id==='davis'?5.145:id==='portr'?4.96:id==='pktrm'?5.013:4.566
 const warm=id==='alfcl'||id==='davis'
 const wide=id==='sstat'||id==='knncl'
 for(const s of sides)f.block(1.9*s,h+.164,0,.033,y-h-.159,.051,steel)
 f.block(0,h+.062,0,5.722,.128,wide?.539:.402,warm?0x68645b:steel,6)
 // Top-down light emission is explicit. The lining shader treats tag 16
 // as fluorescent glass. Give the glass an exposed side for raking views.
 const run=wide?5.61:warm?4.734:5.351
 for(const j of sides){
  const z=(wide?.128:.087)*j
  const w=wide?.166:.097
  const p=f.p
  const a=p(-run*.5,h,z-w*.5),b=p(run*.5,h,z-w*.5),c=p(run*.5,h,z+w*.5),d=p(-run*.5,h,z+w*.5)
  const col=i%9===1?0xffebd2:light
  k.B.poly([a,b,c,d],col,16)
  k.B.poly([a,b,p(run*.5,h+.063,z-w*.5),p(-run*.5,h+.063,z-w*.5)],col,16)
  k.B.poly([d,c,p(run*.5,h+.063,z+w*.5),p(-run*.5,h+.063,z+w*.5)],col,16)
 }
 if(id==='portr'&&i%2===1){
  const x=k.to-1.876,f=face(t,x)
  f.block(0,4.689,0,5.218,.217,.377,graphite)
  f.panel(0,4.709,.194,5.121,.111,light,16)
  for(const j of sides)f.block(j*1.994,4.882,0,.054,suspension(t,x)-4.88,.052,steel)
 }
}

export function structure(k,sign){
 const {id,center}=k
 for(let i=0;i<24;i++){
  const t=(i-11.5)*end/12
  if(!center){
   if(id!=='portr'||i%2===0||k.lower&&overlooks(t))rib(k,t,i)
   if(!['davis','portr','alfcl'].includes(id)||abs(t)>49||i%2)column(k,sign,t,i)
  }else if(i%2)column(k,sign,t,i)
  fixtures(k,t,i)
 }
 if(center)return
 if(id==='cntsq'||id==='sstat'||id==='knncl'||id==='dwnxg'){
  k.segments((t,T)=>{
   for(const [x,w,c] of [[-.537,.134,0x565856],[-.247,.135,0x885c42],[.329,.26,graphite]]){
    k.slab(t,T,x,x+w,4.69,c,6)
    k.wall(t,T,x,4.69,4.81,c,6)
    k.wall(t,T,x+w,4.69,4.81,c,6)
   }
  })
 }
 if(k.dir>0&&['sstat','cntsq','dwnxg','andrw'].includes(id)){
  for(let i=-11;i<=11;i++){
   const t=i*5.9167,z=k.from,f=k.face(t,z)
   f.block(0,-.214,0,.255,k.vault(z)+.24,.218,graphite,6)
   f.block(0,.092,0,.399,.608,.381,ink,6)
   f.block(0,k.vault(z)-.519,0,.403,.52,.388,graphite)
  }
 }
}
