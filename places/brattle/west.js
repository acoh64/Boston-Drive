import {cutFront,foundation,host} from '../entry.js'
import {plan} from './plan.js'
import {obstacles} from './lot/layout.js'

const {abs,min,max}=Math
const contacts=[[-9.86,5.45,-.151,.46],[5.21,5.61,0,5.91],[5.31,5.82,5.91,12.98],[5.45,6.13,12.98,19.76],
 [12.54,12.94,0,6],[12.77,13.17,6,12],[12.99,13.47,12,19.5],...obstacles]
const corner=(x,z)=>abs(plan.x-x)<31&&abs(plan.z-z)<27
function sequester(row){
 // These shop and party walls share their mesh with most of the block.
 // Keep the surrounding businesses and the entire distant skyline intact.
 const prior=row.trimmed
 row.trimmed=(x,z)=>{
  const {a,d}=plan.local(x,z)
  return d>-.4&&d<20.39&&a>-9.74&&a<5.31||prior?.(x,z)
 }
 return cutFront(row,plan,-9.7,5.35,16.39,19.423,.46,0,-3.5)
}

export function westStreet(data,stores,blocks,g){
 if(!g?.desktop||g.brattle)return
 const shop=stores.rows.find(r=>r[0]===plan.name&&r[1]==='books')
 if(!shop)return
 const b=data.buildings[shop[3]]
 if(!b||!corner((shop[4]+shop[6])/2,(shop[5]+shop[7])/2))return
 const row=host(blocks,shop[3])
 if(!row&&shop[3]!==11240)return
 const cut=row?sequester(row):null
 if(!row)b.handBuilt=true
 // Use the shop already present in the map catalog. No second map result
 // or duplicate signs. The row continues supplying search and night spill.
 shop[2]='9';shop[9]=plan.street;shop[10]='custom'
 const L=plan.world(-5.35,0),R=plan.world(5.39,0)
 shop.splice(4,4,L.x,L.z,R.x,R.z)
 // Reuse the map layers already owned by the city. The print itself is
 // drawn only when someone first comes near the shop on foot.
 g.brattle={cut,chart:{roads:data.roads,water:data.water,parks:data.parks}}
 foundation(g,plan,-5.27,5.27,.55,19.21)
 foundation(g,plan,5.99,12.86,10.12,19.31)
 const prior=g.clearFixture
 g.clearFixture=(x,z)=>{
  if(corner(x,z)){
   const {a,d}=plan.local(x,z)
   if(a> -5.6&&a<12.63&&d>=-3.23&&d<18.57)return true
  }
  return prior?.(x,z)
 }
 const previous=g.portalWall
 g.portalWall=(x,z,r)=>{
  if(corner(x,z)){
   const {a,d}=plan.local(x,z)
   if(a>=-10-r&&a<=13.48+r&&d>=-.16-r&&d<20+r){
    for(const [l,b,t,y] of contacts){
     const dx=a-max(l,min(a,b)),dz=d-max(t,min(d,y))
     if(dx*dx+dz*dz<r*r)return true
    }
   }
  }
  return !!previous?.(x,z,r)
 }
 const post=plan.world(5.15,-2.81)
 g.addPost(post.x,post.z,.198)
}
