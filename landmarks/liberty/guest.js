import {wordmark} from './gates.js'

const {max,min}=Math
const clay=0x956e63,stone=0xad9588,sand=0xa98b7c,bronze=0x443e3e
const tin=0x757474,shaft=52.695,bottom=4.716,tip=49.754,step=(tip-bottom)/15
function masonry(q,l,y,r,t,col=clay,z=0){
 const {f,B}=q
 if(r-l<.001)return
 B.poly([f.p(l,y,z),f.p(r,y,z),f.p(r,t,z),f.p(l,t,z)],col,164,[l,y,r,y,r,t,l,t],[.939,.939,.982,.982])
}
// Strong vertical piers stand proud of the bands of paired sashes.
// Keep all floor heights common to the two skewed street elevations.
function column(V,q,x,w,group){
 const {f,B}=q
 const a=x-w*.5,b=x+w*.5
 for(const k of [-1,1]){
  const r=x+w*.5*k
  B.poly([f.p(r,bottom,.008),f.p(r,bottom,-.248),f.p(r,tip,-.248),f.p(r,tip,.008)],stone,4,null,.645)
  f.block(r-k*.045,bottom,-.174,.09,tip-bottom,.098,tin)
 }
 const d=group?.085:.026
 const W=(w-d)*.5
 for(let j=0;j<15;j++){
  const y=bottom+j*step,H=j===14?step-.314:step-.731
  V.windows.open(f,x,y,-.21,w+.006,H+.028,1,-1)
  f.panel(x,y,-.143,.085,H,bronze)
  if(group)for(const k of [-1,1]){
   const u=x+k*(W+d)/2
   f.panel(u,y,-.139,.048,H,tin)
   f.panel(u,y+H*.768,-.141,W,.047,tin)
  }
  f.block(x,y-.093,-.09,w+.046,.121,.246,tin)
  masonry(q,a,y+H,b,y+step-.086,clay,-.116)
  f.block(x,y+H,-.093,w,.093,.137,stone)
 }
 f.block(x,tip-.211,-.144,w,.197,.218,tin)
 f.block(x,tip-.02,.027,w+.223,.195,.277,sand)
}
function panel(V,q,n=0,l=.9,r=l,paired=true){
 const {w,f}=q
 if(!n)masonry(q,0,-1.266,w,shaft)
 else{
  const k=(w-l-r)/n,a=k*(paired?.759:.657)
  const inset=(k-a)*.5
  masonry(q,0,-1.266,w,bottom-.088)
  masonry(q,0,tip-.061,w,shaft)
  for(let i=0;i<n;i++){
   const x=l+k*(i+.5)
   masonry(q,i?l+i*k-inset:0,bottom-.096,x-a*.5,tip)
   column(V,q,x,a,paired)
  }
  masonry(q,l+n*k-inset,bottom-.096,w,tip)
  f.block(w*.5,2.861,.047,w,.076,.159,stone)
  f.block(w*.5,.618,.037,w,.107,.182,sand)
  for(const k of [.228,w-.228])f.block(k,.748,.041,.072,shaft-.766,.13,stone,4)
 }
 f.block(w/2,shaft-.178,-.23,w+.125,.185,.615,tin)
 f.block(w/2,shaft-.56,-.064,w,.084,.159,stone)
}

function fenestration(V,q,n){
 const {f,w}=q
 const k=w/n
 for(let j=0;j<n;j++){
  const x=k*(j+.5)
  V.windows.open(f,x,.266,-.099,k+.002,47.94,32,-16)
 }
 for(let j=0;j<=n;j++){
  const x=j*k
  f.block(x,.123,.017,.137,48.253,.313,tin)
  f.panel(x,.159,.182,.069,48.178,0xdadada)
 }
 for(let j=0;j<17;j++){
  const y=.268+j*2.99
  f.block(w*.5,y,-.092,w,.159,.245,0x61646a)
  f.panel(w*.5,y+.161,-.04,w,.23,0x444b52)
 }
 // Brise soleil over the glazed corner.
 for(let j=0;j<=10;j++)f.block(j*w/10,48.249,.658,.106,.243,1.901,tin)
 f.block(w*.5,48.33,1.632,w+.137,.223,.106,bronze)
 f.block(w*.5,48.374,-.206,w+.12,.185,.092,tin)
 f.block(w*.5,48.092,-.317,w,.217,.821,tin)
 f.block(w*.5,-1.31,-.159,w,1.629,.413,stone,4)
}


const footprint=[[-47.12,-8.31],[-46.03,-8.29],[-46.08,-5.03],[-32.87,-1.11],
 [-32.79,-8.13],[-27.28,-8.07],[-26.74,-51.99],[-27.76,-51.99],
 [-27.72,-55.63],[-45.42,-55.84],[-45.47,-52.21],[-46.55,-52.23]]
function equipment(V){
 const {f,B}=V
 // Triangulate the four constituent roof rectangles. A sunken well
 // on the east side surrounds the level of the fan decks.
 function cover(set,y,c){
  B.poly(set.map(i=>f.p(footprint[i][0],y,footprint[i][1])),c,4)
 }
 cover([0,5,6,11],shaft-.07,0x717276)
 cover([1,2,3,4],shaft-.064,0x797878)
 cover([7,8,9,10],shaft-.073,0x767579)
 const pocket=[[-32.79,-8.13],[-32.86,-2.02],[-28.42,-.34],[-28.33,-8.069]]
 B.poly(pocket.map(([x,z])=>f.p(x,48.482,z)),0xa4a3a2,4)
 // Mechanical housings and vertical risers from Boston's envelope.
 for(const [x,z,w,d,h] of [
  [-29.66,-21.79,3.039,5.606,53.495],[-43.913,-21.898,2.732,5.39,53.495],
  [-35.273,-14.858,5.264,3.465,53.255]
 ]){
  f.block(x,52.563,z,w,h-52.563,d,0x7d756d,4)
  f.block(x,h,z,w+.199,.096,d+.191,tin)
  f.panel(x,52.638,z+d*.5+.013,w-.351,h-52.69,0x52555b,7)
 }
 for(let j=0;j<7;j++){
  const x=-42.489+(j%4)*3.777,z=-28.6-11*Math.floor(j/4)
  f.block(x,52.624,z,2.516,.236,5.57,0x999894,4)
  f.block(x,52.86,z,2.11,.298,5.283,0x737171,7)
  for(let i=0;i<2;i++)f.lathe(x,z+(i?1.3:-1.3),[[.958,53.088],[.958,53.22],[.858,53.23],[.844,53.176],[0,53.164,0x353739]],tin,12)
 }
}
export function suites(V){
 const unit=i=>V.along(...footprint[i],...footprint[(i+1)%footprint.length])
 for(const j of [0,1,3,4,6,7,9,10])panel(V,unit(j))
 panel(V,unit(2),3,.819)
 panel(V,unit(8),4,.86)
 panel(V,unit(11),10,1.42,1.17)
 const south=unit(5)
 const from=-27.28,to=-26.74
 const at=t=>[from+t*(to-from),-8.07-43.92*t]
 const end=k=>V.along(...at(k[0]),...at(k[1]))
 const street=end([0,.542])
 panel(V,street,6,.747,.93,false)
 const stair=end([.542,.816])
 panel(V,stair)
 for(let j=1;j<=8;j++)stair.f.block(stair.w/2,1.782+step*j*2,.036,stair.w,.109,.114,sand)
 panel(V,end([.816,1]),2,.831,.646,false)
 wordmark(V,south.f,street.w*.5,50.375,.162,21.149,1.25,'lettering')
 fenestration(V,V.along(-32.86,-2.02,-28.42,-.34),3)
 fenestration(V,V.along(-28.42,-.34,-28.33,-8.069),5)
 equipment(V)
}
