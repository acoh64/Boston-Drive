import {clamp} from './roads.js'

const {sin,cos,abs,atan2,hypot,PI,min,max}=Math
const wrap=a=>atan2(sin(a),cos(a))

// Positions use the same city coordinates as a driving start. Heights
// are above terrain, not sea level. Aim points are in world coordinates.
export const skyline=[
 ['Beacon Hill',319,-546,57,641,23,-557,51],
 ['The Great Dome',-1262,-334,59,-1389,22,-607,32],
 ['Fenway Park',-1732,916,79,-1850,18,818,57],
 ['Charles River',-852,24,49,39,9,-138,32],
 ['Back Bay',-1379,420,104,-599,67,492,49],
 ['The Zakim Bridge',719,-1525,91,965,44,-1651,48],
 ['North End',1542,-1401,65,1417,22,-1177,45],
 ['South Boston',3708,1913,67,3205,19,1990,37],
 ['Cambridgeport',-2607,-1020,37,-2496,11,-1178,51],
 ['Central Square',-2288,-1207,39,-2380,13,-1284,55],
 ['Harvard Square',-3607,-2216,32,-3618,12,-2144,56],
 ['Davis Square',-3924,-4714,29,-3885,10,-4648,57],
 ['Public Garden',380,33,37,396,2,-71,53],
 ['Copley Square',-220,503,39,-120,22,469,48],
 ['Quincy Market',1741,-659,43,1566,14,-673,37],
 ['MIT Club Tennis',-1843,-417,66,-1798,29,-318,58]
]
export function skyView(g,i,aspect=16/9){
 const [title,x,z,eye,X,Y,Z,angle]=skyline[i]
 const fov=aspect<1.68?min(90,Math.atan(Math.tan(angle*PI/360)*1.68/Math.max(.1,aspect))*360/PI):angle
 const yaw=atan2(x-X,z-Z),pitch=atan2(Y-g.height(x,z)-eye,hypot(x-X,z-Z))
 return {x,z,yaw,pitch,fov,eye,title,index:i}
}

export function captureView(g,v,camType=0){
 const x=v.x,z=v.z,eye=clamp(v.eye,1.37,221)
 const pitch=clamp(v.pitch,-1.44,1.44)
 return {...v,x,z,yaw:wrap(v.yaw),pitch,fov:clamp(v.fov,14,90),eye,free:true,
  altitude:g.height(x,z)+eye,camType,index:v.index??-1,
  vx:0,vz:0,vy:0,limit:'',modified:false}
}
export function encodeView(v,carYaw,look,tilt,car){
 return [v.x.toFixed(3),v.z.toFixed(3),carYaw.toFixed(3),wrap(v.yaw+look).toFixed(5),
  clamp(v.pitch+tilt,-1.44,1.44).toFixed(5),v.fov.toFixed(2),v.eye.toFixed(3),...(car?[car.x.toFixed(3),car.z.toFixed(3)]:[])]
}

export function skyFlight(g,v,keys,dt,look,tilt){
 const key=k=>+keys.has(k)
 const up=key('Space')-max(key('ShiftLeft'),key('ShiftRight'))
 const horizontal=key('KeyD')-key('KeyA'),forward=key('KeyW')-key('KeyS')
 const Y=key('ArrowLeft')-key('ArrowRight'),T=key('ArrowUp')-key('ArrowDown')
 v.yaw=wrap(v.yaw+Y*dt*v.fov*.025)
 v.pitch=clamp(v.pitch+T*dt*v.fov*.019,-1.44-tilt,1.44-tilt)
 const theta=v.yaw+look,u=cos(theta),w=sin(theta)
 const ease=1-Math.exp(-dt*9.3)
 const speed=min(42,4.6+v.eye*.453)*min(1.17,v.fov*.021)
 const step=speed/max(1,hypot(horizontal,forward))
 v.vx+=((horizontal*u-forward*w)*step-v.vx)*ease
 v.vz+=((-forward*u-horizontal*w)*step-v.vz)*ease
 v.vy+=(up*min(26,8.76+v.eye*.215)-v.vy)*ease
 const x=v.x+v.vx*dt,z=v.z+v.vz*dt
 const next=g.height(x,z),y=clamp(v.altitude+v.vy*dt,next+1.37,next+221)
 const moving=abs(v.vx)+abs(v.vz)>.023
 const roof=g.solids.top(x,z)
 v.limit=''
 // The cutaway is approximate for buildings with setbacks. Stop at a
 // roofline when approaching from outside, allow a shared view to exit.
 if(moving){
  if(!g.inBounds(x,z))v.limit='Map boundary'
  else if(roof>0&&y<next+roof+.282&&v.altitude>=g.height(v.x,v.z)+g.solids.top(v.x,v.z)+.231)v.limit='Rise to clear the roof'
  else{v.x=x;v.z=z}
 }
 if(up||horizontal||forward||Y||T)v.modified=true
 const ground=g.height(v.x,v.z)
 const base=g.solids.top(v.x,v.z)
 const minEye=base>0&&v.eye>=base+.264?base+.28:1.37
 v.eye=clamp(y-ground,minEye,221)
 if(v.vy<0&&v.eye<=minEye+.001&&base)v.limit='Roof below'
 v.altitude=ground+v.eye
}
export function heading(yaw){
 return String((Math.round(-yaw*180/PI)%360+360)%360).padStart(3,'0')+'°'
}
export const flightKeys=new Set(['KeyW','KeyS','KeyA','KeyD','Space','ShiftLeft','ShiftRight',
 'ArrowRight','ArrowLeft','ArrowUp','ArrowDown'])
