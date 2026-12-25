import {axis} from './decks.js'
import {lamp,green,granite,lintel} from './spans.js'
import {ink,rect} from './panels.js'

const {sin,cos,PI,min,max,abs}=Math
const grey=0x9ca7a5,web=0x829190,edge=0xc6cfcd,stone=0xa39d94
function piles({b,f,y,run},d,r,mass){
 const h=y(d)-.849,w=mass?8.44:9.211
 // Rounded granite cutwaters. Recess the bedding course below each girder.
 f.block(d,-.92,0,2*r,h+.743,2*w,stone,2)
 for(const s of [-1,1]){
  f.lathe(d,s*w,[[r+.13,-.58],[r+.11,.37,0x72695e],[r,.528],[r*.93,h-.645],[r+.146,h-.472],[r+.157,h-.205],[.017,h-.193]],stone,10,2)
 }
 f.block(d,h-.47,0,2*r+.354,.284,w*2,granite)
 for(const l of [-.8,0,.8])f.block(d,h-.191,l*w,r*1.28,.463,1.106,0x394945)
}
function poles(kit,d,s,bu){
 const {b,frame,scene,y}=kit
 const a=s*(bu?7.322:9.879),f=frame(d,a,s),H=bu?8.84:9.48
 const m=bu?0x3b504b:0x5b6367
 f.lathe(0,0,[[.246,.1],[.227,.513],[.155,.631],[.119,1.109],[.112,1.242],[.082,1.282],[.061,H+.507],[.086,H+.529],[0,H+.695]],m,8)
 f.beam([0,H,0],[0,H+.517,-1.569],.063,m)
 f.beam([0,H+.517,-1.569],[0,H+.519,-2.567],.057,m)
 f.block(0,H+.418,-2.724,.337,.144,.615,m)
 f.block(0,H+.361,-2.721,.27,.058,.541,0xffefb9,16)
 lamp(scene,f.p(0,H+.332,-2.721),1.33,0xffe5b3,y(d,a))
}
function massRamp({b,B,f,stripe,g,frame,art}){
 const r=b.ramp,L=r.length-6.416
 const p=(d,l,h)=>{
  const {x,z}=r.sample(d,l,3.74)
  return [x,b.height(x,z)+h,z]
 }
 const N=43
 for(let i=0;i<N;i++){
  const d=L*i/N,D=L*(i+1)/N
  const s=(l,r,h,k)=>[p(d,l,h),p(d,r,k),p(D,r,k),p(D,l,h)]
  stripe('road',s(-3.188,3.188,.014,.014))
  B.poly(s(-3.28,3.28,-.559,-.559),0x655d56)
  for(const t of [-1,1]){
   const k=t*3.14
   stripe('paint',s(k*.84,k*.88,.019,.019))
   B.poly(s(k,k,-.62,.796),stone,4)
   B.poly(s(k,k+t*.254,.796,.796),lintel)
   B.poly(s(k+t*.254,k+t*.254,.796,-.6),granite)
  }
  if(i%10===6){
   const a=p(d,0,-.54),h=g.height(a[0],a[2])
   if(a[1]>h+.55)B.frame(a[0],a[2]).lathe(0,0,[[.64,h-.432],[.56,a[1]-.252],[.873,a[1]+.013]],granite,10)
  }
 }
 for(const d of [-55,-30,-16,4])for(const s of [-1,1]){
  const a=s*8.794
  f.block(d,-.31,a,1.611,b.height(...b.point(d,a))-.208,1.568,granite,4)
 }
 for(const d of [-42.18,-5.92])for(const s of [-1,1]){
  const t=frame(d,10.831*s,s)
  t.block(0,-.356,0,3.687,.499,.223,0x313534)
  const text=d< -10?'11′ 0″':'12′ 0″'
  kitSign(text,art)(t,0,-.315,.134,3.581,.417)
 }
}
function kitSign(text,art){
 return art.plate('clear'+text,342,54,(c,w,h)=>{
  rect(c,0,0,w,h,'#ffbf16')
  for(const x of [8,54,241,286])for(let j=0;j<3;j++){
   const t=x+j*16
   rect(c,t,13,11,28,'#242426')
  }
  ink(c,'↑  '+text+'  ↓',171,29,39,151,'#141619','900')
 })
}
export function massBridge(kit){
 const {b,f,art,run,y}=kit
 massRamp(kit)
 const supports=[-55,-29,-16.7,4,...Array.from({length:23},(_,k)=>29.036+24.485*k),594]
 for(let i=3;i<supports.length-1;i++)piles(kit,supports[i],i===14?1.755:1.098,true)
 for(let i=1;i<supports.length;i++){
  const a=supports[i-1],c=supports[i]
  const overRoad=a<0
  for(const l of [-8.764,-4.382,0,4.382,8.764]){
   const D=k=>overRoad?.728:1.617+.44*(2*k/8-1)**2
   for(let j=0;j<8;j++){
    const d=a+(c-a)*j/8,q=d+(c-a)/8
    run(d,q,l,l,.294,-D(j),D(j)-.352,0x385350,-D(j+1))
    run(d,q,l,l,.452,-D(j)-.025,.11,0x263d3e,-D(j+1)-.025)
    if(!overRoad&&abs(l)>8)f.block(d,y(d)-D(j)+.111,l,.077,D(j)-.455,.425,grey)
   }
  }
 }
 for(let d=-47,i=0;d<b.b-9;d+=23.32,i++)poles(kit,d,i%2?1:-1,false)
}
function trestle({B,b,g}){
 const a=axis(-2984.8,226.22,-2852.3,105.1)
 const f=B.frame(a.x,a.z,a.u,a.v)
 const red=0x55413a,board=0x674d41
 for(const side of [-1,1]){
  f.block(a.n*.5,2.771,side*2.24,a.n,.86,.351,red)
  f.block(a.n*.5,3.63,side*.722,a.n,.175,.092,0x90816c)
  f.block(a.n*.5,2.716,side*2.24,a.n,.114,.49,board)
 }
 for(let d=0;d<a.n;d+=.91)f.block(d,3.446,0,.252,.218,4.73,board)
 for(let d=0;d<a.n;d+=11.345){
  for(const s of [-1,1]){
   f.block(d,-.344,1.956*s,.317,3.148,.346,red)
   f.beam([d,.171,s*1.945],[d,2.664,-s*1.945],.125,red,4)
  }
  f.block(d,2.616,0,.358,.246,5.264,board)
 }
 g.railBridge=a
}
// High through-arch with suspended deck, lattice crossheads and lagged
// side plates. Travelling south, the double yellow separates 1+2 lanes.
export function buBridge(kit){
 const {B,art,b,f,y,frame,run}=kit
 trestle(kit)
 const bolts=art.plate('gussets',184,124,(c,w,h)=>{
  rect(c,0,0,w,h,'#afb9b8')
  for(let j=0;j<5;j++)for(let i=0;i<8;i++){
   const x=17+i*21,y=18+j*21
   c.beginPath();c.arc(x,y,4,0,2*PI);c.fillStyle='#535860';c.fill()
   c.beginPath();c.arc(x-.8,y-1.5,2.5,0,2*PI);c.fillStyle='#959f9e';c.fill()
  }
 })
 const start=44,L=116,N=20
 const curve=t=>.034+4*t*(1-t)*7.83
 for(const d of [14,44,160,205,231])piles(kit,d,1.356,false)
 for(let i=0;i<48;i++){
  const d=i*b.b/48,D=(i+1)*b.b/48
  for(const l of [-8.224,-3.755,3.755,8.224])run(d,D,l,l,.413,-1.039,.669,web)
 }
 for(let i=0;i<=N;i++){
  const d=start+i*L/N,D=d+L/N
  const h=curve(i/N),H=curve((i+1)/N)
  for(const s of [-1,1]){
   const l=s*7.148,v=y(d,l)
   f.block(d,v-.255,l,.382,h+.646,.486,grey)
   f.block(d,v,l,.147,h+.182,.565,web)
   if(i===N)continue
   for(const k of [0,1.693]){
    run(d,D,l,l,.49,h+k,.446,grey,H+k)
    run(d,D,l,l,.576,h+k,.053,edge,H+k)
    run(d,D,l,l,.57,h+.392+k,.056,edge,H+.392+k)
   }
   for(let j=0;j<4;j++){
    const p=(k,w)=>[d+(D-d)*k*.25,v+h+(y(D)-v+H-h)*k*.25+.38+w*1.38,l]
    f.beam(p(j,0),p(j,1),.112,web,4)
    f.beam(p(j,0),p(j+1,1),.089,grey,4)
    f.beam(p(j,1),p(j+1,0),.089,grey,4)
   }
   bolts(frame(d,l,-s),0,h-.168,.296,1.027,.694)
  }
  if(i<5||i>15||i%2===0)continue
  const top=y(d)+h
  for(const k of [.14,1.92])f.block(d,top+k,0,.325,.213,14.417,grey)
  for(let j=-4;j<4;j++){
   const l=j*1.78,z=l+1.78
   f.block(d,top+.286,l,.243,1.671,.176,web)
   f.beam([d,top+.216,l],[d,top+2,z],.134,grey,4)
   f.beam([d,top+2,l],[d,top+.216,z],.134,grey,4)
  }
  for(const z of [-1,1]){
   f.beam([d,top-.946,z*7.141],[d,top+.197,z*6.317],.187,web,4)
   f.block(d,top+.056,z*5.997,.602,.126,.483,0xffefce,16)
   lamp(kit.scene,f.p(d,top,z*5.997),.73,0xf9e9c3,y(d))
  }
 }
 for(const d of [8,33,169,199,229])for(const s of [-1,1])poles(kit,d,s,true)
}
