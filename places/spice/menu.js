// The Central Square ordering sheet, priced in game cents. All amounts
// are for the scene. No orders or payments leave the game.
export const vegetables=[
 ['lotus','Lotus root','莲藕'],['bok','Baby bok choy','上海苗'],['enoki','Enoki','金针菇'],
 ['cabbage','Cabbage','大白菜'],['potato','Potato','土豆'],['stick','Bean curd stick','腐竹'],
 ['oyster','Oyster mushroom','王子菇'],['ear','Wood ear','木耳'],['frozen','Frozen tofu','冻豆腐'],
 ['glass','Mung bean noodle','绿豆粉'],['wide','Sweet potato noodle','地瓜粉'],['seaweed','Seaweed','海带丝'],
 ['bamboo','Bamboo shoot','笋片'],['cauli','Cauliflower','花菜'],['celtuce','Celtuce','莴笋']
]
export const proteins=[
 ['beef','Beef','牛肉'],['lamb','Lamb','羊肉'],['shrimp','Shrimp','虾'],
 ['quail','Quail egg','鹌鹑蛋'],['fishcake','Fish tofu','鱼豆腐'],['crab','Crab stick','蟹肉棒'],
 ['pork','Pork intestine','猪大肠'],['spam','Spam','午餐肉'],['sausage','Mini sausage','亲亲肠'],
 ['fishball','Fish ball','鱼丸'],['lobster','Lobster ball','龙虾丸'],['fish','Fish fillet','鱼片'],
 ['scallop','Scallop','带子'],['gizzard','Duck gizzard','鸭胗'],['tripe','Beef tripe','牛百叶'],
 ['aorta','Aorta','黄喉'],['feet','Duck feet','鸭掌'],['blood','Pork blood pudding','猪血']
]
export const sides=[['rice','White rice','白饭',395],['noodles','Instant noodles','方便面',400],
 ['ginger','Ginger ale','姜汁汽水',395],['tea','Milk tea','奶茶',595]]
export const sizes=[2295,3320,4340,5360,6380,7400,8420,9440,10461]
export const heats=[['Small','小辣'],['Medium','中辣'],['Large','大辣']]
export const options=[vegetables,proteins,sides]
export const recipes=[
 ['House mix','lotus bok enoki beef shrimp quail'],
 ['Beef & lamb','wide cauli ear beef lamb tripe'],
 ['Seafood','glass cabbage bamboo shrimp scallop fish']
]
export const money=n=>'$'+(n*.01).toFixed(2)
export const sizeLabel=i=>(1+i*.5)+' lb'
export const ingredients=new Map(options.flat().map(row=>[row[0],row]))
// Hundredths of a pound per standard scoop. A six-item house recipe
// makes a pound. Custom bowls vary, even at the same number of scoops.
// The scale is tared for the empty bowl. Sides stay off the scale.
const scoops=new Map([...vegetables,...proteins].map(([k],i)=>[k,[
 16,14,14,14,19,16,15,11,17,13,15,12,17,17,16,
 22,17,17,17,19,16,17,19,17,20,19,21,18,17,18,14,21,19
][i]]))
export function potCost(net){
 const n=Math.max(0,net-100),i=Math.min(sizes.length-1,Math.floor(n/50))
 const step=i===sizes.length-1?1020:sizes[i+1]-sizes[i]
 return sizes[i]+Math.round((n-i*50)*step/50)
}
export function ticket(){
 const picks=new Map()
 let size=0,heat=-1,tip=0,paid=false
 const get=key=>picks.get(key)||0
 const list=rows=>rows.flatMap(([key])=>Array(get(key)).fill(key))
 const mass=()=>list(vegetables).concat(list(proteins)).reduce((n,k)=>n+scoops.get(k),size*50)
 const amount=()=>potCost(mass())+list(sides).reduce((n,k)=>n+ingredients.get(k)[3],0)
 const clear=items=>{for(const [k]of items)picks.delete(k)}
 function toggle(key){
  if(!ingredients.has(key)||paid)return
  const isSide=sides.some(row=>row[0]===key),n=(get(key)+1)%(isSide?2:3)
  if(isSide)clear(sides.slice(['rice','noodles'].includes(key)?0:2,['rice','noodles'].includes(key)?2:4))
  if(n)picks.set(key,n)
  else picks.delete(key)
 }
 return {
  get,count:i=>list(options[i]).length,
  get pot(){return list(vegetables).concat(list(proteins))},
  get extras(){return list(sides)},
  get valid(){return list(vegetables).length>=3&&list(proteins).length>=3},
  get weight(){return size},get heat(){return heat},
  get net(){return mass()},
  get netLabel(){return (mass()/100).toFixed(2)+' lb'},
  get potPrice(){return potCost(mass())},
  get volume(){return Math.min(8,Math.max(0,Math.round((mass()-100)/50)))},
  get tip(){return tip},get paid(){return paid},
  get cost(){return amount()},get total(){return amount()+tip},
  get bites(){return 6+Math.ceil(this.volume*.75)},
  clear(i){if(!paid)clear(options[i])},toggle,
  scale(n){if(!paid&&Number.isInteger(n)&&n>=0&&n<sizes.length)size=n},
  spice(i){if(!paid&&heats[i])heat=i},
  preset(i=0){
   if(!recipes[i]||paid)return
   clear(vegetables);clear(proteins)
   for(const k of recipes[i][1].split(' '))toggle(k)
  },
  gratuity(n){if(!paid&&Number.isFinite(n))tip=Math.min(99999,Math.max(0,Math.round(n)))},
  pay(extra=0){
   if(paid||!this.valid||!heats[heat]||!Number.isFinite(extra))return false
   this.gratuity(tip+Math.max(0,extra))
   paid=true;return true
  }
 }
}
