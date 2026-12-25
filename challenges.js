import * as T from 'three'
import {clamp,abs,hypot,cos,sin,PI} from './roads.js'
import {angle} from './sim.js'
import {contact,hitStatic} from './impact.js'
import {challengeArt} from './challengeProps.js'

const mass='Massachusetts Avenue'
export const sprint=160
const arrival=78,departure=84,slalom=120,hold=1.2
// One set of dimensions for the bumper gap, painted box and parking judge.
const space={length:6.4,width:2.44},maxAngle=6
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const grade=v=>clamp(v,0,1)
const right=(p,a)=>(p.x-a.x)*cos(a.yaw)-(p.z-a.z)*sin(a.yaw)
const forward=(p,a)=>-(p.x-a.x)*sin(a.yaw)-(p.z-a.z)*cos(a.yaw)
function offset({x,z,yaw},r=0,f=0){
 return {x:x+r*cos(yaw)-f*sin(yaw),z:z-r*sin(yaw)-f*cos(yaw),yaw}
}

const raceWidth=2.25
function squaredDistance(s,x,z){
 const X=x-s.a.x,Z=z-s.a.z,t=clamp(X*s.dx+Z*s.dz,0,s.d)
 return (X-t*s.dx)**2+(Z-t*s.dz)**2
}

// Distance along the directed route matters in Davis, where the one-ways
// bend away from the station before swinging back onto Highland Avenue.
function leg(g,start,end,rows){
 const nodes=g.route(start,end,start.yaw,false)
 const parts=[]
 let length=0
 for(let i=1;i<nodes.length;i++){
  const a=nodes[i-1],b=nodes[i],d=distance(a,b)
  if(d<.01)continue
  const part={a,dx:(b.x-a.x)/d,dz:(b.z-a.z)/d,d,length}
  parts.push(part)
  // The route runs north. Bin by 32 m strips so each traffic check
  // tests only the few segments at that latitude, including seams.
  const bottom=Math.floor((Math.max(a.z,b.z)+raceWidth)/32)
  for(let j=Math.floor((Math.min(a.z,b.z)-raceWidth)/32);j<=bottom;j++){
   if(!rows.has(j))rows.set(j,[])
   rows.get(j).push(part)
  }
  length+=d
 }
 function fraction(x,z){
  let best=Infinity,along=0
  for(const s of parts){
   const X=x-s.a.x,Z=z-s.a.z,t=clamp(X*s.dx+Z*s.dz,0,s.d)
   const d=(X-t*s.dx)**2+(Z-t*s.dz)**2
   if(d<best){best=d;along=s.length+t}
  }
  return along/length
 }
 return {length,fraction}
}

export function challenges(scene,g){
 let root,art,id,spawn,bay,paintBay,porter,davis,first,second,split
 let checkpoint,done,clock,stopped,bumps,penalty,lastBump,lastMiss,cleared,dirty,status
 const objects=g.challengeBodies=[],gates=[],pullouts=[]
 function clear(){
  if(!root)return
  const resources=new Set()
  root.traverse(o=>{if(o.isMesh){resources.add(o.material);resources.add(o.geometry)}})
  root.removeFromParent()
  for(const r of resources)r.dispose()
  objects.length=gates.length=pullouts.length=0
  id=root=art=paintBay=status=null
  delete g.raceTraffic
  delete g.reserved
  delete g.noWalk
 }
 function snap(x,z,street=mass,name){
  const h=g.nearest(x,z,s=>s.road.n===street,true)
  if(street===mass&&h.s.dx>0)h.yaw=angle(h.yaw+PI)
  if(name){h.name=name;h.challenge=true}
  return h
 }
 function prop(at,kind,halfWidth,halfLength,soft=false,fleet=0){
  const mesh=art.prop(at,kind,fleet)
  const body={...at,mesh,kind,halfWidth,halfLength,soft}
  objects.push(body)
  return body
 }
 function gate(at,kind,w){
  const mesh=art.gate(at,kind,w)
  gates.push({...at,mesh,w})
 }
 function race(){
  const harvard=snap(-3609,-2207)
  spawn=offset(harvard,1.1)
  porter=snap(-3628,-3684,mass,'Porter Square')
  davis=snap(-3874,-4710,'Highland Avenue','Davis Square')
  const rows=new Map()
  first=leg(g,harvard,porter,rows)
  second=leg(g,porter,davis,rows)
  split=first.length/(first.length+second.length)
  gate(porter,'red',porter.s.w)
  gate(davis,'davis',davis.s.w)
  // Protect the starting grid, then favor moving cars on the actual race
  // route. No traffic is removed as it crosses the racing line or gates.
  g.reserved=(x,z)=>clock<6&&(spawn.x-x)**2+(spawn.z-z)**2<225
  g.raceTraffic=(x,z)=>{
   const row=rows.get(Math.floor(z/32))
   if(row)for(const s of row)if(squaredDistance(s,x,z)<raceWidth**2)return true
   return false
  }
 }
 function parking(){
  // The uphill block west of Louisburg Square has a sustained 10% grade.
  const street=snap(480,-438,'Mount Vernon Street')
  bay=offset(street,2.72)
  // Begin alongside the front sedan so a clean reverse arc is possible.
  spawn=offset(street,.09,5.5)
  for(const [kind,side,w,l] of [['sedan',1,.89,2.26],['wagon',-1,.94,2.31]]){
   prop(offset(bay,0,side*(space.length/2+l)),kind,w,l)
  }
  paintBay=art.bay(bay,space)
  g.reserved=(x,z)=>hypot(street.x-x,street.z-z)<32
  g.noWalk=(x,z)=>abs(right({x,z},street))<4.4&&abs(forward({x,z},street))<15
 }
 function move(){
  const start=snap(-2262,-1188)
  spawn=offset(start,1.85)
  let fleet=0
  function van(a,r,f,tilt=0){
   const pos=offset(a,r,f)
   pos.yaw+=(r<0?PI:0)+tilt
   return prop(pos,'truck',1.19,3.4,false,fleet++)
  }
  // Mid-block placements on Mass Ave. Sign denotes the open side.
  const zones=[[-2331,-1243,1],[-2414,-1310,-1],[-2552,-1424,1],
   [-2662,-1516,-1],[-2801,-1613,1],[-2922,-1677,-1],
   [-3010,-1720,1],[-3184,-1852,-1],[-3270,-1946,1]]
  for(let i=0;i<zones.length;i++){
   const [x,z,side]=zones[i],a=snap(x,z)
   const w=i<3?3:i<6?2.75:2.5
   const center=offset(a,side*(w+.22))
   gate(center,'move',w)
   // Two trucks by the curb and a third double-parked toward the yellow line.
   const curb=-side*(a.s.w-1.56)
   van(a,curb,1.5)
   van(a,curb,-8.6)
   van(a,-side*(i<3?1.58:1.19),-8.8,side*(i%3===0?.095:-.074))
   const sofa=offset(a,-side*1.78,.74)
   sofa.yaw+=side*.17
   prop(sofa,'couch',1.105,.5,true)
   prop(offset(a,-side*2.88,-1.4),'boxes',.63,.38,true)
   prop(offset(a,-side*1.19,-1.03),'boxes',.63,.38,true)
   for(const f of [-3,0,3]){
    prop(offset(a,-side*.19,f),'cone',.24,.24,true)
    prop(offset(a,side*(2*w+.63),f),'cone',.24,.24,true)
   }
  }
  // The space between gates varies from 98 to 221 m. Snap each additional
  // squeeze to a straight stretch away from the turns and side streets.
  // +1 and -1 label the open side, 0 leaves a slot down the middle.
  const pairs=[
   [-2293,-1212,-1],[-2369,-1274,0],
   [-2458,-1345,1],[-2512,-1389,-1],
   [-2593,-1458,-1],[-2622,-1483,1],
   [-2711,-1554,1],[-2761,-1588,-1],
   [-2843,-1638,-1],[-2883,-1659,1],
   [-2965,-1698,0],
   [-3057,-1743,-1],[-3114,-1780,1],
   [-3239,-1912,0],
   [-3297,-1976,-1],[-3323,-2005,1]
  ]
  for(const [i,[x,z,side]] of pairs.entries()){
   const a=snap(x,z),dir=-side||(i%2?1:-1)
   // Tuck the cab back toward the curb on narrow blocks. Allow for the
   // extra swing of the rear corner, not just the final truck width.
   const from=Math.min(a.s.w-2.1,5.68),to=side?Math.max(.96,7.55-a.s.w):3.18
   van(a,-dir*(side?Math.min(5.55,a.s.w-1.5):3.16),i%2?1.5:-1.5)
   const body=van(a,dir*from,dir*10)
   pullouts.push({...a,side,dir,body,from,to,age:0,duration:2.8+(i%4)*.24,
    pose:art.reversing(body.mesh),phase:i*.213})
  }
  const finish=snap(-3352,-2036)
  gate(finish,'finish',finish.s.w)
  // Clear the event corridor without removing traffic on adjacent streets.
  function closed(x,z){
   if(x<finish.x-42||x>start.x+40||z<finish.z-42||z>start.z+40)return false
   return (g.nearest(x,z,s=>s.road.n===mass)?.d??Infinity)<13
  }
  g.reserved=closed
  g.noWalk=(x,z)=>closed(x,z)&&g.onRoad(x,z,.3)
 }
 function start(mode){
  clear()
  id=mode;checkpoint=clock=stopped=bumps=penalty=cleared=0
  lastBump=lastMiss=-10
  done=dirty=false
  root=new T.Group()
  root.name='Challenge'
  art=challengeArt(root,g.height)
  if(id==='park')parking()
  else if(id==='red')race()
  else move()
  // Register the whole group together so the headlight shader sees the rigs.
  scene.add(root)
  return {...spawn}
 }
 function impact(event){
  if(!id||done||event.speed<.21||clock-lastBump<.85)return
  lastBump=clock;bumps++;stopped=0
  if(id==='move'){penalty+=4;dirty=true}
 }
 function step(dt){
  if(!id||done||!dt)return
  const p=g.player
  for(const a of pullouts){
   if(a.age>=a.duration||abs(a.x-p.x)>65||abs(a.z-p.z)>65||distance(p,a)>65)continue
   const age=Math.min(a.duration,a.age+dt)
   // Back out in an S, easing at both ends. The cab follows the tangent
   // of the path so the body swings out before the wheels straighten.
   const u=.5-.5*cos(PI*age/a.duration),sweep=a.from-a.to
   const next=offset(a,a.dir*(a.from-sweep*u*u*(3-2*u)),a.dir*10*(1-u))
   next.yaw+=(a.dir<0?PI:0)-Math.atan(sweep*6*u*(1-u)/10)
   // Yield to an occupied space. The existing solid body still catches
   // a driver hitting a truck but a reversing truck cannot pin the car.
   next.halfLength=a.body.halfLength;next.halfWidth=a.body.halfWidth
   if(contact(p,next))continue
   a.age=age
   a.body.x=next.x;a.body.z=next.z;a.body.yaw=next.yaw
  }
  for(const b of objects){
   if(b.down){
    if(b.age>=1)continue
    b.age+=dt
    const t=Math.min(1,b.age),k=1-(1-t)**3
    const x=b.x+b.dx*k,z=b.z+b.dz*k
    b.mesh.position.set(x,g.height(x,z)+.02+1.3*t*(1-t),z)
    b.mesh.rotation.y=b.yaw+k*b.dx
    b.mesh.rotation.x=1.38*k
    b.mesh.scale.setScalar(grade((1-t)*3))
    if(t===1)b.mesh.visible=false
    continue
   }
   if(abs(p.x-b.x)>7||abs(p.z-b.z)>7)continue
   if(!b.soft){
    hitStatic(p,b,g,id==='park'?'parked':'prop')
    continue
   }
   // Light cargo tumbles out of the way.
   const h=contact(p,b)
   if(!h)continue
   b.down=true;b.age=0
   const factor=clamp(abs(p.v)*.22,.55,3.8)
   b.dx=-h.nx*factor;b.dz=-h.nz*factor
   const speed=abs(p.v)
   p.v*=b.kind==='cone'?.99:b.kind==='boxes'?.95:.83
   g.onImpact?.({speed,x:h.x,z:h.z,kind:'prop'})
  }
 }
 function parkStatus(dt,p){
  const lateral=right(p,bay),along=forward(p,bay),a=angle(p.yaw-bay.yaw)
  const deg=abs(a)*180/PI
  // Project all four corners into the space, including on the slope.
  const span=abs(sin(a))*2.34+abs(cos(a))*.935
  const length=abs(cos(a))*2.34+abs(sin(a))*.935
  const fitsWidth=abs(lateral)+span<=space.width/2
  const inside=fitsWidth&&abs(along)+length<=space.length/2-.03&&deg<=maxAngle
  const still=hypot(p.v,p.slip||0)<.1&&abs(p.spin||0)<.03
  stopped=inside&&still?stopped+dt:0
  paintBay(inside,clock)
  const deductions=bumps*100+Math.round(clock*1.5+abs(lateral)*300+abs(along)*83+deg*12)
  const score=Math.max(1,1000-deductions)
  if(stopped>=hold)done='win'
  const bumpText=bumps+' bump'+(bumps===1?'':'s')
  const title=inside?'Stop in the bay':along>3?'Reverse into the bay':'Center the Highlander'
  let detail
  if(inside)detail=still?'Stay still · '+Math.max(0,hold-stopped).toFixed(1)+' s':'Hold the handbrake'
  else if(clock-lastBump<1.25)detail='Contact · −100 points'
  else if(along>3.55&&lateral<-.4)detail=p.v< -2.3?'Coast + steer right':'Reverse + steer right'
  else if(along>1&&a>.19)detail='Coast back + steer left'
  else if(deg>maxAngle)detail='Straighten · '+Math.round(deg)+'° off'
  else if(!fitsWidth)detail=(lateral<0?'Right ':'Left ')+abs(lateral).toFixed(1)+' m · '+Math.round(deg)+'° off'
  else detail=(along>0?'Back ':'Forward ')+abs(along).toFixed(1)+' m'
  return {title,detail,time:clock,score,progress:grade(stopped/hold),
   summary:bumpText+' · '+deg.toFixed(1)+'° off · '+Math.round(abs(lateral)*100)+' cm off center'}
 }
 function raceStatus(p){
  const gate=gates[checkpoint]
  const time=Math.max(0,sprint-clock)
  if(!time)done='loss'
  else if(abs(forward(p,gate))<3&&abs(right(p,gate))<gate.w+.6){
   gate.mesh.visible=false
   if(++checkpoint===2)done='win'
  }
  const progress=done==='win'?1:checkpoint?split+(1-split)*second.fraction(p.x,p.z):split*first.fraction(p.x,p.z)
  const rival=clock<arrival?clock/arrival*split:split+(1-split)*grade((clock-departure)/(sprint-departure))
  const detail=clock<arrival?'Train to Porter · '+Math.ceil(arrival-clock)+' s':clock<departure?'Train stopped at Porter':'Train to Davis · '+Math.ceil(time)+' s'
  return {title:checkpoint?'Beat the train to Davis':'Pass the Porter gate',detail,
   target:done?null:checkpoint?davis:porter,progress,rival,time,
   score:done==='win'?1000+Math.round(time*10):Math.floor(progress*1000),
   summary:done==='win'?'Beat the train by '+time.toFixed(1)+' s':'The train reached Davis first'}
 }
 function moveStatus(p){
  const gate=gates[checkpoint]
  const last=checkpoint===gates.length-1
  const ahead=-forward(p,gate),side=right(p,gate),through=abs(side)<gate.w
  if(clock+penalty>=slalom)done='loss'
  else if(abs(ahead)<2.4&&(through||!last&&abs(side)<13.5)){
   if(!through){lastMiss=clock;penalty+=6}
   else if(!dirty)cleared++
   dirty=false
   gate.mesh.visible=false
   if(++checkpoint===gates.length)done='win'
  }
  const time=Math.max(0,slalom-penalty-clock)
  if(!time)done='loss'
  const next=gates[checkpoint]
  const progress=next?(checkpoint+grade(1-distance(p,next)/distance(checkpoint?gates[checkpoint-1]:spawn,next)))/gates.length:1
  const title=next&&checkpoint<gates.length-1?'Gate '+(checkpoint+1)+' of '+gates.length:'Harvard finish'
  const clean=cleared+' clean · '+penalty+' s penalty'
  let detail=clean
  if(clock-lastMiss<1.5)detail='Missed gate · −6 s'
  else if(clock-lastBump<1.5)detail='Contact · −4 s'
  else if(next&&forward(p,next)>2.4)detail='Turn back to the gate'
  else if(next){
   let direction=checkpoint===gates.length-1?'Finish':checkpoint%2?'Keep left':'Keep right'
   let meters=distance(p,next)
   for(const a of pullouts){
    const range=distance(p,a)
    if(range>=meters||forward(p,a)>2.5)continue
    meters=range
    direction=a.side>0?'Gap on right':a.side<0?'Gap on left':'Center gap'
   }
   detail=direction+' · '+Math.round(meters)+' m · '+cleared+' clean'
  }
  return {title,detail,time,progress,score:cleared*100+Math.round(time*10),summary:clean}
 }
 function update(dt){
  if(!id)return null
  if(done)return status
  clock+=dt
  const p=g.player
  // WebGL's far plane is over a kilometre away. Avoid drawing every box
  // and cone on the course when only a few blocks are visible.
  for(const o of objects)if(!o.down)o.mesh.visible=distance(p,o)<285
  for(const a of pullouts)if(a.body.mesh.visible)a.pose(a.body,(clock+a.phase)%.72<.36)
  for(let i=checkpoint;i<gates.length;i++)gates[i].mesh.visible=distance(p,gates[i])<390
  const result=id==='park'?parkStatus(dt,p):id==='red'?raceStatus(p):moveStatus(p)
  status={target:null,...result,done,checkpoint}
  return status
 }
 return {start,step,update,impact,clear,
  get bay(){return id==='park'?bay:null},reset:()=>id&&start(id)}
}
