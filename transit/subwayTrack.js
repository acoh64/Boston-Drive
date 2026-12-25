import {hallHalf} from './central.js'
import {clamp} from '../roads.js'

const {min,max,ceil,abs,PI,sin,cos}=Math
export const sides=[-1,1]
const iron=0x343737,rail=0xb9b8ae,steel=0x777579,rock=0x615c56
export const chamber={side:9.449,split:13.393,heritage:13.352,island:7.976,four:13.214}

// One continuous cross section per side so both the vertical split at
// North Station and the four-track throats can change without cracks.
export function sideKit(B,p,sign){
 const y=d=>p.level(d,sign)
 function point(d,l,h){
  const a=p.sample(d,l,3.1)
  return [a.x,y(d)+h,a.z]
 }
 function frame(d,l=0,direction=1){
  const a=p.sample(d,l,3.1)
  return B.frame(a.x,a.z,a.dx*direction,a.dz*direction,y(d))
 }
 function face(d,D,a,b,A,E,h,g,H,G,color,tag=0,light=1){
  const l=a===b?h:a,r=a===b?g:b,L=A===E?H:A,R=A===E?G:E
  const pts=[point(d,a,h),point(d,b,g),point(D,E,G),point(D,A,H)]
  B.poly(pts,color,tag,[l/2.4,d/2.4,r/2.4,d/2.4,R/2.4,D/2.4,L/2.4,D/2.4],light)
 }
 const top=(d,D,a,b,A,E,h,c,t,l)=>face(d,D,a,b,A,E,h,h,h,h,c,t,l)
 function wall(d,D,a,b,y,Y,c,t,light){
  B.poly([point(d,a,y),point(D,b,y),point(D,b,Y),point(d,a,Y)],c,t,
   [d/2.4,y/2.4,D/2.4,y/2.4,D/2.4,Y/2.4,d/2.4,Y/2.4],light)
 }
 const beam=(d,D,a,b,y,h,w,c,t=0)=>{
  const r=w*.5
  top(d,D,a-r,a+r,b-r,b+r,y+h,c,t)
  wall(d,D,a+r,b+r,y,y+h,c,t,.741)
  wall(d,D,a-r,b-r,y,y+h,c,t,.804)
  top(d,D,a-r,a+r,b-r,b+r,y,c,t,.613)
 }
 function pair(d,D,l,L,decorative=false){
  const wide=1.569
  B.poly([point(d,l-wide,-.149),point(d,l+wide,-.149),point(D,L+wide,-.149),point(D,L-wide,-.149)],
   rock,10,[-wide/2.4,d/2.4,wide/2.4,d/2.4,wide/2.4,D/2.4,-wide/2.4,D/2.4])
  for(const s of sides){
   const a=l+s*.718,b=L+s*.718
   beam(d,D,a,b,-.145,.142,.099,iron)
   top(d,D,a-.051,a+.051,b-.051,b+.051,.0026,rail,7)
   top(d,D,a-.093,a+.093,b-.093,b+.093,-.102,steel,6)
  }
  if(!decorative)beam(d,D,l,L,5.179,.041,.034,0x6e5043)
 }
 return {point,frame,face,wall,top,beam,pair}
}
function widthAt(p,d){
 let w=4.812
 if(d<91)w+=.995*min(1,1-d/91)
 if(d>p.length-58)w+=(p.south.width(0)-w)*(d-p.length+58)/58
 let outer=false
 for(const [id,,m,type] of p.halls){
  const gap=abs(d-m)-hallHalf(id)
  const span=type==='four'?99:type==='island'?78:31
  if(gap>=span)continue
  const t=clamp(1-gap/span,0,1)
  w+=(chamber[type]-4.812)*t*t*(3-2*t)
  if(type==='four')outer=true
 }
 return {w,outer}
}
function outline(B,path,d,D,s,kit,cols){
 const {point,face,top,wall,beam,pair}=kit
 const left=widthAt(path,d),right=widthAt(path,D)
 const l=s*left.w,r=s*right.w
 top(d,D,0,l,0,r,-.214,rock,4)
 // Vault and stained sidewalls
 wall(d,D,l,r,-.29,4.937,cols,4,[.29,.29,1,1])
 const arch=(a,t)=>s*(abs(a)-1.329+1.329*cos(t))
 for(let j=0;j<4;j++){
  const t=j*PI/8,T=t+PI/8,h=4.914+sin(t)*1.099,H=4.914+sin(T)*1.099
  face(d,D,arch(l,t),arch(l,T),arch(r,t),arch(r,T),h,H,h,H,0x6f6660,4,.766)
 }
 top(d,D,0,l-1.318*s,0,r-1.318*s,6.006,0x514943,4)
 for(const [u,h,rise,w,c] of [[.204,.031,.568,.492,rock],[.418,.568,.073,.118,0xcdba75],[.122,1.121,.178,.214,0x403c37],[.104,1.72,.112,.179,0x292827],[.120,3.62,.216,.259,0x5a4838],[.147,4.006,.048,.116,0xb17c53]]){
  beam(d,D,l-s*u,r-s*u,h,rise,w,c)
 }
 const a=path.offset(d,s,false),b=path.offset(D,s,false)
 pair(d,D,a,b)
 if(left.outer||right.outer){
  const l=path.offset(d,s,true),h=path.offset(D,s,true)
  if(max(abs(l-a),abs(h-b))>.16){
   for(const i of sides){
    const k=l+i*.718,K=h+i*.718
    top(d,D,k-.051,k+.051,K-.051,K+.051,.0053,rail,7)
    wall(d,D,k-.036,K-.036,-.156,.006,iron)
   }
   beam(d,D,l,h,5.181,.042,.031,0x735442)
  }
 }
 if(s<0&&(path.rise(d)||path.rise(D))){
  const a=path.rise(d),b=path.rise(D)
  B.poly([point(d,0,-.321-a),point(D,0,-.321-b),point(D,0,6.006),point(d,0,6.006)],0x59514e,4)
 }
}
export function tube(B,path,start,end){
 const wall=Math.floor(start/317)%2?0x837668:0x7c7871
 const count=ceil((end-start)/3.18)
 for(const s of sides){
  const kit=sideKit(B,path,s)
  for(let j=0;j<count;j++){
   const d=start+(end-start)*j/count,D=start+(end-start)*(j+1)/count
   outline(B,path,d,D,s,kit,wall)
  }
  for(let j=ceil(start/7.866);j*7.866<end;j++){
   const d=j*7.866,w=widthAt(path,d).w
   const f=kit.frame(d,s*w,s)
   f.block(0,.431,-.188,.148,4.335,.192,0x494545,6)
   for(const y of [1.053,1.695,3.632,4.026])f.block(0,y,-.183,.153,.254,.271,iron)
   if(j%2===0){
    f.block(0,5.634,-w*.5,.156,.358,w+.03,0x3f4343)
    f.beam([0,4.381,-.144],[0,5.685,-1.527],.101,steel,5)
    f.block(0,5.191,-w+abs(path.offset(d,s)),.067,.464,.067,steel)
   }
   if((j+(s<0?1:0))%3===0){
    f.block(0,2.643,-.256,1.145,.281,.232,iron)
    f.block(0,2.713,-.39,.959,.123,.061,j%2?0xffce92:0xdaefec,16)
    f.block(0,2.599,-.33,1.214,.049,.196,steel)
   }
   if(j%9===5&&w<6){
    const f=kit.frame(d+1.641,s*(w-.048),-s)
    f.block(0,.562,.109,1.693,2.481,.126,iron)
    f.block(0,.571,.193,1.517,2.394,.139,0x555c58)
    for(const a of [-.43,.43])f.block(a,.878,.268,.068,1.488,.12,0xcda444)
    f.block(0,2.498,.297,.583,.248,.083,0x0d9769,32)
    f.block(0,2.598,.349,.311,.046,.014,0xe9eedb,16)
   }
   if(j%11===3&&w<7){
    f.block(0,0,-.737,.179,3.146,.156,iron)
    f.block(0,2.251,-.737,.32,.968,.436,0x202020)
    for(let i=0;i<3;i++){
     const y=2.482+i*.26
     for(const a of sides){
      const lit=a<0?i===2:i===0
      f.beam([a*.156,y,-.737],[a*.194,y,-.737],.087,0x323737,8)
      for(let j=0;j<8;j++){
       const lens=t=>f.p(a*.196,y+.081*sin(t),-.737+.081*cos(t))
       B.poly([f.p(a*.196,y,-.737),lens(j*PI/4),lens((j+1)*PI/4)],
        !lit?0x242524:a<0?0x2fe68d:0xf82c1d,lit?16:0)
      }
      f.block(a*.203,y+.119,-.737,.189,.033,.253,iron)
     }
    }
   }
  }
 }
}
