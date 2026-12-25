// The survey stops at the public streets on either side of Kenmore.
// Follow the MBTA's stop points and busway shape through the missing gap.
// Platforms A and C have connecting rides within the current bus network.
import {course} from '../course.js'

const {hypot}=Math
const platform=[[897,'A',-1684.06,565.31],[899,'C',-1708.09,566.09]]
// The curb bends slightly toward Beacon as it nears the eastern signal.
const bays=[[-1734.76,564.42],[-1723.6,563.771],[-1712.946,563.142],[-1699.978,562.429],[-1688.998,561.781],[-1677.63,561.169]]
const exit=[[-1674.389,560.831],[-1671.686,560.009],[-1669.193,558.681],[-1667.02,556.632],
 [-1665.518,554.16],[-1664.831,551.122],[-1664.814,548.959],[-1665.216,546.715],[-1666.255,544.318],
 [-1667.926,542.537],[-1670.276,541.243],[-1672.421,540.624]]
const entry=[[-1768.745,580.723],[-1763.214,578.36],[-1755.75,574.325],[-1746.323,568.897],[-1740.018,565.944]]

// Leave the Highlander on the hotel side of the divided avenue.
// The westbound lanes and the median are both in the turning loop.
export function kenmoreParking(g){
 return g.nearest(-1680.27,577.96,s=>s.road.n==='Commonwealth Avenue'&&s.len>8&&!s.tube&&!s.bridge,true)
}

export function connectKenmore(net){
 const {stops,lines}=net
 const arrivals=[],departures=[]
 for(const l of lines){
  if(!['57','8','19'].includes(l.ref))continue
  const start=l.path.points[0],end=l.path.points.at(-1)
  if(hypot(start.x+1666,start.z-542)<4)departures.push(l)
  if(hypot(end.x+1774,end.z-582)<4)arrivals.push(l)
 }
 if(!departures.length)return
 const platforms=platform.map(([id,bay,x,z])=>{
  const yaw=-1.515
  const s={index:stops.length,id,name:'Kenmore · Bay '+bay,bay,x,z,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw),lines:[]}
  stops.push(s)
  return s
 })
 // The relation used for both halves of the 57 has only one headsign.
 // Split the westbound half without changing any of the old line indices.
 net.signs=net.signs.slice()
 let sign=net.signs.findIndex(([n,s])=>n==='57'&&s==='WATERTOWN')
 if(sign<0)sign=net.signs.push(['57','WATERTOWN'])-1
 function visit(line,out){
  const k=line.ref==='57'?0:1,stop=platforms[k]
  const [x,z]=bays[k===0?4:2]
  const d=line.path.project(x,z).d
  const v={stop,line,index:out?0:line.visits.length,d}
  stop.lines.push(v)
  if(out)line.visits.unshift(v)
  else line.visits.push(v)
 }
 for(const line of departures){
  const points=line.path.points
  const join=points.findIndex(v=>v.x< -1674)
  const path=course([...bays,...exit,...points.slice(join)])
  const shift=path.length-line.path.length
  for(const v of line.visits){v.d+=shift;v.index++}
  if(line.ref==='57'){line.sign=sign;line.destination='Watertown Yard'}
  line.path=path
  visit(line,true)
 }
 for(const line of arrivals){
  line.path=course([...line.path.points,...entry,...bays,...exit,[-1678,540.434],[-1691.32,540.71]])
  visit(line,false)
 }
 net.kenmore=platforms
}
