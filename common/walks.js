// Eyelines on clear pavement. Each spot has a nearby parking street so
// walking back to the Highlander doesn't put the car on a pedestrian path.
export const viewpoints=[
 ['pond','Frog Pond',771,-258,3.038,.042,48,'Beacon Street'],
 ['carousel','Carousel',669,-225,-2.297,.077,52,'Beacon Street'],
 ['bandstand','Parkman Bandstand',771,-16,-.427,.13,47,'Tremont Street'],
 ['monument','Soldiers & Sailors',712,-188,2.944,.394,58,'Beacon Street'],
 ['embrace','The Embrace',881,-97,.709,.167,54,'Tremont Street'],
 ['brewer','Brewer Fountain',987,-238,.852,.1272,51,'Tremont Street'],
 ['playground','Tadpole Playground',828.65,-227.11,-1.5755,.0616,46,'Beacon Street'],
 ['visitor','Visitor Center',931,-151,.9828,.08115,47,'Tremont Street'],
 ['flour','Flour Bakery',722,-40,1.947,.034,34,'Boylston Street'],
 ['state-house','State House',937,-366,.0618,.2567,44,'Beacon Street']
].map(([id,name,x,z,yaw,pitch,fov,street])=>({id,name,x,z,yaw,pitch,fov,street,walkKey:'common='+id}))

export function walkLink(link){
 if(link==='#common'||link==='#boston-common')return viewpoints[0]
 return viewpoints.find(p=>link==='#'+p.walkKey)
}
