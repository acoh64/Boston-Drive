import {course} from './course.js'
import {clamp,hypot} from './roads.js'

const {abs,min,max}=Math
const sat=x=>clamp(x,0,1)
const smooth=x=>sat(x)**2*(3-2*sat(x))
export function linear(stations,d){
 if(d<=stations[0][0])return stations[0][1]
 for(let i=1;i<stations.length;i++)if(d<stations[i][0]){
  const [x,a]=stations[i-1],[X,b]=stations[i]
  return a+(b-a)*((d-x)/(X-x))
 }
 return stations.at(-1)[1]
}
// Cubic vertical curves. Controls are distance along the bridge in metres,
// crown elevation in the game's datum and tangent grade at that point.
export function profile(stations,d){
 if(d<=stations[0][0])return stations[0][1]
 for(let i=1;i<stations.length;i++){
  const [X,b,s=0]=stations[i]
  if(d>X)continue
  const [x,a,r=0]=stations[i-1],l=X-x,t=(d-x)/l
  return a+(b-a)*smooth(t)+t*(1-t)*l*((1-t)*r-t*s)
 }
 return stations.at(-1)[1]
}
export function axis(x,z,X,Z){
 const n=hypot(X-x,Z-z),u=(X-x)/n,v=(Z-z)/n
 return {x,z,u,v,n,point:(d,l=0)=>[x+d*u-l*v,z+d*v+l*u],
  dist:(a,b)=>u*(a-x)+v*(b-z),side:(a,b)=>u*(b-z)-v*(a-x)}
}
// The original footprints include the station roofs and canopies. Keep
// vehicles clear of the headhouse itself but free the streets below.
export function riverLots(data,grid,blocks=[]){
 const buildings=data.buildings
 for(const block of blocks){
  block.rows=block.rows.filter(r=>{
   if((r.id<71081||r.id>71084)&&r.id!==71548)return true
   buildings[r.id].retired=true
   block.facets-=r.nf;block.nv-=r.nv
   return false
  })
 }
 for(let i=16261;i<=16267;i++){
  const b=buildings[i],x=b?.p[0][0]
  if(x>235&&x<375&&b.p[0][1]<-766)b.retired=true
 }
 buildings.push({handBuilt:true,p:[[366.37,-806.46],[378.33,-804.42],[391.29,-797.27],[395.68,-789.36],[393.37,-781.36],[382.11,-776.98],[371.4,-776.97],[360.64,-780.17],[362.67,-787.47],[370.21,-786.43],[373.11,-796.34],[365.81,-798.48]],h:10})
 // Restore the through movement beneath Mass Ave. These two one-way
 // carriageways must not join the ramp coming down from the westbound side.
 if(!data.roads.some(r=>r.p[0][0]===-1231.9&&r.p[0][1]===273.1))
  data.roads.push({n:'Storrow Drive',o:1,b:0,t:'motorway',w:12,p:[[-1231.9,273.1],[-1210.7,265.2]]})
 const lanes=data.roads.find(r=>r.n==='Longfellow Bridge'&&r.p[0][0]===284)
 if(lanes&&lanes.p.length===5){
  // The westbound merge runs outside the inbound platform stair.
  lanes.p.splice(3,0,[240.4,-817.52],[208.1,-820.55],[184.4,-820.92])
 }
 const west=data.roads.find(r=>r.p[0][0]===-1092&&r.p[0][1]===203&&r.n==='Storrow Drive')
 if(west&&!data.roads.some(r=>r.p[0][0]===-1092&&r.p[0][1]===203&&r.p[1][0]===-1129.6))
  data.roads.push({n:'',t:'motorway_link',o:1,b:0,w:6,p:[[-1092,203],[-1129.6,218.2],[-1139.7,222.9],[-1157.3,232.1]]})
 // Cut the shallow eastbound trench into the same local DEM used for
 // tires, foot placement, terrain and all ground materials.
 const cm=new Uint16Array(grid),cut=axis(-1221.3,269.15,-1165.7,249.3)
 for(let i=-113;i<=-90;i++)for(let j=17;j<=28;j++){
  const d=cut.dist(i*12,j*12),s=cut.side(i*12,j*12),k=656+i+(660+j)*1200
  const trench=smooth((74-abs(d))/54)*smooth((23-abs(s))/11)
  const rise=smooth((42-abs(d))/33)*smooth((s-14)/12)*smooth((63-s)/33)
  cm[k]=Math.round(cm[k]*(1-trench)+12*trench+105*rise)
 }
}
const longSlope=.1021
export const longAxis=axis(0,-832.44,1,-832.44+longSlope)
export const massAxis=axis(-1235.9,229.5,-1432.3,-310.7)
export const buAxis=axis(-2922.2,57.6,-2946.9,300)
// One- and two-lane approaches flare away from the Red Line platforms.
export const longEdges=(d,s)=>{
 const extra=max(0,d-170)
 if(s>0){
  const r=linear([[0,3.94],[39,7.1],[75,7.64],[114,10.89]],extra)
  return [r,linear([[0,13.13],[42,14.16],[77,15.4],[114,19.67]],extra)]
 }
 return [linear([[0,3.94],[40,6.87],[96,7.61],[114,8.55]],extra),
  linear([[0,11.61],[78,12.15],[100,12.44],[114,16.96]],extra)]
}
const longGrade=[[-353,2.25,.034],[-287,6.51,.055],[-189,9.095,.017],[-40,10.42,0],[80,9.9,-.008],[168,9.01,-.013],[217,7.65,-.053],[270,4.29,-.055],[285,3.63,-.022]]
export const trackHeight=d=>d<152?profile(longGrade,d)+.304:profile([[152,9.503,-.013],[214,9.24,-.003],[337,9.238],[361,9.326,.003],[412,9.279,-.009],[480,7.38,-.045],[527,5.08,-.057],[627,-1.91,-.073]],d)
function surface(g,line,a,b,grades,name,edges){
 const {dist,side}=line
 function height(x,z){
  const d=dist(x,z),e=min(d-a,b-d)
  if(e<=0)return g.height(x,z)
  const y=profile(grades,d)
  const fade=name==='Harvard Bridge'&&d<0?5:9
  if(e>fade)return y
  const base=g.height(x,z)
  return base+(max(base+.018,y)-base)*smooth(e/fade)
 }
 function contains(x,z,margin=0){
  const d=dist(x,z)
  if(d<a||d>b)return false
  const l=side(x,z),[inner,outer]=edges(d,Math.sign(l)||1)
  return (inner===0||abs(l)>inner-margin)&&abs(l)<outer+margin
 }
 const deck={...line,a,b,name,height,edges,contains,walk:true}
 deck.clearance=(x,z)=>{
  const d=dist(x,z),z1=side(x,z),[inner,outer]=edges(d,Math.sign(z1)||1)
  return min(outer+2.54-abs(z1),inner>0?abs(z1)-inner:Infinity,d-a+1.63,b-d+1.63)
 }
 deck.wall=(x,z,r,walk)=>{
  const d=dist(x,z)
  if(d<a+.44||d>b-.44)return false
  const l=side(x,z),[inner,outer]=edges(d,Math.sign(l)||1)
  return (inner>0&&abs(l)<inner+r)||abs(l)>outer-r+(walk?2.4:-.06)
 }
 return deck
}
// The GIS driving edge is outside the painted buffer. Share the actual
// stripe position between the road surface, traffic and the cycle paths.
export function cycleWidth(b,d,s){
 const [inside,edge]=b.edges(d,s)
 if(b.name==='Longfellow Bridge')return min(3.87,max(1.986,edge-inside-4.446))
 return b.name==='Harvard Bridge'?3.717:1.593
}
function vehicleCourse(b,H,U){
 const axis=(fx,fz)=>fx*b.u+fz*b.v
 b.trafficOffset=(seg,k,d,lane)=>{
  const cos=k*axis(seg.dx,seg.dz)
  if(abs(cos)<.79||seg.road.o&&b===H)return 0 // Storrow ramp
  const a=k===1?seg.a:seg.b
  const x=a.x+k*seg.dx*d,z=a.z+k*seg.dz*d,s=cos<0?-1:1
  const distance=b.dist(x,z)
  const [inner,edge]=b.edges(distance,s)
  const outside=edge-cycleWidth(b,distance,s)
  const center=b===U?s>0?3.394:lane===0?-.17:-3.469:s*(inner+outside)*.5
  return (center-b.side(x,z))/cos
 }
 b.limitShift=(car,wanted)=>{
  const {x,z,fx,fz}=car,u=axis(fx,fz),d=b.dist(x,z)
  if(abs(u)<.828||d<b.a+3||d>b.b-4)return wanted
  const s=u<0?-1:1,l=b.side(x,z),[inner,edge]=b.edges(d,s)
  if(abs(l)>edge+.1)return wanted
  const margin=(car.halfWidth||.97)+.227
  const lo=b===U?1.475*s+margin:inner+margin
  const hi=edge-cycleWidth(b,d,s)-margin
  return (clamp((l+wanted*u)*s,lo,max(lo,hi))*s-l)/u
 }
}
export function riverDecks(g){
 const L=surface(g,longAxis,-352.53,283.8,longGrade,'Longfellow Bridge',longEdges)
 const H=surface(g,massAxis,-72.96,598.37,[[-72.96,3.38,0],[-46,4.343,.058],[-27,5.07,.025],[8,5.755,.008],[74,5.995,.002],[295,6.045],[478,5.636,-.011],[558,3.358,-.054],[598.37,1.126,-.048]],'Harvard Bridge',()=>[0,7.854])
 const U=surface(g,buAxis,0,243.66,[[0,3.486,.037],[49,7.81,.091],[100,10.787,.008],[138,10.68,-.017],[180,8.519,-.064],[243.66,4.534,-.045]],'Boston University Bridge',()=>[0,6.867])
 g.bridges=[L,H,U]
 for(const b of g.bridges)vehicleCourse(b,H,U)
 const decks=[L,H,U,...g.viaducts??[],...g.extraDecks??[]]
 const ramp=course([[-1157.3,232.1],[-1195.7,252.4],[-1200.6,254.1],[-1210.3,254.1],[-1228.2,251.1]])
 H.ramp=ramp
 const rampMask=(x,z)=>x> -1229&&x< -1152&&z>226&&z<262
 const climb=(x,z)=>{
  if(!rampMask(x,z))return
  const h=ramp.project(x,z)
  return h.distance<5.43?h:null
 }
 const hh=H.height,hc=H.contains,hw=H.wall
 H.height=(x,z)=>{
  const p=climb(x,z)
  if(!p)return hh(x,z)
  const q=smooth(p.d/(ramp.length-9))
  return g.height(x,z)*(1-q)+q*hh(x,z)
 }
 H.wall=(x,z,r,walk)=>{
  const p=climb(x,z)
  if(H.dist(x,z)< -63.06||p&&p.distance<3.45-r)return false
  if(H.side(x,z)>7.4&&x> -1224)return !!p&&p.d>2
  return hw(x,z,r,walk)
 }
 H.contains=(x,z,m)=>hc(x,z,m)||!!climb(x,z)
 for(const s of g.segments){
  const r=s.road
  if(!r.b){
   if(s.a.x===-1214.7&&s.a.z===288.5)s.bridge=H
   continue
  }
  if(r.n===L.name)s.bridge=L
  if(r.n===H.name&&s.w>7||r.p[0][0]===-1157.3||r.n==='Massachusetts Avenue'&&s.a.x>=-1236&&s.a.x< -1225&&s.a.z>218)s.bridge=H
  if(r.n===U.name&&s.len>180)s.bridge=U
 }
 const oldStep=g.driveLevel
 function set(deck){
  g.over=deck
  g.driveHeight=g.under?.height||deck?.height||g.height
 }
 // A car only changes levels at a bridge landing. A player on either
 // parkway continues below an overhead crossing, even on a sharp turn.
 function step(current,x,z,walk){
  if(current){
   if(current.contains(x,z,walk?2.75:.64))return current
   return null
  }
  for(const b of decks){
   if(!b.contains(x,z,walk?2.39:0))continue
   const rise=abs(b.height(x,z)-g.height(x,z))
   if(rise<.58&&(!b.viaduct||rise>.026))return b
  }
  return null
 }
 g.locateDeck=(p,hit)=>set(g.under?null:(hit||g.nearest(p.x,p.z,null,true))?.s.bridge||null)
 g.driveLevel=p=>{
  oldStep?.(p)
  set(g.under?null:step(g.over,p.x,p.z,false))
 }
 g.deckWall=(x,z,r,b)=>{
  if(b&&b.contains(x,z,6.3))return b.wall(x,z,r,r<.44)
  for(const h of decks)if(h.contains(x,z,2.5)&&abs(h.height(x,z)-g.height(x,z))<.58&&h.wall(x,z,r,r<.44))return true
 }
 g.walkLevel=p=>{p.deck=step(p.deck,p.x,p.z,true)}
 g.walkY=p=>p.deck?p.deck.height(p.x,p.z)+(p.deck.contains(p.x,p.z)?.008:.142):g.height(p.x,p.z)
 g.viewHeight=(x,z)=>{
  for(const b of decks)if(b.contains(x,z,2.25)&&(b.viaduct||b.dist(x,z)>b.a+3&&b.dist(x,z)<b.b-3)){
   const h=g.nearest(x,z,null,true)
   if(h?.s.bridge===b||h?.d>6.2||g.water.contains(x,z))return b.height(x,z)
  }
  return g.height(x,z)
 }
 const previous=g.clearFixture
 g.clearFixture=(x,z)=>previous?.(x,z)||decks.some(b=>b.contains(x,z,4.1))
 return {L,H,U}
}
