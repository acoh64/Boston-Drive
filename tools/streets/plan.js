// An offline fit. Simulation receives supports, their faces and crossing lines
// in road coordinates. Never reproject or fit GIS data in the frame loop.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {world} from '../river/map.js'
import {pavement} from '../traffic/pavement.js'
import {installSections} from '../../traffic/sections.js'
import {curbPlan} from '../../traffic/stops.js'
import {busNetwork} from '../../traffic/transit.js'
import {nearby} from '../../nearby.js'
import {setPaving} from '../../streets/asphalt.js'
import {surveyCorners} from './corners.js'

const src=new URL('../../dist/',import.meta.url)
const read=k=>readFileSync(new URL(k,src))
const {g}=await world({streets:false}),inventory=JSON.parse(readFileSync(process.argv[2]))
const details=JSON.parse(gunzipSync(read('details.bin')))
const network=JSON.parse(read('bus.json'))
const buf=read('sections.bin')
if(process.argv[4])setPaving(g,new Map(JSON.parse(readFileSync(process.argv[4])).fits))
installSections(g,buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length))
g.transit=busNetwork(g,network)
curbPlan(g)

const {surface}=pavement()
function clean(x,z,r=.34){
 if(g.solids.contains(x,z)||g.water.contains(x,z)||g.clearFixture(x,z))return false
 for(const d of [-r,r])if(g.solids.contains(x+d,z)||g.solids.contains(x,z+d))return false
 return true
}
function ground(x,z,cam,r=.35){
 if(cam){
  const ground=surface(x,z)
  if(ground===1||ground===5||g.onRoad(x,z,ground?-1.85:r*.73))return 0
  for(const v of [-r,r])if(surface(x+v,z)===1||surface(x,z+v)===1)return 0
  return ground===2||ground===3?2:1
 }
 return g.onRoad(x,z,r)?0:1
}
const pair=([x,z])=>({x,z}),grid=(pts,size=23)=>nearby(pts.map(pair),size)
const site={g,details,inventory,clean,ground,surface,pair,grid}
const map=surveyCorners(site)
const data=gzipSync(JSON.stringify(map),{level:9})
writeFileSync(process.argv[3]||new URL('corners.bin',src),data)
console.log(data.length+' bytes')
