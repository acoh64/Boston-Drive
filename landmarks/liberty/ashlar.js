import {dice} from '../../architectural.js'

const {PI,abs,min,max,sin,cos,sqrt,hypot}=Math
export const quoins=0xb5b4b0,stone=0xaba9a9,dressed=0xd7d7d1,raised=0xcecbc6
export const black=0x25252b,edge=0x565350
export const water=4.22,high=17.617,pitch=.4826,cap=16.285
export function vault(x,y,w,h,r=0,n=16){
 const base=y+h-r
 return {x,y,w,h,r,n,base,top:y+h}
}
function border(p){
 const {x,y,w,n,top,base,r}=p,a=w/2
 const full=p.circle
 const y0=full?base:y
 const stroke=[[x-a,y0],[x+a,y0]]
 if(r){
  for(let i=0;i<=n;i++){
   const v=i*PI/n
   stroke.push([x+a*cos(v),base+r*sin(v)])
  }
 }else stroke.push([x+a,top],[x-a,top])
 if(full){
  stroke.splice(0,2)
  for(let i=1;i<n;i++){
   const v=i*PI/n
   stroke.push([x-a*cos(v),base-r*sin(v)])
  }
 }
 return stroke
}
function widthAt(p,at){
 const y=at-p.base,w=p.w/2
 if(!p.r||!p.circle&&y<=0)return w
 const t=y/p.r
 return w*sqrt(max(0,1-t*t))
}
function splitCuts(p,at){
 if(p.r>0){
  for(let i=1;i<=p.n/2;i++){
   const k=p.r*sin(i*PI/p.n)
   at.push(p.base+k)
   if(p.circle)at.push(p.base-k)
  }
  at.push(p.base)
 }
 at.push(p.y,p.top)
}

export function cornice(q,top=high,projection=1){
 const {f,w}=q
 for(const [h,d,color] of [[.06,.406,edge],[.119,.367,raised],[.08,.314,quoins],
  [.079,.242,edge],[.137,.192,dressed],[.459,.124,raised],[.074,.109,edge],
  [.11,.138,dressed],[.129,.072,raised]]){
  top-=h
  f.block(w/2,top,-.034,w+2*d*projection,h,2*d+.077,color,116)
 }
}

// On each course subtract *all* openings, with the segment ends sampled
// on the same ellipse as the reveals. No black backing polygons remain in
// the holes. Quoins, lintels, steel and stone trim are separate meshes.
export function ashlar(q,slots=[],lo=-1.54,hi=high,corner=3,outer=stone,finish=100){
 const {f,w,B}=q
 const cuts=[lo,hi,.526,3.667,water]
 const sorted=slots.slice().sort((a,b)=>a.x-b.x)
 for(let j=1;j<5;j++)cuts.push(.526+j*.6282)
 for(const p of slots){
  splitCuts(p,cuts)
  const points=border(p)
  for(let i=0;i<points.length;i++){
   const [a,y]=points[i],[b,Y]=points[(i+1)%points.length]
   B.poly([f.p(a,y,.002),f.p(b,Y,.002),f.p(b,Y,-.402),f.p(a,y,-.402)],
    p.steel?edge:raised,116,null,[.773,.768,.316,.318])
  }
 }
 const seed=dice(49147+Math.round(w*17))
 const row=[]
 const rect=(x,y,X,Y,z,A=z,c=stone,pattern=116,l=1)=>{
  B.poly([f.p(x,y,z),f.p(X,y,z),f.p(X,Y,A),f.p(x,Y,A)],c,pattern,[x,y,X,y,X,Y,x,Y],l)
 }
 const joints=[[0,w]]
 const blocks=()=>{
  const a=[0]
  let t=1+1.992*seed()
  while(t<w-1.354){a.push(t);t+=1.53+1.633*seed()}
  a.push(w)
  return a
 }
 for(let i=0;i<5;i++)joints.push(blocks())
 joints.push([0,w])
 for(const v of cuts.sort((a,b)=>a-b)){
  if(v>=lo&&v<=hi&&(!row.length||v>row.at(-1)+.0001))row.push(v)
 }
 for(let j=0;j<row.length-1;j++){
  const y=row[j],Y=row[j+1],m=(y+Y)*.5
  function span(a,b,A,Bx){
   if(b<=a+.0001&&Bx<=A+.0001)return
   if(m<water+.00003){
    const plain=m<.526||m>3.667
    const course=plain?m<.526?0:6:1+Math.floor((m-.526)/.6282)
    const joint=joints[course],bottom=.526+(course-1)*.6282,top=bottom+.6282
    if(plain){
     const d=m<.526?.097:.081
     rect(a,y,b,Y,.001,.001,stone,116)
     f.block((a+b)/2,y,.024,b-a,Y-y,(d-.024)*2,raised,116)
    }else{
     rect(a,y,b,Y,-.003,-.003,edge,116)
     for(let k=1;k<joint.length;k++){
      const x=max(a,joint[k-1]),X=min(b,joint[k])
      if(X<x+.028)continue
      const c=stone,r=.012
      const h=max(y,bottom+.036),H=min(Y,top-.036)
      const d=.072+.013*sin(k*12.352+course)
      if(h<Y&&h>y)rect(x+r,y,X-r,h,.026,d,quoins,116,.743)
      if(H>h)rect(x+r,h,X-r,H,d,d,c,132,.949+.055*cos(k*14.722+course))
      if(Y>H&&H>=y)rect(x+r,H,X-r,Y,d,.026,quoins,116,1.14)
     }
    }
   }else{
    B.poly([f.p(a,y,0),f.p(b,y,0),f.p(Bx,Y,0),f.p(A,Y,0)],outer,finish,
     [a,y,b,y,Bx,Y,A,Y],[.96,.96,1,1])
   }
  }
  let x=0,X=0
  for(const p of sorted){
   if(m<p.y||m>p.top)continue
   const u=widthAt(p,y),v=widthAt(p,Y)
   span(x,p.x-u,X,p.x-v)
   x=p.x+u;X=p.x+v
  }
  span(x,w,X,w)
 }
 if(!corner)return
 for(let j=0;j<25;j++){
  const l=j%2?.678:1.031
  const y=water+j*pitch
  if(y<lo||y+pitch>hi)continue
  if(corner&1)f.block(l/2,y+.009,-.026,l,pitch-.017,.177,quoins,116)
  if(corner&2)f.block(w-l/2,y+.009,-.026,l,pitch-.017,.177,quoins,116)
 }
}

export function ring(q,x,y,a,h,d,w,c,n=32,start=0,end=PI,depth=.016,back=-.027,finish=116){
 const {B,f}=q
 for(let i=0;i<n;i++){
  const p=t=>(j,z)=>f.p(x+(a+j)*cos(t),y+(h+j)*sin(t),z)
  const u=p(start+i*(end-start)/n),v=p(start+(i+1)*(end-start)/n)
  B.poly([u(0,d),u(w,d),v(w,d),v(0,d)],c,finish,null,1)
  if(depth<=0)continue
  B.poly([u(0,back),u(0,d),v(0,d),v(0,back)],c,finish,null,.671)
  B.poly([u(w,d),u(w,back),v(w,back),v(w,d)],c,finish,null,.853)
 }
}
export function triangle(q,x,y,d,bottom,top,h,col=dressed){
 const p=(r,l,z)=>q.f.p(x+r*l,y+z,d)
 q.B.poly([p(-1,bottom,0),p(1,bottom,0),p(1,top,h),p(-1,top,h)],col,116,null,[.874,.874,1,1])
}
