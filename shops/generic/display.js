import {restaurant} from './dining.js'
import {showroom} from './merchandise.js'

const family={
 cafe:'coffee',coffee:'coffee',restaurant:'restaurant',bar:'pub',pub:'pub',fast_food:'counter',
 bakery:'pastry',ice_cream:'pastry',confectionery:'pastry',chocolate:'pastry',deli:'counter',
 alcohol:'spirits',wine:'spirits',beverages:'spirits',books:'books',stationery:'books',
 clothes:'fashion',tailor:'fashion',second_hand:'fashion',dry_cleaning:'fashion',department_store:'fashion',
 hairdresser:'salon',beauty:'salon',massage:'salon',cosmetics:'salon',
 supermarket:'market',greengrocer:'market',marketplace:'market',convenience:'market',
 laundry:'laundry',florist:'plants',garden_centre:'plants',bank:'bank',mobile_phone:'bank',
 computer:'bank',electronics:'bank',optician:'optical',theatre:'stage',cinema:'stage',
 gallery:'gallery',art:'gallery',music:'music',nightclub:'pub',shoes:'shoes',sports:'shoes',
 bicycle:'bicycle',musical_instrument:'instrument',hardware:'tools',doityourself:'tools',
 paint:'tools',tattoo:'studio',fitness:'studio',yoga:'studio',
 furniture:'home',interior_decoration:'home',travel_agency:'home',jewelry:'optical',watches:'optical'
}
export function displayType(store,left=0,right=0,h=store.height*.74){
 const {kind,name,seed}=store
 let type=family[kind]||'shelves'
 if(kind==='music'&&!/records|vinyl|nuggets|looney tunes|in your ear/i.test(name))type=/middle east/i.test(name)?'pub':'studio'
 if(kind==='shop'&&/dental|tattoo/i.test(name))type='studio'
 if(/restaurant|fast_food/.test(kind)&&/pizza|pizzeria/i.test(name))type='pizza'
 if(kind==='laundry'&&/clean/i.test(name))type='fashion'
 if(kind==='restaurant'&&/coffee|café|caffè/i.test(name))type='coffee'
 const food=['coffee','restaurant','pub','counter','pastry','pizza'].includes(type)
 const timber=food||['books','music','gallery','spirits','home'].includes(type)
 const aisle=type==='pub'||type==='restaurant'||type==='coffee'||type==='salon'
 const plain=food||type==='bank'||type==='home'||type==='salon'||type==='studio'
 const code=seed%256+(timber?256:0)+(aisle?512:0)+(plain?1024:0)
 return {store,left,right,h:h+.312,type,food,timber,code}
}
const palette=['#83524a','#d2a968','#576876','#b8aa8c','#5e795d','#bd6d45','#823938','#51747a','#c5b595','#393f50','#ba7046','#e2be78']

// Draw upright in metres. The rear strip and the cutout strip have
// independent alpha. An unobstructed aisle runs through the near row.
export function paintDisplay(c,d){
 const {store:{w,seed,paint},h,left,right}=d
 let state=seed
 const rand=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296
 const pick=(p=palette)=>p[Math.floor(rand()*p.length)]
 function fill(x,y,b,t,color){c.fillStyle=color;c.fillRect(x,y,b,t)}
 function oval(x,y,r,t,color){
  c.beginPath();c.ellipse(x,y,r,t,0,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 function shape(color,...a){
  c.beginPath();c.moveTo(a[0],a[1])
  for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
  c.fillStyle=color;c.fill()
 }
 function rod(x,y,a,b,t,color){
  c.beginPath();c.lineWidth=t;c.strokeStyle=color;c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 }
 function lamp(x,y,r,intensity='#ffc66c7e'){
  const gr=c.createRadialGradient(x,y,.003,x,y,r)
  gr.addColorStop(0,intensity);gr.addColorStop(1,'#ffc46100')
  fill(x-r,y-r,r*2,r*2,gr)
 }
 function fade(x,y,b,t,start,end){
  const gr=c.createLinearGradient(0,y,0,y+t)
  gr.addColorStop(0,start);gr.addColorStop(1,end);fill(x,y,b,t,gr)
 }
 function strip(bottom){
  c.save();c.translate(0,bottom);c.scale(1,-1.409/h)
  c.beginPath();c.rect(0,0,w,h);c.clip()
 }
 function plant(x,y,s){
  const a=pick(['#b9734f','#ceb78f','#525f57'])
  shape(a,x-s*.122,y,x+s*.122,y,x+s*.168,y+s*.285,x-s*.168,y+s*.285)
  fill(x-.183*s,y+s*.258,.366*s,.054*s,'#bea37b')
  for(let i=0;i<6;i++){
   const b=x+(.069*i-.177)*s,t=y+s*(.49+.367*rand())
   rod(x,y+s*.283,b,t,s*.022,'#485c3d')
   oval(b,t,s*(.049+rand()*.047),s*.155,i%2?'#708458':'#406144')
  }
 }
 function picture(x,y,b,t){
  fill(x-.037,y-.053,b+.076,t+.082,'#281c19')
  fill(x,y,b,t,'#e1cc9e')
  const a=pick()
  fill(x+.041,y+.041,b-.082,t-.082,a)
  oval(x+b*.617,y+t*.627,b*.151,t*.132,'#e7bc85')
  shape('#505955',x+.042,y+.043,x+.042,y+t*.238,x+b*.44,y+t*.547,x+b*.811,y+t*.271,x+b-.042,y+t*.381,x+b-.042,y+.041)
 }
 function bottles(x,y,b,count,spirit){
  const slot=b/count
  for(let j=0;j<count;j++){
   const l=x+slot*j+.009,m=l+slot*.44,H=(.242+.11*rand())*(spirit?1.18:1)
   const body=pick(['#414836','#512e21','#78503a','#606854','#a15b31'])
   fill(l,y,slot*.84,H*.689,body)
   shape(body,l,y+H*.682,l+slot*.84,y+H*.682,m+slot*.163,y+H*.812,m-slot*.163,y+H*.812)
   fill(m-slot*.14,y+H*.798,slot*.28,H*.199,body)
   fill(m-slot*.21,y+H*.954,slot*.42,.021,j%4?'#bd8a51':'#8d4b40')
   fill(l+.007,y+H*.183,slot*.748,H*.319,j%3?'#ceb37e':pick())
   fill(l+.016,y+H*.309,slot*.163,H*.365,'#fff4c854')
  }
 }
 const drawing={...d,rand,pick,fill,oval,shape,rod,lamp,fade,plant,picture,bottles,w,h,paint}
 const painter=d.food?restaurant:showroom
 strip(2.451)
 const wall=d.timber?pick(['#804d38','#7e6348','#57615a','#8b6649','#8f7253']):pick(['#a29a87','#bfafa1','#8b968f','#867870'])
 fill(0,0,w,h,wall)
 for(let x=0;x<w;x+=1.146){
  fill(x,0,.054,h,'#271b1438')
  fill(x+.039,0,.023,h,'#f2e1bf3c')
 }
 painter(drawing,false)
 fill(0,0,w,.092,'#271c17')
 fill(0,h-.174,w,.174,'#2e251f')
 fill(0,h-.182,w,.028,'#e4c99b')
 fade(0,h-.475,w,.413,'#20171900','#140f14bc')
 fade(0,0,w,.675,'#140f14a6','#20171900')
 c.restore()
 strip(3.958)
 for(const [l,r]of [[.156,left-.081],[right+.081,w-.156]]){
  if(r-l>.352)painter({...drawing,l,r},true)
 }
 c.restore()
}
