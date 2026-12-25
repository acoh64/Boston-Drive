import {course} from '../course.js'
import {nearby} from '../nearby.js'
import {clamp} from '../roads.js'

const {abs,min,max,hypot}=Math

// A short wheelbase should describe an arc rather than pivot in
// place at a surveyed vertex. Use the same blend for position and
// offset so the outside pedal stays over the pavement in a turn.
function radius(line){
 const pts=[]
 let j=0
 const xy=(x,z)=>pts.push([x,z])
 for(const o of line.points){
  const last=line.points[j++-1]
  if(!last||!o.len||last.dx*o.dx+last.dz*o.dz>.995){
   xy(o.x,o.z);continue
  }
  const t=min(last.len*.423,o.len*.423,2.314)
  for(let i=0;i<=6;i++){
   const a=t*(1-i/6)**2,b=t*(i/6)**2
   xy(o.x-a*last.dx+b*o.dx,o.z-a*last.dz+b*o.dz)
  }
 }
 return course(pts)
}

// Protect bridges on both levels. The surface highway and the
// riverside trail are often at the same (X,Z) with metres in between.
export function tracks(g,paths=[]){
 const all=[],clips=nearby([],128)
 const ground=(x,z)=>g.height(x,z)+.027
 function add(name,road,width,options={}){
  const path=options.round?radius(road):road
  const r={name,path,width,level:ground,...options,seed:1871+all.length*1234}
  for(let i=0,n=Math.ceil(path.length/74);i<=n;i++){
   clips.add({...path.sample(path.length*(i/n)),track:r})
  }
  all.push(r)
 }
 const park=g.esplanade
 if(park){
  add('Esplanade bikeway',park.main,4,{round:true,cycles:true,run:.618,dogs:true,spacing:11.8})
  for(const {kind,i,path,w} of park.all)if(kind===0&&w>2.5&&path.length>102){
   add('Lagoon promenade '+i,path,w,{round:true,run:.389,dogs:true,spacing:15.28})
  }
 }
 if(g.garden)for(const {road,id,w} of g.garden.paths){
  if(road.length<71)continue
  add('Public Garden '+id,road,id===823996342?2.007:w,{tour:true,run:.082,dogs:id!==823996342,spacing:14.1})
 }
 for(const b of g.trails||[]){
  const {name,w,length}=b
  if(length<20||b.stair?.length)continue
  add(name,b,w*2,{bridge:true,level:(x,z,d)=>b.y(d)+.018,run:.21,tour:b.style==='garden',
   spacing:length<43?19.5:15.75,cycles:name==='North Bank Bridge',trails:true})
 }
 for(const b of g.bridges||[])for(const sign of [-1,1])for(const bikes of [false,true]){
  const H=b===g.bridges[1]
  const a=H?-55:b.a+4,end=H?b.b-7:b.b-4
  const n=Math.ceil((end-a)/3.01),pts=[]
  for(let j=0;j<=n;j++){
   const d=sign>0?a+(end-a)*j/n:end-(end-a)*j/n
   const edge=b.edges(d,sign)[1],s=sign*(edge+(bikes?-.834:1.353))
   pts.push(b.point(d,s))
  }
  const name=b.name+(bikes?' bikeway':' footway')+(sign>0?' outbound':' inbound')
  add(name,course(pts),bikes?1.571:1.99,{
   bridge:true,bikes,run:H?.51:.318,spacing:bikes?50.84:H?19.213:26.877,
   level:(x,z)=>b.height(x,z)+(bikes?.018:.154)
  })
 }

 // Other long, uninterrupted OSM paths. Exclude stadium lots, roofs,
 // water, roads, live piers and paths already covered by the survey.
 // Screen both directions instead of trusting just the segment ends.
 for(const points of paths){
  if(points.length<3||points.width)continue
  const [x,z]=points[0]
  if(g.north?.clip(x,z)||park?.patch(x,z)||g.garden?.inside(x,z))continue
  if(x> -2570&&x< -590&&z> -941&&z< -178&&z<-985-.452*x)continue
  if(x> -373&&x<529&&z< -1273&&z> -1900)continue
  let length=0
  for(let i=1;i<points.length;i++)length+=hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])
  const common=x>502&&x<1127&&z> -429&&z<164
  if(length<(common?84:174))continue
  const c=course(points)
  let free=true
  for(let i=0,n=Math.ceil(c.length/2.218);i<=n;i++){
   const {x,z,dx,dz}=c.sample(c.length*i/n)
   for(const s of [-.547,.547])if(g.water.contains(x-dz*s,z+dx*s)){free=false;break}
   if(!free||g.onRoad(x,z,.998)||g.collides(x,z,.895,null)||g.north?.clip(x,z)){free=false;break}
  }
  if(!free)continue
  const river=x> -5254&&x< -303&&z>-2245&&z<174
  add(common?'Boston Common':river?'Charles River paths':'Neighborhood path',c,2,
   {run:common?.29:river?.493:.294,dogs:!common&&river,tour:common,spacing:common?17:river?28:42,light:true})
 }
 // The Common has its own survey and its own set of wide paved
 // malls. Keep joggers out of the shallow pool and the fountain.
 for(const {road,id,w,name} of g.common?.trails??[]){
  const loop=id===23787089
  add('Boston Common · '+(name||(loop?'Frog Pond':id)),road,Math.min(3.2,w),
   {tour:true,run:loop?.087:.283,dogs:!loop&&w>=3,spacing:loop?14:18.35})
 }
 return {all,near(x,z,span){
  const active=new Set()
  for(const q of clips.within(x,z,span+39))active.add(q.track)
  return active
 }}
}
export function occupation(r,h,wet,snow){
 const dark=min(clamp((h-4.51)*.719,0,1),clamp((23.91-h)*.527,0,1))
 const rush=max(1-abs(h-8)/2.415,1-abs(h-17.65)/2.45,0)
 const weather=1-(r.bikes?.645:.337)*max(wet,snow)
 return clamp((.098+.818*dark+(r.tour?.052:.257)*rush)*weather,.064,1)
}
