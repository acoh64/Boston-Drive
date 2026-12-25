import {indexOfCart} from './shelf.js'

// Where the stories take place on the map at the flat-file table.
const points={lamp:[1676,-1380],ice:[727,-130],park:[-1917,947],
 snow:[484,-570],bridge:[-323,-848],whale:[2320,-493]}
export const route=[
 ['five','lamp','North End','Yellow $5 cart','Two lights in a church window.'],
 ['three','ice','Boston Common','Orange $3 cart','A figure eight on the Frog Pond.'],
 ['one','park','Fenway','White $1 cart','A pencil and a scorecard at the ballpark.'],
 ['browse','snow','Beacon Hill','New arrivals','A red mitten on a snowy hill.'],
 ['maps','bridge','Cambridge','Maps & prints','A train running over the Charles.'],
 ['rare','whale','Boston Harbor','Rare books','An unexpected companion at sea.']
].map(([at,id,stop,label,clue],i)=>({at,id,stop,label,clue,i,point:points[id]}))
export function collection(storage){
 const key='bd.brattle.tickets.1'
 const marks=new Set()
 try{
  const saved=JSON.parse(storage?.getItem(key)||'[]')
  for(const {id} of route)if(Array.isArray(saved)&&saved.includes(id))marks.add(id)
 }catch{}
 const found=q=>marks.has(q.id)
 function reveal(station,book){
  const stub=route.find(q=>q.at===indexOfCart(station)&&q.id===book.key)
  if(!stub)return
  if(found(stub))return {stub,already:true}
  marks.add(stub.id)
  try{storage?.setItem(key,JSON.stringify([...marks]))}catch{}
  return {stub,already:false}
 }
 function next(station){
  const i=Math.max(0,route.findIndex(q=>q.at===indexOfCart(station)))
  for(let k=0;k<route.length;k++){
   const stub=route[(k+i)%route.length]
   if(!found(stub))return stub
  }
 }
 return {found,reveal,next,get count(){return marks.size},get done(){return marks.size===route.length}}
}
// Keep progress in memory as well if the browser disables local storage.
let album
export function albumForVisit(){
 if(!album){
  let store
  try{store=globalThis.localStorage}catch{}
  album=collection(store)
 }
 return album
}
