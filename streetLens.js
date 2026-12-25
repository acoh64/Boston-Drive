// Horizontal travel of the third-person walking camera. The road graph
// uses surveyed footprints. Signs, door recesses, lanterns and furniture
// can come much closer to the lens than the footprint does.
const {abs,min,max,sin,cos}=Math
export function outsideArm(g,p,h,s,c,pitch,car,far=3.88){
 let back=far
 const rise=.232-pitch
 // Intersect the swept sight line with an inflated box in a local
 // right/forward frame. Test only boxes within a few metres of the lens.
 function check(x,z,u,v,l,r,a,b,lo,hi){
  const margin=.164
  let t=0,end=back
  if(abs(u)<1e-8){if(x<l-margin||x>r+margin)return}
  else{
   const i=(l-x-margin)/u,j=(r-x+margin)/u
   t=max(t,min(i,j));end=min(end,max(i,j))
   if(t>end)return
  }
  if(abs(v)<1e-8){if(z<a-margin||z>b+margin)return}
  else{
   const i=(a-z-margin)/v,j=(b-z+margin)/v
   t=max(t,min(i,j));end=min(end,max(i,j))
   if(t>end)return
  }
  const y=h+1.24
  if(max(y+rise*t,y+rise*end)<lo-margin||min(y+rise*t,y+rise*end)>hi+margin)return
  back=max(0,t-.035)
 }
 for(const q of g.places?.list||[]){
  if(!q.streetLens||abs(p.x-q.x)>21||abs(p.z-q.z)>21)continue
  const a=cos(q.yaw),b=sin(q.yaw)
  const local=q.local(p.x,p.z)
  for(const [l,r,f,d,lo,hi] of q.streetLens)
   check(local.a,-local.d,s*a-c*b,s*b+c*a,l,r,f,d,q.y+lo,q.y+hi)
 }
 function vehicle(obj){
  if(!obj||obj.alpha<.18||obj.down||obj.soft)return
  const x=p.x-obj.x,z=p.z-obj.z
  if(abs(x)>13||abs(z)>13)return
  const fx=obj.fx??-sin(obj.yaw),fz=obj.fz??-cos(obj.yaw)
  const w=obj.halfWidth??.969,l=obj.halfLength??2.33
  const y=(obj.deck?.height||(obj===car&&g.driveHeight||g.height))(obj.x,obj.z)
  check(x*fz-z*fx,x*fx+z*fz,s*fz-c*fx,s*fx+c*fz,-w,w,-l,l,y,y+(obj.roofHeight??1.81))
 }
 vehicle(car)
 g.traffic?.forEachVisible(vehicle)
 // Test the centre and both margins. Reach beyond the nominal end so
 // the near plane clears trim even at the full 3.88 metre extension.
 if(!g.under&&!p.deck?.trench)for(let i=.135;i<back+.46;i+=.122){
  const x=p.x+i*s,z=p.z+i*c
  if(g.solids.contains(x,z)||g.solids.contains(x+c*.223,z-s*.223)||g.solids.contains(x-c*.223,z+s*.223)){
   back=max(0,i-.493)
   break
  }
 }
 return back
}
