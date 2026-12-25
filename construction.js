// Geometry production is order dependent. Survey tools and unit tests can
// finish a build synchronously, while startup can give the browser a paint
// opportunity between stations, stretches of track or tree species.
export function buildNow(work){
 let part
 do part=work.next();while(!part.done)
 return part.value
}
export async function assemble(work,update,low,high){
 for(;;){
  const part=work.next()
  if(part.done)return part.value
  await update(low+(high-low)*part.value)
 }
}
