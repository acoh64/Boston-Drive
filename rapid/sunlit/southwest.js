// The Southwest Corridor has a family of related cast and tubular
// structures. The outer curved knees sit *beyond* the six-car loading
// gauge. Their radius follows the cutting at each rib, not the center
// chord of these gently curving stops.
import {paint as p} from './kit.js'
const {ceil,cos,sin,PI}=Math
const sides=[-1,1]

export function viaductWalls(k){
 const rugg=k.stop.id==='rugg'
 const inset=k.path.offset(k.d)+2.244
 for(const t of sides)for(let j=0;j<17;j++){
  const a=(j-8)*7.627
  const f=k.curve(a,inset*t,0,-t)
  const back=rugg?0x8d8f83:0x998d80
  const height=(rugg?2.823:1.798)
  f.block(0,-1.123,0,7.655,height+1.123,.107,back,4)
  f.detail.block(-3.782,-1.044,.071,.107,height+1.043,.038,p.smoke)
  f.detail.block(0,height-.116,.049,7.66,.153,.135,p.putty)
  if(rugg){
   f.block(0,.179,.071,4.924,1.495,.109,p.granite,6)
   for(const x of [-1.163,1.163]){
    f.panel(x,.251,.136,2.234,1.317,0x5f635d,7)
    f.detail.block(x,.888,.155,2.211,.047,.058,p.pewter)
    for(const q of sides)f.detail.block(x+.744*q,.245,.162,.047,1.327,.041,p.rail)
   }
  }
  for(let q=0;q<4;q++)f.detail.block(0,-.596+q*.126,.126,7.695,.062,.096,q===2?p.rail:p.iron)
  if(j%3===1){
   const y=rugg?1.837:1.047
   f.block(0,y,.209,4.772,.63,.113,p.coal)
   k.art.blade(f,0,y+.031,.275,4.698,.568)
  }
 }
}

export function wings(k,a,b){
 const rugg=k.stop.id==='rugg',L=b-a,n=ceil(L/7.237)
 const h=rugg?3.65:3.532
 const w=k.path.offset(k.d)-1.53,outer=k.path.offset(k.d)+2.312
 const color=rugg?0xc9c9ba:0xe4e1d8
 const trim=rugg?0x778589:0xa5a8a3
 for(let j=0;j<=n;j++){
  const x=a+L*j/n
  for(const t of sides){
   const f=k.curve(x,0,0,t)
   const knee=m=>{
    const u=PI*m/14
    return [0,1.729+(h-1.189)*sin(u),w+(outer-w)*cos(u)]
   }
   for(let m=0;m<7;m++){
    const v=knee(m),z=knee(m+1)
    f.beam(v,z,.162,p.porcelain,7)
    f.detail.beam([.201,v[1],v[2]],[.201,z[1],z[2]],.048,trim,5)
   }
   f.block(0,1.394,outer,.458,.441,.384,p.alum,6)
   f.block(0,h-.032,w,.373,.722,.286,p.enamel)
   f.block(0,h-.016,w*.5,.151,.148,w-.031,trim)
  }
  if(j===n)continue
  const span=L/n
  const f=k.curve(x+span/2)
  f.block(0,h,0,span+.095,.382,w*2,color,6)
  f.block(0,h+.364,0,span+.116,.154,w*2+.196,trim,6)
  for(const t of sides){
   f.block(0,h-.082,w*t,span+.133,.612,.19,p.enamel)
   f.detail.block(0,h-.038,(w-.153)*t,span+.075,.079,.128,p.glow,16)
   f.detail.block(0,h-.169,2.917*t,span+.36,.151,.253,p.rail)
   k.strip(f,0,h-.197,2.917*t,span*.872,.072,.18,.634,rugg?0xf3f9ff:0xfff8d7)
   for(let i=1;i<=4;i++){
    const q=w*.193*i
    f.detail.block(0,h-.067,t*q,span+.176,.074,.067,p.putty)
   }
   if(rugg){
    for(const q of [-1,1])f.detail.lathe(q*span*.259,1.311*t,
     [[.264,h-.074],[.237,h-.1,p.steel],[.187,h-.111,p.enamel],[0,h-.111,p.glow,16]],trim,9)
   }
  }
  f.detail.block(0,h-.103,0,span+.084,.108,.418,trim,7)
 }
}
