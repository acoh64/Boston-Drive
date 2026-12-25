import {course} from '../course.js'
import {ink,rect} from '../panels.js'

const {sin,cos,PI,min}=Math

export function roadStencil(g,path,d,offset,mark,w,h,sg=1,y=.031){
 const p=(a,b)=>{
  const {x,z}=path.sample(d+sg*b,offset+sg*a,3.579)
  return [x,g.height(x,z)+y,z]
 }
 mark.face([p(-w/2,-h/2),p(w/2,-h/2),p(w/2,h/2),p(-w/2,h/2)])
}
export function bikeSymbol(art){
 return art.plate('Bicycle stencil',192,332,(c,w,h)=>{
  c.strokeStyle='#f6eed8';c.fillStyle=c.strokeStyle;c.lineWidth=10;c.lineJoin='round'
  for(const x of [46,146]){
   c.beginPath();c.ellipse(x,256,37,61,0,0,2*PI);c.stroke()
  }
  c.beginPath();c.moveTo(46,256);c.lineTo(75,153);c.lineTo(100,256);c.lineTo(46,256)
  c.moveTo(76,185);c.lineTo(127,164);c.lineTo(100,256)
  c.moveTo(146,256);c.lineTo(118,132);c.lineTo(142,126)
  c.moveTo(58,151);c.lineTo(83,151);c.stroke()
  rect(c,88,31,16,84,c.strokeStyle)
  c.beginPath();c.moveTo(45,74);c.lineTo(96,4);c.lineTo(146,74);c.lineTo(96,47);c.fill()
 })
}
export function busSymbol(art){
 return art.plate('Bus stencil',281,168,(c,w,h)=>{
  c.scale(1,1.71);ink(c,'BUS',w/2,53,111,272,'#f3efdf','bold')
 })
}

// Follow the surveyed Cambridge stripes. The rough edge at the crosswalk
// opposite the 77 steps is intentionally interrupted for through buses.
export function lobbyLane(V,g){
 const {S,art}=V
 const road=g.nearest(-1556,-604,s=>s.road.n==='Massachusetts Avenue')?.s.road
 if(!road||road.p.length<7)return
 const path=course(road.p)
 road.lobbyLane=true
 const paint=bikeSymbol(art),stop=busSymbol(art)
 const bay=[[68,3.49,5.487],[76,3.788,5.455],[83,3.631,5.247],[90,3.547,5.089],
  [99,3.486,5.241],[104,3.564,5.364],[112,3.929,5.616],[118,4.19,5.67],[127,4.389,5.881],[135,4.551,5.997]]
 const across=[[9,-3.21,-5.94],[22,-3.24,-6.09],[41,-3.119,-6.206],[55,-3.133,-6.286]]
 const p=(d,a)=>{
  const q=path.sample(d,a,2.357)
  return S.local(q.x,q.z)
 }
 for(const [line,dir]of [[bay,1],[across,-1]]){
  for(let i=1;i<line.length;i++){
   let [d,u,v]=line[i-1]
   const [end,r,t]=line[i]
   for(let k=0;k<4;k++){
    const a=k*.25,b=a+.25
    const pos=(w,c,f)=>p(d+(end-d)*f,w+(c-w)*f)
    const inn=f=>pos(u+.076*dir,r+.076*dir,f)
    const out=f=>pos(v-.063*dir,t-.063*dir,f)
    S.surface([inn(a),inn(b),out(b),out(a)],dir>0?0x688c76:0x79736e,4,.017,3.41)
   }
  }
 }
 for(const d of [76.68,119.31])roadStencil(g,path,d,d<100?4.64:4.934,paint,1.013,3.049)
 roadStencil(g,path,104.776,7.068,stop,1.646,2.238)
 roadStencil(g,path,42.813,-8.137,stop,1.662,2.348,-1)
 for(let d=111;d<131;d+=4.851)S.path(...p(d,5.427+(d-111)*.019),...p(d+2.47,6.961+(d-111)*.02),.108,0xeae5d4,4,.022)
}
