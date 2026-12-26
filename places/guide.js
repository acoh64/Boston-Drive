import {entrance,stationList} from '../walkSpace.js'

export const pubEntry={
 id:'pub',name:'Beacon Hill Pub',district:'Beacon Hill',street:'Charles Street',
 address:'147–149 Charles St',entrance,menu:stationList,color:'#ff8564',
 tag:'Darts, arcade & karaoke · 2020'
}
const areas=[
 ['Cambridge','Central Square','tasty central spice manray phoenix'],
 ['Cambridge','Harvard Square','berry jfk kong sinclair'],
 ['Cambridge','MIT','infinite tennis'],
 ['Cambridge','Kendall Square','brothers'],
 ['Boston','Back Bay','dunkin pru backbay library'],
 ['Boston','Beacon Hill','pub'],
 ['Boston','Downtown','brattle quincy'],
 ['Boston','Fenway','fenway van sojuba'],
 ['Boston','Waterfront','aquarium'],
 ['Boston','North End','regina'],
 ['Boston','North Station','north harp'],
 ['Boston','Dorchester','dot'],
 ['Boston','East Boston','santarpios'],
 ['Somerville','Davis Square','burren']
]
// Search activity names as well as signs and addresses. The secondary
// counters and gates belong to their main venue's entry in the book.
const also={
 brothers:'brother market brothers marketplace groceries supermarket grocery store flowers cafe bakery self checkout one broadway kendall mit main street',
 phoenix:'phoenix landing irish pub liverpool reds soccer football match penalties goalkeeper DJ club night breakfast kitchen Guinness',
 sojuba:'soju ba Korean wings kpop fenway neon couch pour drinks soda sports bar tteokbokki corn cheese',
 manray:'man ray darkwave dance dominion goth dancing mirror memory rhythm club crypt heroes night life DJ music',
 library:'bpl mckim copley square bates hall grand staircase lions books scavenger hunt reading lost volumes',
 brattle:'brattle bookstore brattlebookshop 9 West Street downtown crossing antiquarian paperbacks rare books outdoor book carts book lot bargain bins yellow pencil prints maps',
 aquarium:'neaq giant ocean tank myrtle green sea turtle photo reef penguins shark ray seals blue line',
 pub:'old bhp karaoke foosball arcade basketball',
 tasty:'hamburger fries milkshake shakes billiards jukebox',
 jfk:'hamburger fries milkshake shakes billiards kennedy garage',
 backbay:'trains commuter rail orange line',
 spice:'five spice five spices house sichuan szechuan chinese restaurant drypot dry pot malaxiangguo spicy chiles chilli hotpot',
 berry:'yogurt yoghurt frozen froyo berry line fruit toppings',
 kong:'chinese restaurant bar scorpion bowl lounge',
 regina:'reginas pizza pepperoni north end',
 santarpios:'santarpios eastie grill charcoal east boston',
 burren:'guitar folk irish bar traditional bodhran fiddle music',
 north:'td garden train trains mbta north station nhl bruins celtics',
 harp:'hockey dj bar music bruins celtics',
 sinclair:'guitar concert music rooftop live sound club mixer',
 quincy:'faneuil hall clam chowder chowda seafood lobster roll bakery rotunda',
 tennis:'singles match tiebreak rally practice sports duPont J.B. Carr Briggs Field doubles outdoor courts racket racquet tennis club amherst alley institute technology',
 infinite:'massachusetts institute of technology sun sunset space planets great dome photo',
 fenway:'sox baseball stadium mlb red sox batting green monster tasty burger',
 van:'burgers takeout ross way',
 central:'dunks donuts coffee prospect',
 dunkin:'dunks donuts dunkin donuts coffee',
 pru:'dunks donuts dunkin donuts coffee prudential center',
 dot:'dunks donuts dunkin donuts coffee dorchester'
}
const cue={
 phoenix:'Play keeper, explore trophies & dance',
 sojuba:'Korean wings, tower pour & neon booth',
 manray:'DJ booth, dance memory game & lounge',
 tasty:'Pool, shakes & the jukebox',jfk:'Burgers & basement pool',backbay:'Counter at Back Bay Station',
 van:'Burgers, sports & takeout',fenway:'Home run derby & the stands',
 infinite:'Explore MIT & photograph MIThenge',quincy:'Chowder, lunch rush & the dome',
 north:'Concourse, escalators & trains',berry:'Build a froyo or work the line',
 harp:'Hockey shootout, trivia & DJ booth',burren:'Irish session, pub quiz & drums',
 sinclair:'Live music, mixing desk & roof deck',regina:'Pizza oven, slices & jukebox',
 santarpios:'Eastie pizza, grill & pay phone',kong:'Dinner, scorpion bowl & karaoke'
}
function key(value){
 return value.toLowerCase().normalize('NFKD').replace(/[’']/g,'')
  .replace(/\bmas+s?\s*(ave|av|avenue)\b/g,'massachusetts avenue')
  .replace(/[^a-z0-9]/g,'')
}
const known=new Map(areas.flatMap(([city,area,keys],order)=>keys.split(' ').map(id=>[id,{city,area,order}])))
export function guidebook(venues){
 return [...venues.filter(q=>!q.groupId),pubEntry].map(q=>{
  const {city='Boston',area=q.district,order=areas.length}=known.get(q.id)||{}
  const group=venues.filter(other=>other.groupId===q.id)
  const fields=[q.name,q.district,city,area,q.title,q.address,q.street,q.tag,q.id,also[q.id],cue[q.id],
   ...group.map(p=>p.name+' '+p.address),...[q,...group].flatMap(p=>p.menu.map(m=>m.name))]
  return {q,city,area,order,caption:cue[q.id]||q.tag,text:key(fields.filter(Boolean).join(' '))}
 })
}
export function selectStops(book,{city='All',start,search='',nearest=false,unvisited=false,seen={}}){
 const terms=search.replace(/\bmass\s*ave(nue)?\b/ig,'Massachusetts Avenue').split(/\s+/).map(key).filter(Boolean)
 const items=[]
 for(const row of book){
  if(city!=='All'&&row.city!==city||unvisited&&seen[row.q.id]||terms.some(word=>!row.text.includes(word)))continue
  const {x,z}=row.q.entrance
  const distance=start?Math.hypot(start.x-x,start.z-z):0
  items.push({...row,distance})
 }
 return items.sort((l,r)=>(nearest?l.distance-r.distance:l.order-r.order)||l.q.name.localeCompare(r.q.name))
}
export function distanceAway(m){
 if(m<16)return 'Here'
 return m<157?Math.round(m*3.28084/10)*10+' ft':(m/1609.344).toFixed(1)+' mi'
}
