import {aperture,roofOpenings} from '../storrowTunnel.js'

// A real opening in a municipal survey mesh. Keep the original shell
// for parking collisions and long shots. The streamable mesh is clipped
// once and the result is cached by shops/recess.
export function host(blocks,id){
 for(const block of blocks)for(const r of block.rows)if(r.id===id)return r
}
export function cutFront(r,plan,l,rgt,h,depth,front=1.5,off=0,base=0){
 if(!r)return
 const {x,z}=plan.world((l+rgt)/2,off)
 const u=Math.cos(plan.yaw),v=-Math.sin(plan.yaw)
 const item={x,z,u,v,datum:plan.y+base-.41,depth,width:rgt-l,cut:h-base+.477,opt:{joint:0,clearance:front}}
 ;(r.outlets??=[]).push(item)
 return item
}
export function addStore(stores,data,id,plan,l,r,kind='fast_food',off=0){
 const start=plan.world(l,off),end=plan.world(r,off)
 const lot=data.buildings[id]
 if(!lot)return
 stores.keys[id]=[...lot.p[0],lot.p.length]
 const row=[plan.name,kind,plan.address.split(' ')[0],id,start.x,start.z,end.x,end.z,0,plan.street,'custom']
 const prior=stores.rows.findIndex(q=>q[0]===plan.name&&q[3]===id)
 if(prior<0)stores.rows.push(row)
 else stores.rows[prior]=row
 return row
}

// Keep the draped lawn, walkway or paving from climbing through the slab
// of a long level building. The first entrance strip stays connected.
export function foundation(g,plan,l,r,t,b){
 const footprint=aperture([plan.world(l,t),plan.world(l,b),plan.world(r,b),plan.world(r,t)])
 const cuts=g.foundations??=[]
 cuts.push({...footprint,cut:roofOpenings([footprint])})
}
