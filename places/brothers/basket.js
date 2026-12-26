// Prices are game cents. Membership is bounded to one of each item and
// disappears at the door. Reopening a partly scanned basket resumes it.
export const departments={
 flowers:[['Sunflowers',699],['Pink tulips',849],['Market bouquet',1299]],
 produce:[['Honeycrisp',249],['Bartlett pears',199],['Cara Cara oranges',149]],
 bakery:[['House drip',395],['Butter croissant',495],['Blueberry muffin',695]],
 pantry:[['Local Roast coffee',449],['Earl Grey',649],['Cocoa',399]],
 kitchen:[['Turkey club',795],['Avocado roll',895],['Lobster roll',1095]]
}
export const money=cents=>'$'+(cents/100).toFixed(2)
export function basket(){
 let count=0,receipt=null
 const items=new Set()
 const total=list=>list.reduce((a,p)=>a+p[1],0)
 function toggle(p){
  if(!items.delete(p))items.add(p)
  count=0;receipt=null
 }
 function scan(){
  if(count>=items.size)return
  return [...items][count++]
 }
 function bag(){
  if(!items.size||count!==items.size)return
  receipt={items:[...items],sum:total([...items])}
  items.clear();count=0
  return receipt
 }
 function reset(){count=0;receipt=null;items.clear()}
 return {toggle,bag,scan,reset,has:p=>items.has(p),get size(){return items.size},
  get list(){return [...items]},get count(){return count},get receipt(){return receipt},
  get subtotal(){return total([...items].slice(0,count))},get sum(){return total([...items])}}
}
