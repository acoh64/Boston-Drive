// Additional surface streets and footprints from the same OpenFreeMap
// z14 OSM extract as city.json. Georeferenced in local east/south metres.
// Street levels only. The Route 1A viaduct is a scenic mesh above the graph.
import east from './dist/eastBoston.json' with {type:'json'}
import {batch} from './architectural.js'

const [west,north,eastEdge,south]=east.bounds
const margin=28
export function inEastBoston(x,z){
 // Include the western piers between the mapped streets and the water.
 return x>=2350&&x<=eastEdge+margin&&z>=north-margin&&z<=south+margin
}

// Replace only the short arc of the coverage mask in the harbor. The
// shoreline and collision water already cover this part of East Boston.
function extend(mask,pad){
 const a=mask.findIndex(([x,z])=>x>2300&&x<2600&&z<south+pad)
 const b=mask.findIndex(([x,z],i)=>i>a&&z<north-pad)
 if(a<1||b<0)throw Error('Missing East Boston harbor edge')
 const side=eastEdge+pad
 mask.splice(a,b-a,[west-pad,south+pad],[side,south+pad],[side,north-pad],[west-pad,north-pad])
}
export function addEastBoston(data){
 if(data.roads.includes(east.roads[0]))return
 extend(data.coverage,0)
 extend(data.driveArea,margin)
 data.roads.push(...east.roads)
 // Artwork annotations belong to the current city, not the imported data.
 for(const b of east.buildings)data.buildings.push({...b})
}

// A paired deck following the midpoint of the mapped expressway spans.
// The original z14 centerlines start bending above Porter, turn over
// Bremen and curve back to the northeast. Sample once for joined seams.
const viaduct=[
 [3180,-2179],[3204,-2162],[3245.6,-2132.5],[3299,-2094.4],
 [3329,-2076],[3358,-2066],[3379,-2062],[3408,-2063],
 [3437,-2072],[3455,-2082],[3474,-2098],[3504,-2134]
]
export function addEastViaduct(T,scene,g,material){
 const art=batch(T,material)
 const center=new T.CatmullRomCurve3(viaduct.map(([x,z])=>new T.Vector3(x,0,z)))
 const n=48
 const cross=Array.from({length:n+1},(_,i)=>{
  const {x,z}=center.getPointAt(i/n),dir=center.getTangentAt(i/n)
  const height=7.95-Math.max(0,9-i,i-(n-9))*.33
  return art.frame(x,z,dir.x,dir.z,height)
 })
 for(let i=0;i<n;i++){
  const A=cross[i],B=cross[i+1]
  const face=(a,h,b,H,c,finish=0,tone=1)=>art.poly([
   A.p(0,h,a),B.p(0,h,a),B.p(0,H,b),A.p(0,H,b)
  ],c,finish,null,tone)
  for(const s of [-1,1]){
   const outer=s*10.45
   face(0,0,outer,0,0x55585a,4)
   face(outer,0,outer,-.46,0xb8b5a6,5)
   face(outer,-.46,0,-.46,0x736e66,0,.68)
   face(outer,-.02,outer,.82,0xb7b6ae,6)
   face(outer,.82,outer-s*.36,.82,0xd2cbc0)
   face(outer-s*.36,.82,outer-s*.61,0,0x928d83)
   face(9.4*s,.012,9.56*s,.012,0xf1ebc9)
   face(.5*s,.012,.65*s,.012,0xf3bf44)
   if(i%2)face(5*s,.012,5.14*s,.012,0xf5f2d8)
   for(let j=0;j<4;j++){
    const d=s*(1.25+2.52*j)
    face(d,-.45,d,-1.53,0x4c675d,0,.85)
    face(d-.24,-1.53,d+.24,-1.53,0x354844)
    A.block(0,-1.5,d,.095,1.02,.31,0x5a756f)
   }
   if(!(i%4)){
    const d=s*10.17
    A.beam([0,.77,d],[0,5.73,d],.071,0x818483,7)
    A.beam([0,5.7,d],[0,6.08,s*8.35],.047,0x94978f,6)
    A.block(0,6,s*8.2,.36,.14,.86,0x676660)
    A.block(0,5.96,s*8.2,.29,.055,.72,0xffe4b0,16)
   }
  }
 }
 for(let i=0;i<=n;i+=3){
  const F=cross[i]
  if(i===0||i===n){
   F.block(0,-6,0,2.6,5.97,20.9,0x908b7c,6)
   for(let j=-9;j<=9;j++){
    const [x,,z]=F.p(0,0,j)
    g.addPost(x,z,1.29)
   }
   continue
  }
  // Skip supports in the carriageways. Continuous steel girders bridge
  // the clear span over each intersection at street level.
  const supports=[]
  for(const d of [-6.3,0,6.3]){
   const [x,,z]=F.p(0,0,d)
   if(g.onRoad(x,z,2.3)||g.barrier(x,z))continue
   supports.push(d)
   F.block(0,-9,d,1.58,6.68,1.78,0x989589,6)
   F.block(0,-2.83,d,1.83,.47,2.51,0x939286,5)
   g.addPost(x,z,1.1)
  }
  if(!supports.length)continue
  F.block(0,-2.46,0,1.84,.86,19.4,0xaaa492,5)
  for(let k=-3;k<=3;k++)F.block(0,-1.61,k*2.52,.85,.095,.75,0x425451)
  for(const s of [-1,1])F.block(0,-2.52,s*4.7,.36,.09,1.83,0xffe9be,16)
 }
 scene.add(art.mesh('East Boston · Route 1A over Chelsea and Bremen'))
}
