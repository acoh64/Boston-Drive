import * as T from 'three'
import {batch} from './architectural.js'
import {areaDetail,site} from './publicWorks.js'
import {lamp} from './spans.js'
import {crossing,apronEdge} from './lagoon.js'
import {pathKit} from './footbridges.js'

const {sin,cos,abs,max,PI}=Math
const seam=0x766f6a,stone=0xbfb8ac,sill=0xd5cfc2,shade=0xa29d93,iron=0x8ea3af,blue=0xc1d2db,pale=0xd0dbe0
function lantern(scene,f,x,y,z){
 const crown=[[.308,0],[.297,.072],[.241,.09],[.236,.128],[.278,.149],[.28,.177],[.205,.206],
  [.184,.237],[.157,.268],[.134,.335],[.126,.414],[.155,.453],[.148,.482],[.098,.546],[.072,1.408],
  [.098,1.419],[.106,1.476],[.159,1.596],[.169,1.624],[.117,1.662],[.191,1.711],[.202,1.794]]
 f.lathe(x,z,crown.map(([a,d])=>[a,y+d]),blue,16)
 for(let j=0;j<10;j++){
  const a=j*PI/5
  const point=(r,h)=>[x+r*sin(a),y+h,z+r*cos(a)]
  f.beam(point(.097,.522),point(.073,1.418),.012,pale,4)
  f.beam(point(.091,1.433),point(.146,1.586),.029,pale,5)
  f.beam(point(.116,.439),point(.199,.198),.016,iron,4)
 }
 f.lathe(x,z,[[.168,y+1.728],[.25,y+1.793],[.303,y+1.865],[.327,y+1.953],[.322,y+2.031],[.304,y+2.094],[.236,y+2.18],[.168,y+2.226],[.074,y+2.258],[0,y+2.262]],0xfbf6eb,18,16)
 f.lathe(x,z,[[.194,y+1.737],[.199,y+1.766]],0x58605e,16)
 const q=f.p(x,y+2.021,z)
 lamp(scene,q,.68,0xffe1b6,q[1]-2.647)
}
function pier(scene,f,q,y,side){
 const {block}=f,z=side*2.279
 // Split-faced granite courses, staggered joints, a projecting cap
 // with rebated faces and the four lanterns over the chain seats.
 block(q,.264,0,2.89,.723,6.861,shade,5)
 const colors=[shade,0xb6b4b1,0x928f8b,0xaaa69f,0xafa8a3]
 block(q,.669,0,2.344,y-.994,6.297,seam,4)
 for(let j=0;j<8;j++){
  const h=(y-1.113)/8
  const w=2.708-j*.042,b=6.644-.038*j
  block(q,.943+j*h,0,w-.046,h-.018,b-.022,colors[(j+1)%5],4)
  for(let k=0;k<(j%2?3:2);k++){
   const a=j%2?3:2,d=w/a
   block(q+d*(k+.5-a*.5),.948+j*h,side*b*.5,d-.021,h-.028,.096,colors[(j*2+k)%5],4)
  }
 }
 for(const [i,h,w,c] of [[-.565,.154,2.637,stone],[-.42,.346,2.767,sill],[-.081,.186,2.597,shade]]){
  block(q,y+i,z,w,h,1.86,c,4)
 }
 block(q,y,z,1.582,.438,1.681,stone,4)
 block(q,y+.434,z,1.484,.093,1.584,shade,4)
 for(let j=0;j<6;j++){
  const w=1.461-.035*j
  block(q,y+.512+.356*j,z,w,.353,w+.063,j%2?stone:0xc4bdb3,4)
  block(q,y+.849+.356*j,z,w+.031,.024,w+.092,shade)
 }
 for(const s of [-1,1]){
  block(q+s*.732,y+1.553,z,.091,.429,.323,sill,4)
  block(q+s*.786,y+1.584,z,.054,.329,.246,iron)
  f.beam([q+.778*s,y+1.812,z],[q+1.024*s,y+1.704,z],.063,blue)
 }
 for(const [a,h,w,c]of [[2.621,.117,1.488,shade],[2.718,.256,1.583,stone],[2.96,.114,1.782,shade],
  [3.072,.142,1.886,sill],[3.196,.067,1.508,shade],[3.251,.134,1.177,stone],[3.381,.167,.932,sill]]){
  block(q,y+a,z,w,h,w,c,4)
 }
 lantern(scene,f,q,y+3.531,z)
}
function steps(B,C,b){
 const side=b.side,end=b.end,X=end*20.25
 const top=b.y(4.83),Y=b.y(b.length)
 const f=C.F(X,side*4.36,-end,0),w=2.198
 f.block(-.391,Y-.18,0,1.579,top-Y+.183,w,shade,5)
 const n=19,dx=(7.32-.418)/n,h=(top-Y)/n
 for(let i=0;i<n;i++){
  const x=.418+(i+.5)*dx,y=top-h*(i+1)
  f.block(x,Y-.187,0,dx+.014,y-Y+.188,w,stone,4)
  f.block(x,y-.089,0,dx+.031,.087,w+.024,sill,4)
  f.block(x+dx*.42,y-.01,0,.021,.013,w,shade)
 }
 const flip=side*end
 f.block(-.054,Y-.123,flip*1.168,2.336,top-Y+.125,2.361,stone,4)
 const run=(a,b,z,y,Y)=>{
  const offset=(Y-y)/(b-a),m=.078
  f.beam([a,y+.978,z],[b,Y+.978,z],.037,0x2a3033,8)
  f.beam([a,y+.411,z],[b,Y+.411,z],.026,0x252c2d,7)
  const count=Math.ceil((b-a)/.183)
  for(let j=0;j<count;j++){
   const x=a+j*(b-a)/count,H=y+(x-a)*offset
   f.block(x,H-.172,z,.023,1.15,.031,0x3b3933)
  }
  for(const [x,h] of [[a,y],[b,Y]])f.block(x,h-.211,z,m,1.225,m,0x323536)
 }
 for(let j of [-1,1])run(.359,7.245,j*1.016,top-.024,Y)
 run(-1.093,.363,-flip*1.034,top,top)
 const A=C.F(X+end*1.163,0,0,side)
 A.block(3.873,Y-.141,0,3.327,top-Y+.61,.397,stone,4)
 A.block(3.873,top+.431,0,3.411,.185,.523,sill)
 A.block(4.738,top+.577,0,1.748,.068,.379,stone)
}
function rail(f,y,x0,x1,z,n){
 const d=(x1-x0)/n
 for(let i=0;i<n;i++){
  const x=x0+i*d,X=x+d,h=y(x),H=y(X)
  for(const [a,b] of [[.086,.038],[.148,.018],[.962,.036],[1.043,.046]]){
   f.beam([x,h+a,z],[X,H+a,z],b,a>1?pale:blue,6)
  }
  f.beam([x,h+.133,z],[X,H+.953,z],.0175,blue,5)
  f.beam([x,h+.953,z],[X,H+.133,z],.0175,blue,5)
  const u=x+d*.5,v=(h+H)*.5+.54
  f.lathe(u,z,[[.061,v-.073],[.072,v],[.06,v+.067]],pale,7)
  if(!(i%3))f.block(x,h-.016,z,.047,1.097,.069,blue)
 }
}
function cable(f,y,x0,x1,z,h,g,n,bow){
 const point=t=>[x0+(x1-x0)*t,h*(1-t)+g*t-4*bow*t*(1-t),z]
 for(let j=0;j<n;j++){
  const a=point(j/n),b=point((j+1)/n)
  f.beam(a,b,.047,blue,9)
  if(j&&j%2===0){
   const [x,Y]=a
   f.beam([x,y(x)-.21,z],a,.018,iron)
   f.lathe(x,z,[[.033,Y-.087],[.064,Y-.079],[.064,Y+.032],[.033,Y+.049]],pale,6)
   f.block(x,y(x)-.216,z,.072,.187,.089,pale)
  }
 }
}

export function gardenBridge(scene,g,mat){
 const B=batch(T,mat),C=site(B,g,...crossing),f=C.F(0,0)
 const b=g.garden.bridge,L=b.length*.5,y=x=>b.y(L+x)
 const {beam,quad}=pathKit(B,b)
 const m=7.539,w=2.213
 const n=128
 for(let j=0;j<n;j++){
  const a=2*L*j/n,d=2*L*(j+1)/n,x=(a+d)*.5-L
  const k=abs(x)
  beam(a,d,0,0,-.292,.294,w*2,0xb4aba2,-.292,4)
  if(k<16.06){
   for(let z of [-1.861,-.745,.745,1.861]){
    beam(a,d,z,z,-.537,.305,.159,0x4b4b45)
    beam(a,d,z,z,-.55,.056,.26,0x625f59)
   }
   if(j%3===0)f.block(x,y(x)-.425,0,.113,.212,w*2,0x565550)
   for(let s of [-1,1]){
    const z=w*s
    beam(a,d,z,z,-.393,.352,.251,stone,-.393,4)
    beam(a,d,z,z,-.118,.155,.346,blue)
    beam(a,d,z,z,-.362,.049,.341,iron)
    f.beam([x,y(x)-.261,z+.096*s],[x,y(x)-.261,z+.163*s],.025,shade,6)
   }
  }else{
   const Z=k>=22.062?.217+Math.max(0,Math.min(5.82,(L-k)*.814)):1.148
   const h=(d,l)=>C.Y(d-L,l)
   for(const side of [-1,1]){
    const W=side*(w+.013)
    const R=W+Z*side
    if(k>22.062)quad(a,d,W,R,W,R,-.064,h(a,R)-b.y(a)-.054,-.064,h(d,R)-b.y(d)-.054,0x758c4f,4)
    if(k<22.062)beam(a,d,W,W,-3.856,3.813,.336,stone,-3.856,5)
    else beam(a,d,W,W,-1.162,1.202,.169,shade,-1.162,4)
    if(k<18.845||k>21.46){
     if(k<18.845){
      beam(a,d,W,W,-.157,.924,.422,stone,-.157,4)
      beam(a,d,W,W,.055,.133,.491,shade)
      beam(a,d,W,W,.719,.095,.509,sill)
     }else if(k<30){
      beam(a,d,W,W,.049,.153,.369,sill)
      f.block(x,y(x)+.051,W,.033,.19,.394,shade)
     }
    }
   }
  }
 }
 for(const z of [-2.284,2.284]){
  const side=Math.sign(z)
  for(const end of [-1,1]){
   const q=end*m,h=y(q)
   pier(scene,f,q,h,side)
   const p=end*16.24
   rail(f,y,p,q+.744*end,z,18)
   cable(f,y,q+.792*end,p,z,h+1.811,y(p)+.483,16,.219)
   for(const x of [p,end*18.557]){
    const cy=y(x)
    f.block(x,cy-.076,z,.683,.936,.691,stone,4)
    f.block(x,cy+.755,z,.743,.143,.784,sill,4)
    f.block(x,cy+.866,z,.615,.092,.63,stone,4)
    if(x!==p)lantern(scene,f,x,cy+.957,z)
   }
   // The end spans sit in dressed abutments with a path below.
   f.block(p,.603,0,1.051,y(p)-.69,w*2+.498,shade,5)
   f.block(p,y(p)-.538,0,1.33,.231,w*2+.698,sill,4)
  }
  rail(f,y,-m+.785,m-.785,z,29)
  cable(f,y,-m+.811,m-.811,z,y(-m)+1.81,y(m)+1.81,32,1.073)
 }
 for(const q of b.links)steps(B,C,q.route)
 for(const end of [-1,1]){
  f.block(end*12.576,.437,0,2.521,.384,12.7,shade,5)
  f.block(end*12.616,.779,0,2.683,.092,12.715,stone,4)
  const mid=end>0
  const joint=v=>{
   const x=apronEdge(mid,v)
   const y=.871-.148*Math.max(0,(v-6.32)/(mid?9.902:5.56))
   return [f.p(x*end,.431,v),f.p(x*end,y,v),f.p((x+3.797+.336*(v-5.681))*end,y,v)]
  }
  const rows=mid?[5.652,6.32,7.7,9.4,11.2,13,14.6,16.222]:[5.652,6.32,8.2,10.1,11.88]
  for(let j=1;j<rows.length;j++){
   const [a,b,c]=joint(rows[j-1]),[d,e,g]=joint(rows[j])
   B.poly([a,b,e,d],shade,4)
   B.poly([b,c,g,e],j%2?stone:sill,4)
  }
  for(let j=0;j<10;j++)f.block(end*11.424,.783,(j-4.5)*1.272,.301,.147,1.259,sill,4)
 }
 const root=new T.Group()
 root.add(B.mesh('Granite piers, latticework and cast lamps'))
 return areaDetail(scene,b.name,crossing[0],crossing[1],482,root)
}
