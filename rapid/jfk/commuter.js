import {bench} from '../../publicWorks.js'
import {point,along,across} from './ground.js'
import {jade,iron,steel,light,black,stone,lobby,sides} from './islands.js'
import {walk,pier,solid} from './shelter.js'

const deck=4.762,lip=-28.609,back=-34.11
const at=(d,l,h=deck)=>point(d,l,h)
export function commuter(B,G,g,art){
 const start=14274.693,end=14408.836
 for(let i=0;i<42;i++){
  const a=start+(end-start)*i/42,b=start+(end-start)*(i+1)/42
  const w=b-a,mid=(a+b)*.5
  const strip=(l,r,u,v,c,t=0)=>B.poly([at(a,l,deck+u),at(a,r,deck+v),at(b,r,deck+v),at(b,l,deck+u)],
   c,t,[0,0,(r-l+v-u)/2.4,0,(r-l+v-u)/2.4,w*.425,0,w*.425])
  strip(lip,back,0,0,i%2?0xb9b2a5:0xb2ab9d,4)
  strip(lip,lip,-.214,0,light,4)
  strip(lip,lip-.121,-.214,-.314,stone)
  strip(lip-.121,lip-.121,-1.622,-.313,0x656460,4)
  strip(back,back,-2.366,0,0x9b9288,4)
  const p=(d,l)=>at(d,l,deck+.013)
  for(const [x,y] of [[a,mid],[mid,b]])art.grip.face([p(x,lip),p(x,lip-.628),p(y,lip-.628),p(y,lip)])
  const f=along(B,mid,back,deck)
  f.block(-w*.5,0,0,.069,1.168,.069,iron)
  art.bars(f,0,.114,0,w+.024,1.048)
  if(i%4===0){
   f.block(0,0,.464,.112,4.402,.113,steel)
   f.block(0,4.342,.874,.625,.248,1.575,iron)
   f.block(0,4.327,.893,.581,.046,1.448,0xfff1ca,16)
  }
 }
 for(const d of [14282,14303,14331,14364,14396]){
  const f=along(B,d,back+.461,deck)
  for(const s of sides)f.block(s*1.427,0,0,.112,2.65,.145,steel)
  f.block(0,1.816,0,3.338,.759,.125,black)
  for(const s of sides)art.commuter(along(B,d,back+.461,deck,s),0,1.845,.084,3.263,.692)
  bench(f,0,.53,2.158)
 }
 for(const d of [start,end]){
  const f=across(B,d,(lip+back)*.5,deck)
  f.block(0,-2.054,0,lip-back,2.053,.084,stone,4)
 }
 // Rebuild the long gabled stair/ramp canopy recorded in the city
 // survey. It is a passage to the Old Colony platform, open underneath.
 const rise=[1878.6,4.073,3638.073]
 const top=[1875.066,11.01,3624.289]
 walk(B,G,art,rise,top,2.655,'glass',true)
 walk(B,G,art,rise,at(14251.28,-32.341,4.043),2.861)
 walk(B,G,art,at(14251.28,-32.341,4.043),at(start,-32.341),2.861)
 const f=along(B,14264.66,-32.341)
 for(const s of sides){
  const at=(x,y,l)=>f.p(x,y,s*l)
  for(const [l,r,u,v,c] of [[0,2.491,8.821,7.451,0x8a9493],[0,2.491,8.671,7.312,light],[2.491,2.491,7.174,7.451,jade]]){
   B.poly([at(-15.177,u,l),at(-15.177,v,r),at(15.177,v,r),at(15.177,u,l)],c,6,[0,0,1,0,1,13,0,13])
  }
  for(let x=-14.861;x<15.1;x+=5.953){
   f.block(x,3.068,s*2.034,.115,4.442,.121,jade)
   f.beam([x,7.403,s*2.204],[x,8.675,0],.086,steel,4)
  }
 }
 const sign=B.frame(top[0],top[2],-.99,-.141,top[1])
 sign.block(0,2.37,0,3.443,.745,.176,black)
 art.commuter(sign,0,2.396,.103,3.35,.691)
 walk(B,G,art,at(14322.94,-31.624),at(14310.29,-31.624,lobby),2.652,'open',true)
 for(const l of [-30.259,-33.176]){
  const [x,,z]=at(14308.38,l)
  pier(B,g,x,z,lobby-.444,.663)
 }
 // A narrow collision shape under the platform leaves the busway and
 // Old Colony Avenue open to drivers and walkers.
 const d=(start+end)*.5
 solid(g,along(B,d,(lip+back)*.5),end-start,lip-back,1.573)
 solid(g,along(B,14259.214,-32.348),31.098,3.383,3.814)
}
