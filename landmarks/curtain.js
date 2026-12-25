// Subtract rectangular openings in the plane of a surveyed elevation.
// Keep material coordinates continuous round the holes. A deep return
// can expose another building, an atrium, a shop, or the sky.
const {min,max}=Math
export function fenestration({B,f,w},lo,hi,{left=0,right=w,tint=0xcac4b9,tile=4,scale=2.4,offset=0,shade=1}={}){
 const cuts=[],limits=new Set([lo,hi])
 function aperture(x,y,width,height,depth=.38,{splay=.047,stone=tint,base=false,edge=.042,bottom=.86}={}){
  const a=x-width/2,b=x+width/2,h=y+height
  const L=a-splay,R=b+splay,D=y-(base?0:splay),U=h+splay
  cuts.push({a:L,b:R,y:D,h:U})
  if(D>lo&&D<hi)limits.add(D)
  if(U>lo&&U<hi)limits.add(U)
  if(!depth)return
  const corners=(l,r,i,j,d)=>[f.p(l,i,d),f.p(r,i,d),f.p(r,j,d),f.p(l,j,d)]
  const front=corners(L,R,D,U,offset),rear=corners(a,b,y,h,offset-depth)
  const wall=(i,A,C,bright)=>{
   const j=(i+1)%4
   B.poly([A[i],A[j],C[j],C[i]],stone,tile,null,bright)
  }
  const e=min(edge,depth*.93)
  const lip=corners(a,b,y,h,offset-e)
  for(let i=+base;i<4;i++){
   const refl=[1.083,.832,.571,.847][i]*shade*(i===0?bottom:1)
   if(splay)wall(i,front,lip,[shade,shade,refl,refl])
   wall(i,splay?lip:front,rear,[refl,refl,refl*.671,refl*.671])
  }
 }
 function opening(x,y){
  return cuts.some(c=>x>c.a&&x<c.b&&y>c.y&&y<c.h)
 }
 function finish(){
  let v=lo
  for(const stop of [...limits].sort((a,b)=>a-b)){
   if(stop-v<.0005)continue
   const row=cuts.filter(({y,h})=>y<=v&&h>=stop).sort((a,b)=>a.a-b.a)
   let x=left
   function face(r){
    if(r-x<.0005)return
    const l=offset
    B.poly([f.p(x,v,l),f.p(r,v,l),f.p(r,stop,l),f.p(x,stop,l)],tint,tile,
     [x/scale,v/scale,r/scale,v/scale,r/scale,stop/scale,x/scale,stop/scale],shade)
   }
   for(const {a,b} of row){
    face(min(a,right))
    x=max(x,b)
   }
   face(right)
   v=stop
  }
 }
 function seam(horizontal,t,color=0x8a8377,width=.018){
  let a=horizontal?left:lo
  const b=horizontal?right:hi
  const segments=cuts.flatMap(q=>horizontal?t>=q.y&&t<=q.h?[[q.a,q.b]]:[]:t>=q.a&&t<=q.b?[[q.y,q.h]]:[])
  function draw(end){
   const l=min(end,b)-a
   if(l<.001)return
   if(horizontal)f.panel(a+l/2,t-width/2,offset+.004,l,width,color,0,shade)
   else f.panel(t,a,offset+.004,width,l,color,0,shade)
  }
  for(const [l,r]of segments.sort((a,b)=>a[0]-b[0])){draw(l);a=max(a,r)}
  draw(b)
 }
 return {aperture,finish,seam,opening}
}
