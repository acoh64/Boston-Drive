import * as T from 'three'
import {batch} from './architectural.js'
import {staticGeometry} from './staticBuffers.js'
import {aperture} from './houses/proportions.js'
import {entrance} from './houses/entry.js'
import {wallPhase} from './cityModel.js'

const {min,max,abs,floor}=Math
const iron=0x232831,ivory=0xede5cd,stone=0xc7b7a1,slate=0x575b59,brick=0x8c4a35
const paint=[0x364537,0x642e25,0x2c393e,0x443933,0x284852,0x6c4b3b,0x64382e]

function stoop(f,x,h,depth,door,wood){
 const {block,panel,beam}=f
 const y=max(.065,h),trim=wood?ivory:stone
 const rise=y>.19?.157:.107,n=max(1,Math.round(y/rise)),step=y/n
 const landing=min(.8,depth-.28*n)
 for(let j=0;j<n;j++){
  const d=landing+.28*(n-j-1)
  block(x,-.226,d*.5,1.65,.22+step*(j+1),d,0x989188,4)
  block(x,step*(j+1)-.056,d*.5+.019,1.69,.06,d+.054,0xb9afa0)
 }
 for(const side of [-1,1]){
  const a=x+side*.713
  if(n>=3){
   beam([a,y+.81,.138],[a,y+.81,landing],.024,iron)
   beam([a,y+.81,landing],[a,step+.81,depth-.25],.028,iron)
   beam([a,y,.155],[a,y+.814,.155],.018,iron)
   for(let i=0;i<n;i++)beam([a,(n-i)*step,landing+i*.28],[a,(n-i)*step+.815,landing+i*.28],.018,iron)
  }
  block(x+side*.58,y,.117,.15,2.204,.224,trim)
  block(x+side*.592,y,.162,.21,.26,.263,trim)
 }
 panel(x,y,.04,1.07,2.17,0x111c21)
 panel(x,y+.056,.063,.965,2.077,door)
 for(const side of [-1,1]){
  panel(x+side*.205,y+.163,.076,.342,.744,0x171611)
  panel(x+side*.205,y+.198,.088,.3,.674,door)
 }
 panel(x,y+1.01,.073,.765,.996,ivory)
 panel(x,y+1.039,.082,.69,.936,0x8d9997,11)
 for(const c of [-1,0,1])panel(x+c*.19,y+1.038,.099,.019,.947,ivory)
 panel(x,y+1.48,.099,.71,.02,ivory)
 block(x-.427,y+.938,.137,.073,.117,.102,0xbf9a57)
 block(x,y+2.172,.118,1.478,.15,.299,trim)
 block(x,y+2.312,.165,1.645,.063,.39,ivory)
 if(!wood){
  for(const side of [-1,1])block(x+side*.557,y+2.1,.158,.239,.102,.266,trim)
  block(x,y+2.371,.124,.19,.132,.245,stone)
 }
 panel(x+.849,y+1.31,.036,.206,.298,iron)
 panel(x+.849,y+1.373,.062,.138,.184,0xffdfa6,16)
}

function detailed(B,r,a,s,g){
 const {base,high,w,tile,u,v,rise,levels,bays,type:t,h,low,flags}=a
 const x=r.X+a.x,z=r.Z+a.z
 if(r.trimmed?.(x+w*u*.5,z+w*v*.5))return
 const f=B.frame(x,z,u,v,base),{block,panel}=f
 const residential=t<9,wood=t===6||t===7,glass=t===10||t===11||t===12||t===21||t===22
 const seed=r.seed,fed=t<2,brown=t===2||t===5
 const light=wood||t===0?ivory:stone
 if(a.entry)for(const s of a.entry.doors){
  s.rise=rise;s.wall=a
  entrance(B,s)
 }
 if(!residential&&!glass&&t!==9&&t!==16)return
 if(w<1.54||h<2.55)return
 if(r.outlets){
  const mx=x+w*u*.5,mz=z+w*v*.5
  for(const shop of r.outlets){
   const dx=mx-shop.x,dz=mz-shop.z
   if((shop.opt.replaceHeight||abs(u*shop.u+v*shop.v)>.75)&&abs(dx*shop.v-dz*shop.u)<max(3.48,(shop.opt.clearance||0)+.15)&&
      abs(dx*shop.u+dz*shop.v)<w*.5+shop.width*.5-.15)return
  }
 }
 const mid=w*.5,ground=base===a.datum
 if(!glass){
  const edge=min(.112,w*.029)
  if(residential&&levels<=7&&!(flags&4)){
   const color=wood?ivory:brown?0xae7961:t===1?0x94634b:seed%4?0xc8ae8d:0x68746a
   block(mid,h-.292,.062,w+.09,.186,.244,color)
   block(mid,h-.115,.138,w+.151,.11,.326,wood?ivory:0x827968)
   block(mid,h-.056,.138,w+.197,.066,.397,0x575049)
   if(wood)for(const q of [edge*.6,w-edge*.6])block(q,.083,.023,edge,h-.263,.086,ivory)
   if((fed||brown)&&w>3.5&&w<20&&seed%3){
    const count=floor(w/.504)
    for(let i=0;i<count;i++)block(w*(i+.5)/count,h-.426,.091,.119,.239,.27,color)
   }
   if(ground&&w>3.17){
    block(w-.176,.156,.094,.075,h-.414,.078,seed%2?slate:0x65554a)
    if(!a.entry)panel(mid,-.344,.04,w,.691,wood?0x656864:0x796858,4)
   }
  }
  if(t===9||t===16||t===4){
   for(let j=1;j<min(levels,9);j++)block(mid,rise*j-.073,.093,w+.032,.136,.259,light)
  }
 }
 if(t===16)return
 let door=-1
 if(!r.doors&&ground&&residential&&(flags&2)&&!s?.length&&w>2.65&&w<33&&rise>2.74){
  door=bays>1?(seed%2?0:bays-1):0
  const q=tile*(door+.5),room=g.nearest(x+q*u,z+q*v)
  const free=room?room.d-room.s.w-.45:1.31
  const depth=min(1.698,max(.39,free)),y=depth<.931?.101:depth<1.26?.288:rise>3.215?.608:.433
  if(depth>.63)stoop(f,q,y,depth,paint[seed%paint.length],wood)
  else door=-1
 }
 if(glass){
  if(ground&&w<80&&h>12){
   for(let i=0;i<=bays;i+=t===21?3:2){
     const bottom=a.entry?.skip[i]||a.entry?.skip[i-1]?rise:0
     block(tile*i,bottom,.047,.091,min(33,h)-bottom,.124,t===21?0x465763:0x556166)
    }
  }
  return
 }
 for(let j=0;j<min(levels,6);j++){
  if(j===0&&s?.length&&ground)continue
  const {w:W,h:H,y:bottom,top}=aperture(a,j)
  if(top>h-.046)continue
  for(let i=0;i<bays;i++){
   if(!j&&(i===door||a.entry?.skip[i]))continue
   const X=tile*(i+.5)
   const granite=[0xb9ac98,0x8d7a69,0x54554e,0xc9c0ad,0x9a897a]
   const lintel=a.entry&&fed?granite[(seed+a.entry.doors[0].k)%granite.length]:light
   block(X,bottom-.159,.065,W+.338,.114,.204,lintel)
   if(wood||t===0||t===1||brown||t===3){
    block(X,top+.074,.062,W+.342,.096,.177,lintel)
    if(!wood&&t!==1)block(X,top+.161,.093,W+.419,.048,.22,t===5?0xba8469:lintel)
   }
   if(!a.entry&&j<3&&tile>W+1.17&&(t===0||wood)&&seed%4===0){
    for(const a of [-1,1])panel(X+a*(W*.5+.34),bottom,.084,.393,H,seed%5?0x273c33:0x37404b,7)
   }
   if(!wood&&brown&&j===1&&seed%7===0){
    block(X,bottom-.08,.258,W+.4,.114,.576,slate)
    for(let b=0;b<10;b++)panel(X+(b-4.5)*(W+.344)/9,bottom,.53,.025,.688,iron)
    block(X,bottom+.668,.53,W+.393,.058,.079,iron)
   }
  }
 }
}

export function joinery(rows,g,atlas){
 const b=batch(T,atlas)
 let count=0
 for(const r of rows){
  if(r.rebuilt)continue
  const stores=g.modelStores?.get(r.id)
  for(let i=0;i<r.nw;i++){
   if(!(r.walls[i*8+7]&1))continue
   const a=wallPhase(r,i)
   if(a.plain||(a.flags&8)||a.low-a.datum>6.4)continue
   detailed(b,r,a,stores,g)
   count++
  }
 }
 if(!count)return
 const m=b.mesh('Street walls | Cornices, sills and steps')
 if(!m.geometry.index.count){m.geometry.dispose();return}
 staticGeometry(m.geometry)
 return m
}
