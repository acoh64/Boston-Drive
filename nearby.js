// Static street props are distributed across the whole map. Only scan the
// intersecting cells when filling an instance buffer or linking nearby props.
export function nearby(items, size=128){
 const bins=new Map()
 function add(o){
  const key=Math.floor(o.x/size)*10000+Math.floor(o.z/size)
  let bin=bins.get(key)
  if(!bin){bin=[];bins.set(key,bin)}
  bin.push(o)
 }
 for(const o of items)add(o)
 function* within(x,z,r){
  const right=Math.floor((x+r)/size),bottom=Math.floor((z+r)/size)
  for(let i=Math.floor((x-r)/size);i<=right;i++){
   for(let j=Math.floor((z-r)/size);j<=bottom;j++){
    const bin=bins.get(i*10000+j)
    if(bin)for(const o of bin)if((o.x-x)**2+(o.z-z)**2<=r*r)yield o
   }
  }
 }
 return {add,within}
}
