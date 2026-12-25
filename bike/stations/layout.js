// X points down the row, Z from the locks to the back wheels. The Boston
// standard has four docks per ten-foot module, with a three-foot baseplate.
export const pitch=.762, terminal=1.372, halfDepth=.915
export const halfLength=n=>(n*pitch+terminal)/2
export function at(p,u,v){
 return {x:p.cx+u*p.dx-v*p.dz,z:p.cz+u*p.dz+v*p.dx}
}
export function rowDistance(p,x,z){
 const a=x-p.cx,b=z-p.cz
 return Math.hypot(Math.max(0,Math.abs(a*p.dx+b*p.dz)-p.half),Math.max(0,Math.abs(b*p.dx-a*p.dz)-halfDepth))
}
export function unpack([id,name,cx,cz,angle,capacity,u,v,reverse,apron]){
 const dx=Math.cos(angle),dz=Math.sin(angle),half=halfLength(capacity)
 const yaw=reverse?Math.atan2(dx,dz):Math.atan2(-dx,-dz)
 const p={id,name,cx,cz,angle,dx,dz,capacity,half,yaw}
 p.apron=apron?v+Math.sign(v)*.46:0
 p.kiosk=at(p,-half+.45,-.483)
 return Object.assign(p,at(p,u,v))
}
