
const black=0x2b292b
const {max,ceil,min,abs}=Math
// Exterior fire stairs. Coordinates along a street-facing wall in metres.
// Railings are boxed at the corners. Thin pickets and treads share a batch.
export function fireEscape(B,f,x,z,ys,w,{depth=1.469,metal=black,down=false,fine=true}={}){
 const back=z+.151,edge=z+depth,r=w*.499,run=min(w*.687,3.57)
 const b=(x,y,d,X,Y,D,t=.023)=>f.beam([x,y,d],[X,Y,D],t,metal,4)
 function rail(ax,d,X,D,y){
  const n=max(2,ceil(Math.hypot(ax-X,D-d)/(fine?.148:.238)))
  b(ax,y+.975,d,X,y+.975,D,.034)
  b(ax,y+.057,d,X,y+.057,D,.024)
  for(let i=0;i<=n;i++){
   const a=ax+(X-ax)*i/n,u=d+(D-d)*i/n
   if(!i||i===n||fine&&i%10===0)b(a,y,u,a,y+.984,u,.026)
   else{
    const p=(t,h)=>f.p(a+t*(X-ax)/n,y+h,u+t*(D-d)/n)
    B.poly([p(-.065,0),p(.065,0),p(.065,.958),p(-.065,.958)],metal)
   }
  }
 }
 for(let j=0;j<ys.length;j++){
  const y=ys[j],s=j%2?1:-1
  const cut=j>0&&w>2.93
  f.block(x,y-.11,(back+edge)/2,w,.102,cut?.587:edge-back,metal)
  if(cut){
   f.block(x,y-.096,edge-.086,w,.081,.154,metal)
   f.block(x,y-.089,back+.059,w,.083,.131,metal)
   for(const k of [-1,1])f.block(x+k*(r*.5+run*.251),y-.102,(back+edge)/2,r-run*.5,.101,edge-back,metal)
  }
  rail(x-r,edge,x+r,edge,y)
  for(const k of [-1,1]){
   const a=x+r*k
   rail(a,back,a,edge,y)
   b(a,y-.81,z,a,y-.096,edge,.038)
   b(a,y-.14,back,a,y-.14,edge,.047)
   if(w>6.84)b(x+k*r*.372,y-1,z,x+k*r*.372,y-.092,edge,.052)
  }
  if(w<2.93)continue
  if(!down&&!j)continue
  const h=j?ys[j-1]:max(y-3.427,.731)
  const far=edge-.16,near=far-min(.696,depth-.33),l=x-run*s*.5,u=j?x+run*s*.5:x-s*(r+1.212)
  for(const d of [near,far]){
   b(l,h,d,u,y,d,.071)
   b(l,h+.884,d,u,y+.884,d,.029)
   b(l,h,d,l,h+.868,d)
   b(u,y,d,u,y+.868,d)
   b((l+u)*.5,(h+y)*.5,d,(l+u)*.5,(h+y)*.5+.884,d)
  }
  const n=ceil((y-h)/.216),dx=abs((u-l)/n)*.53
  for(let k=0;k<n;k++){
   const a=l+(u-l)*(k+.5)/n,Y=h+(k+.5)*(y-h)/n
   if(fine)f.block(a,Y,(near+far)*.5,dx*2,.028,far-near,metal)
   else B.poly([f.p(a-dx,Y,far),f.p(a+dx,Y,far),f.p(a+dx,Y,near),f.p(a-dx,Y,near)],metal)
  }
 }
}
