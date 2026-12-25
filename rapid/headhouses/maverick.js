// The Maverick Square entry occupies most of the narrow bus island.
// At Lewis Mall a shorter bank of glass and a lift face the path.
import {descent,doors,pad,curtain,fareGate,ticket,bench,rail,quad,sides,
  metal,bright,frame,ink,led,stone,frost} from '../entrances/kit.js'
import {word,roundel} from '../entrances/wayfinding.js'
import {fascia,routePanel,pylon} from './signs.js'

const {PI,sin,cos,min}=Math
const navy=0x123f70,blue=0x0c579b,steel=0x78868b,cream=0xe9e6d9,pearl=0xbcbbb6
function arch(K,p,main){
 const {w,d}=p,{b,t}=K.pair(p)
 const run=d+(main?1.71:1.02),edge=main?1.401:.766
 const r=w/2+(main?.362:.419),rise=main?1.746:.968,h=main?3.934:3.334
 const n=main?20:14,count=main?8:5
 const at=(i,z,k=0)=>[r*(2*i/n-1),h+rise*Math.sin(PI*i/n)+k,z]
 const rim=(a,b,d)=>[at(a,d),at(b,d),at(b,d,-.235),at(a,d,-.235)]
 for(let i=0;i<n;i++){
  const l=edge-run
  const A=at(i,edge),B=at(i+1,edge),C=at(i+1,l),D=at(i,l)
  quad(K.B,b,[A,B,C,D],i%2?0x91a1a2:0x9ba5a4)
  quad(K.B,b,[at(i,edge,-.221),at(i,l,-.221),at(i+1,l,-.221),at(i+1,edge,-.221)],pearl)
  quad(K.B,b,rim(i,i+1,edge),0x5d6b76)
  quad(K.B,b,rim(i+1,i,l),steel)
  b.beam(A,D,.033,steel,4)
  for(const z of [edge,edge-.538,l])t.beam(at(i,z,-.034),at(i+1,z,-.034),.049,bright,6)
  // Angled clerestory lights at both ends of the barrel vault.
  for(const z of [-.112,-d+.123]){
   const a=at(i,z,-.241),m=at(i+1,z,-.241)
   quad(K.G,t,[[a[0],h-.441,z],[m[0],h-.441,z],m,a],frost)
   if(i%2===0)t.block(a[0],h-.44,z,.052,a[1]-h+.42,.073,steel)
  }
 }
 for(let k=0;k<=count;k++){
  const z=edge-.41-k*(run-.561)/count
  for(let i=0;i<n;i++)b.beam(at(i,z,-.268),at(i+1,z,-.268),.114,steel,4)
  if(k>=1&&k<=count-1){
   b.block(0,h-.583,z,w-.04,.141,.067,metal)
   for(const s of sides){
    const x=s*.268*w
    t.beam([x,h-.501,z],[s*.264*w,h+.49*rise,z],.032,steel)
    t.beam([x,h-.482,z],[s*.421*w,h-.214+.289*rise,z],.029,steel)
    t.block(x,h-.658,z,1.628,.078,.203,led,16)
   }
  }
 }
 for(const s of sides){
  b.block(s*r,h-.231,edge-run/2,.137,.248,run,bright)
  b.block(s*(r-.019),h-.298,edge-run/2,.162,.099,run,navy)
  t.block(s*r*.954,h-.327,edge-run/2,.102,.049,run-.129,led,16)
  const wall=K.pair(p,s*(w*.5-.134),-d*.5,-s*PI/2)
  curtain(wall,0,0,d-.061,h-.303,count*2,steel,.298)
  wall.b.block(0,-.534,0,d,.833,.29,0xaca394,4)
  wall.b.block(0,.275,0,d,.116,.329,steel)
  for(let k=1;k<count;k++){
   const a=d*(k/count-.5)
   wall.b.block(a,-.079,-.175,.187,h-.023,.232,bright)
   wall.t.block(a,1.026,.04,.069,1.781,.119,steel)
  }
  // Pair of visible drainpipes landing in granite sleeves.
  for(const z of [-.263,-d+.393]){
   b.lathe(s*(w/2-.203),z,[[.165,-.22],[.165,.446],[.117,.568],[.117,h-.11]],steel,10)
   for(const y of [.421,1.783,h-.478])t.block(s*(w/2-.203),y,z,.32,.055,.32,bright)
  }
 }
 return h-.443
}
function entry(K,p,main){
 const {w,d}=p,{b,t,gl}=K.pair(p)
 const h=arch(K,p,main)
 const span=main?6.221:3.743
 const cnt=main?6:4
 doors(K,p,0,-.117,span,cnt,{open:2,color:steel})
 for(const s of sides){
  const x=s*(w+span)/4,a=(w-span)/2
  curtain(K.pair(p),x,-.111,a-.079,h,main?3:1,metal,.137)
  b.block(s*(span/2+.109),.062,-.156,.237,h,.305,bright)
  t.block(s*(span/2+.118),.238,.023,.136,.671,.042,steel)
  t.block(s*(span/2+.118),.749,.039,.061,.097,.022,0x57bf83,16)
  b.block(s*(w/2-.319),-.38,-.259,.366,h+.627,.376,steel)
  b.block(s*(w/2-.32),h-.286,-.246,.493,.218,.743,metal)
 }
 gl.panel(0,2.387,-.113,span,h-2.387,frost)
 fascia(K,t,0,2.502,.205,main?5.606:4.366,main?.873:.623,'ALL TRAINS')
 for(const s of sides)t.beam([s*span*.32,3.138,-.008],[s*span*.32,h+.763,-.025],.027,ink)
 if(main){
  routePanel(K,t,4.475,.724,.075,1.156)
  // Matte charcoal stripe and push-to-open buttons on the lobby glass.
  for(const s of sides){
   t.block(s*4.34,.929,-.047,2.224,.076,.066,steel)
   t.block(s*4.34,2.37,-.047,2.224,.108,.097,metal)
  }
  fareGate(K,p,-.42,-2.84,6)
  ticket(K,p,-4.893,-2.7,PI/2)
  ticket(K,p,-4.893,-1.686,PI/2)
 }
 // The rear equipment wall leaves the stairs and both handrails visible.
 const [l,r,back,front]=p.well
 b.block(0,-.27,-d+.159,w-.257,h+.467,.238,0x63737a,6)
 b.block(0,.323,-d+.328,w-.318,.196,.126,blue)
 for(const [a,c]of [[-w/2,l],[r,w/2]])b.block((a+c)/2,-.35,-d/2,c-a,.429,d,stone,4)
 b.block((l+r)/2,-.34,front/2,r-l,.422,-front,stone,4)
 b.block((l+r)/2,-.34,(back-d)/2,r-l,.422,d+back,stone,4)
 descent(K,p,{band:navy,belt:main?2:1,split:main,sign:'↓    Blue Line'})
 rail(t,l-.074,back,front)
 rail(t,r+.074,back,front)
 word(K,t,0,1.577,-d+.305,main?3.427:2.446,.411,'All trains   ↓','#0d4581')
 // Frosted shaft with stainless lift doors and an illuminated call panel.
 const X=main?4.077:2.273,W=main?1.938:1.154,z=main?-5.325:-2.985
 b.block(X,.082,z-.876,W,3.029,1.692,steel,6)
 for(const s of sides){
  t.block(X+s*.217*W,.123,z,W*.423,2.08,.123,0x485358)
  gl.panel(X+s*.217*W,.568,z+.069,W*.292,1.27,0xb8cfce)
 }
 word(K,t,X,2.259,z+.013,W-.091,.412,'⇅   Lift','#134a7e')
 K.light(p,0,h,.242,.729)
 K.light(p,0,2.842,front,.38)
}

function paving(K,p){
 const P=K.plaza(p)
 pad(P,-5.96,5.96,-.092,7.682,0xa35e41,2)
 for(let i=0;i<4;i++)P.path(-5.96,1.72*i+1.563,5.96,1.72*i+1.563,.067,0xccab8d,4,.083)
 const center=3.772
 for(const [r,c,h]of [[2.862,0x806859,.094],[2.734,0x372f2e,.103],[2.363,0xd5c6b0,.109]]){
  const pts=Array.from({length:56},(_,i)=>[r*cos(i*PI/28),center+r*sin(i*PI/28)])
  P.surface(pts,c,4,h)
 }
 P.path(-1.645,center-1.033,1.645,center-1.033,.708,0x2c2727,4,.117)
 P.path(0,center-1.006,0,center+1.642,.762,0x2c2727,4,.117)
 for(const s of sides){
  P.path(5.611*s,-.089,5.611*s,7.669,.177,0xd5b880,4,.09)
  const f=K.plane(p,5.217*s,3.674,0,K.level(p,5.217*s,3.674))
  f.lathe(0,0,[[.179,-.136],[.179,.147],[.105,.263],[.083,2.62]],frame,9)
  K.post(p,5.217*s,3.674,.136)
  f.block(0,2.344,0,.53,.457,.087,blue)
  word(K,f,0,2.389,.109,.487,.341,'BUS','#0b4588')
  f.block(0,1.826,0,.531,.497,.089,cream)
  word(K,f,0,1.862,.109,.47,.419,s>0?'120':'116','#fffce2','#141927')
 }
}
export function maverick(K,{square,lewis}){
 entry(K,square,true)
 paving(K,square)
 roundel(K,square,-3.971,3.826,1.153,1.346)
 pylon(K,square,3.942,1.118,{angle:-.262})
 entry(K,lewis,false)
 const P=K.plaza(lewis)
 pad(P,-4.672,4.634,-.074,7.117,0xac735b,2)
 P.path(-3.627,.635,-3.627,7.078,.147,cream,4,.09)
 P.path(3.627,.635,3.627,7.078,.147,cream,4,.09)
 pylon(K,lewis,3.712,1.637,{angle:-.412,disc:true})
 bench(K,lewis,-3.728,3.676,3.703,PI/2)
}
