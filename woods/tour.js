// Entry points are in pedestrian space. The Highlander remains at the
// corresponding street so a visitor can always get back behind the wheel.
export const walks=[
 ['spruce','Boston Common','Tree for Boston','See the white spruce from Nova Scotia as snow falls on Tremont.','#8ce0cb',957.96,-154.87,1.654,.278,65,'Tremont Street',true],
 ['market','Faneuil Hall','Market glow','Circle the tree, listen to the trio and head inside Quincy Market.','#ff9a8c',1564.14,-657.33,-.347,.284,64,'Merchants Row',false],
 ['mall','Back Bay','The Mall','Follow the warm white lights down Commonwealth Avenue.','#ffdd9b',-616,362.76,-1.223,.137,61,'Commonwealth Avenue',true],
 ['gaslight','Beacon Hill','Charles stroll','Wander up the brick sidewalks toward the pub and the Red Line.','#ff9589',343.9,-553,.065,.085,62,'Charles Street',true],
 ['lagoon','Public Garden','The footbridge','Take the path across the lagoon under the suspension cables.','#a4e6fc',381.09,-.32,-1.222,.106,62,'Arlington Street',false],
 ['harvard','Cambridge','Harvard Square','Walk past the Coop in the glow of the square’s white lights.','#cabcff',-3637,-2164.5,.743,.143,60,'Brattle Street',true],
 ['central','Cambridge','Central Square','Take in the lights on Mass Ave and grab a coffee by the T.','#84dfcd',-2385.4,-1300,-2.476,.051,63,'Massachusetts Avenue',false],
 ['davis','Somerville','Davis Square','Come in from the snow for a live session at The Burren.','#f3c27e',-3917.8,-4758,2.039,.099,63,'Holland Street',true]
]
export const winterVisits=Object.fromEntries(walks.map(([id,area,title,subtitle,color,x,z,yaw,pitch,fov,road,snow])=>
 [id,{id,area,title,x,z,yaw,pitch,fov,road,winter:true,condition:snow?'snow':'clear'}]))
export function parkFor(g,q){
 const h=g.nearest(q.x,q.z,s=>s.road.n===q.road&&!s.bridge&&!s.tube,true)
 if(h?.d<=209)return h
 return g.nearest(q.x,q.z,s=>s.road.n&&!s.bridge&&!s.tube&&s.road.t!=='service',true)
}
