// Street hardware and portable objects. Dimensions in metres, mass in
// tonnes. Local X runs across the face, +Z points toward the carriageway.
// threshold is the normal speed that lets a bolted fixture break free.
const rows=[
 // Name       width depth height mass threshold drag    broad effect
 ['meter',       .282,.232,1.49,.033, 1.72,.32, 'change'],
 ['double',      .623,.235,1.49,.048, 2.12,.34, 'change'],
 ['sign',        .355,.108,2.87,.021, 1.48,.47, 'post'],
 ['hydrant',     .526,.475,.994,.142, 4.77,.77, 'water'],
 ['mail',        .617,.558,1.32,.073, 2.47,.46, 'mail'],
 ['alarm',       .386,.338,1.69,.099, 4.63,.52, 'metal'],
 ['bench',      1.858,.644,.912,.084, 2.11,.74, 'timber'],
 ['barrel',      .611,.618,.991,.046, .51,.53, 'cups'],
 ['recycle',     .632,.652,1.09,.047, .61,.48, 'cans'],
 ['compactor',   .661,.718,1.29,.134, 2.58,.69, 'cups'],
 ['solar',       .661,.718,1.29,.122, 2.61,.67, 'cans'],
 ['rack',        .738,.092,.883,.016, 1.67,.44, 'post'],
 ['ring',        .481,.093,.912,.018, 1.72,.47, 'post'],
 ['cycle',      1.792,.591,1.11,.036, 2.18,.71, 'bike'],
 ['tap',         .713,.462,1.06,.087, 2.92,.62, 'water'],
 ['case',        .641,.568,1.08,.129, 3.56,.78, 'metal'],
 ['pump',        .509,.402,1.35,.038, 2.16,.58, 'bike'],
 ['cart',        .633,.709,1.145,.023, .34,.48, 'cans'],
 ['box',         .584,.555,1.13,.049, 1.37,.64, 'papers'],
]
export const fittings=rows.map(([name,w,d,height,mass,threshold,drag,effect],kind)=>
 ({name,kind,height,mass,threshold,drag,effect,halfWidth:w*.5,halfLength:d*.5,rad:Math.hypot(w,d)*.5}))
export const catalogue=Object.fromEntries(fittings.map(k=>[k.name,k]))

// Keep a compact ordered list for the culling grid. Never publish any
// source IDs or the text of service records.
export function readInventory(buffer){
 const v=new DataView(buffer)
 if(v.byteLength%12!==4||v.getUint32(0,true)!==1)throw Error('Street inventory version mismatch')
 const items=[]
 for(let i=4;i<v.byteLength;i+=12){
  const kind=v.getUint8(i+10),def=fittings[kind]
  items.push({x:v.getInt32(i,true)*.01,z:v.getInt32(i+4,true)*.01,
   yaw:v.getInt16(i+8,true)*.0001,paint:v.getUint8(i+11),def,kind,
   halfWidth:def.halfWidth,halfLength:def.halfLength,gone:false})
 }
 return items
}
