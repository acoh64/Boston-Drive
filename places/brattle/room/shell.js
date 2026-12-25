import {M} from './light.js'
import {flights,pitch} from './plan.js'

const oak=0x724125,trim=0x584538,bronze=0x443327,plaster=0xe1d9cd
const low=-5.25,high=5.3
// Widths and sill heights match the West Street exterior. Its door leaf
// swings into this room, through the clear space between the two displays.
function front(b,f,paper,i){
 const inside=b.frame(0,0,-1,0,i*pitch)
 if(i===0){
  for(const [l,r] of [[low,-2.26],[-.86,high]]){
   const x=(l+r)/2,w=r-l
   f.block(x,0,-.847,w,3.17,.025,0x978269,M.oak)
   for(let k=0;k<6;k++)f.block(l+(k+.5)*w/6,0,-.868,.038,2.96,.028,trim,M.oak)
   for(let k=0;k<w-.52;k+=.7){
    const a=l+.48+k
    if(a+.28>r)break
    f.block(a,.98,-.872,.58,.78,.028,0x472e21,M.oak)
    paper.print(Math.floor(6+a*2+16))(inside,-a,1,.895,.54,.74)
   }
   for(const h of [.045,.887,1.888,2.76])f.block(x,h,-.88,w,.075,.066,trim,M.oak)
   f.block(x,0,-.966,w,.81,.18,0x574139,M.oak)
   for(let k=0;k<w-.6;k+=.75){
    f.block(l+.44+k,.09,-1.065,.68,.641,.034,0x875337,M.oak)
    f.block(l+.44+k,.59,-1.094,.16,.036,.06,0xac8742,M.brass)
   }
   f.block(x,.81,-.945,w,.045,.335,0x7d4d2a,M.oak)
  }
  for(const x of [-2.303,-.817])f.block(x,0,-.537,.083,2.62,.704,bronze,M.steel)
  f.block(-1.56,2.58,-.54,1.483,.6,.704,0x372b21,M.steel)
  paper.sign('WEST STREET',true)(inside,1.56,2.652,.9,1.21,.29)
  f.block(-1.56,.001,-1.122,1.267,.008,1.09,0x32241e,M.rubber)
  return
 }
 const sill=i===1?.81:.83,top=i===1?2.98:2.79
 f.block(.025,0,-.278,10.55,sill,.145,plaster)
 f.block(.025,top,-.278,10.55,3.18-top,.145,plaster)
 let edge=low
 for(const x of [-3.99,-1.32,1.34,4.01]){
  const x0=x-.68
  f.block((edge+x0)/2,sill,-.278,x0-edge,top-sill,.145,plaster)
  edge=x+.68
  f.block(x,sill-.076,-.35,1.55,.076,.279,oak,M.oak)
  f.block(x,top,-.341,1.54,.082,.108,trim,M.oak)
  for(const dir of [-1,1])f.block(x+.71*dir,sill,-.339,.056,top-sill,.112,trim,M.oak)
 }
 f.block((high+edge)/2,sill,-.278,high-edge,top-sill,.145,plaster)
 for(let i=0;i<3;i++){
  const x=2.67*i-2.655
  f.block(x,1.27,-.406,.684,.903,.101,oak,M.oak)
  paper.print(13-i)(inside,-x,1.297,.461,.635,.843)
 }
}

function slab(f,opening,y,top){
 function part(l,r,a,d){
  f.block((l+r)/2,y,-(a+d)/2,r-l,.045,d-a,top?0xbdb8a8:0xefeade,top?M.tile:M.ceiling)
 }
 if(opening){
  const edge=opening.a+(opening.i?-1:1)*opening.half
  const [l,r]=opening.i?[edge,high]:[low,edge]
  if(opening.i)part(low,edge,.2,19.19)
  else part(edge,high,.2,19.19)
  part(l,r,.2,11.1);part(l,r,17.44,19.19)
 }else part(low,high,.2,19.19)
}
export function shell(b,paper,i){
 const f=b.frame(0,0,1,0,i*pitch)
 slab(f,flights[i-1],-.045,true)
 slab(f,flights[i],3.16,false)
 for(const x of [-5.293,5.342]){
  const inner=x-Math.sign(x)*.061
  f.block(x,-.51,-9.715,.085,3.77,19.026,plaster)
  // End both trims at the open stairwell. The gallery continues across
  // the slab line, including the prints hung between storeys.
  function moulding(flight,y,w,h,c,m){
   const gap=flight&&Math.abs(flight.a-x)<1.5
   const spans=gap?[[.202,11.1],[17.44,19.228]]:[[.202,19.228]]
   for(const [a,d] of spans)f.block(inner,y,-(d+a)/2,w,h,d-a,c,m)
  }
  moulding(flights[i-1],0,.124,.12,trim,M.oak)
  moulding(flights[i],3.018,.14,.105,0xf3e9dd)
 }
 // Cast-iron pipes beside the rear collection. Low directional signs stay
 // readable from the long, narrow aisles on the opposite side of the shop.
 f.block(.025,-.49,-19.177,10.55,3.775,.122,0xd1cabc)
 f.block(.025,0,-19.055,10.55,.105,.104,trim,M.oak)
 for(const x of [-4.99,4.997]){
  f.beam([x,0,-19.003],[x,3.19,-19.003],.081,0x7e8079,12)
  for(const y of [.16,1.67,2.92])f.beam([x,y,-19.003],[x,y+.054,-19.003],.101,trim,12)
 }
 for(const x of [-3.73,-2.15,-.63,1.05,2.77,4.18]){
  const h=1.25
  f.block(x,.8,-19.064,.96,h,.067,trim,M.oak)
  paper.print((Math.round(x*3)+14+i*4)%16)(f,x,.836,-19.023,.89,h-.072)
 }
 const label=['←  UPSTAIRS','RARE BOOKS  →','RARE BOOK ROOM'][i]
 f.block(.07,2.215,-19.046,2.52,.58,.095,trim,M.oak)
 paper.sign(label,true)(f,.07,2.251,-18.989,2.45,.508)
 for(let j=0;j<10;j++)for(const x of [-3.66,-1.22,1.22,3.66]){
  const d=1.525+1.83*j
  if(flights[i]&&d>10.61&&d<17.94&&Math.abs(x-flights[i].a)<1.02)continue
  f.block(x,3.105,-d,1.216,.052,.607,0xb8b5aa,M.steel)
  f.block(x,3.094,-d,1.135,.012,.518,0xfffae7,M.bulb)
  for(const u of [-.182,.182])f.block(x+u,3.091,-d,.012,.019,.528,0xd6d2c7)
 }
 front(b,f,paper,i)
}

function stair(b,paper,q){
 const {i,a,half,d,end,count}=q,dir=i?-1:1
 const f=b.frame(0,0,1,0,pitch*i)
 const dy=pitch/count,step=(end-d)/count
 const edge=a+dir*half,wall=i?5.3:-5.25
 const m=i?M.oak:M.marble
 const nose=i?0x704326:0xe0dcca,body=i?0x613d27:0xb6b3a9
 for(let j=0;j<count;j++){
  const middle=d+(j+.5)*step,y=j*dy
  f.block(a,0,-middle,half*2,y+dy-.034,Math.abs(step),body,m)
  f.block(a,y+dy-.034,-middle+dir*.008,half*2,.034,Math.abs(step)+.016,nose,m)
  f.block(a,y+dy,-middle+dir*.1,half*2-.105,.002,.029,0x413c34,M.rubber)
 }
 // Fill the reveals between the dropped ceiling and the upper threshold.
 f.block(edge,3.16,-14.27,.065,.54,6.34,plaster)
 f.block(a,3.16,-(d-dir*.036),2*half,.538,.072,plaster)
 function banister(x,z,A,D,h,change=0,n=30){
  const start=[x,h,-z],stop=[A,h+change,-D]
  for(let j=0;j<=n;j++){
   const t=j/n,y=h+change*t,l=x+(A-x)*t,k=z+(D-z)*t
   const endcap=!j||j===n
   f.beam([l,y,-k],[l,y+.926,-k],endcap?.037:.015,0x292521,7)
   if(endcap){
    f.lathe(l,-k,[[.063,y],[.063,y+.117],[.04,y+.144],[.04,y+.759],[.064,y+.779],[.04,y+.841]],bronze,10,M.brass)
   }else f.beam([l,y+.58,-k],[l,y+.633,-k],.024,0xa77934,7)
  }
  const bar=(y,r,color)=>f.beam([start[0],h+y,start[2]],[stop[0],h+change+y,stop[2]],r,color,9)
  bar(.195,.019,0x2e2720)
  bar(.968,.048,oak)
 }
 const line=edge-dir*.035
 banister(line,d,line,end,.024,pitch,44)
 banister(line,d,line,end,pitch,0,42)
 banister(wall+dir*.053,d,line,d,pitch,0,11)
 f.beam([wall+dir*.112,1.028,-d],[wall+dir*.112,1.028+pitch,-end],.037,oak,12)
 for(let j=0;j<6;j++){
  const t=(j+.5)/6,y=t*pitch,z=d+t*(end-d)
  f.beam([wall+dir*.112,y+1.01,-z],[wall,y+.89,-z],.016,0x211f1b)
 }
 const gallery=b.frame(wall,0,0,-dir,pitch*i)
 for(let j=0;j<9;j++){
  const t=(j+.5)/9,h=t*pitch,z=d+(end-d)*t
  for(let k=0;k<2;k++){
   const center=h+1.15+k*.797
   if(k===1&&t>.85)continue
   gallery.block(z*dir,center,.019,.58,.758,.039,0x4d3321,M.oak)
   paper.print((j+7*k+i*5)%16)(gallery,z*dir,center+.018,.043,.54,.714)
   if((j+k)%3===0)gallery.block(z*dir+.142,center+.081,.046,.18,.055,.01,0xb72923)
  }
 }
}
export function staircase(b,paper){
 for(const f of flights)stair(b,paper,f)
}
