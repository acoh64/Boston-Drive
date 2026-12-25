import assert from 'node:assert/strict'
import {Scene} from 'three'
import {world,canvas} from '../river/map.js'
import {storefronts} from '../../storefronts.js'
import {pedestrians} from '../../pedestrians.js'
import {spawn} from '../../sim.js'
import {teams} from '../../crowd/jerseys.js'

// Named road centres measured on the game map. Count a visible spawn once,
// even when it can be seen from several approaches to the same square.
const districts={
 Boston:[
  [-164,424,'Boylston Street'],[342,-735,'Charles Street'],[105,224,'Newbury Street'],
  [-620,387,'Commonwealth Avenue'],[1461,-513,'Devonshire Street'],[1603,170,'Atlantic Avenue'],
  [-119,1401,'Tremont Street'],[1944,1648,'West Broadway'],[2512,293,'Seaport Boulevard'],[2981,2047,'East Broadway']],
 Cambridge:[
  [-2332,-1244,'Massachusetts Avenue'],[-3637,-2178,'Brattle Street'],[-1544,-586,'Massachusetts Avenue'],
  [-871,-931,'Main Street'],[-2096,-2188,'Cambridge Street'],[-1087,-771,'Ames Street'],
  [-3643,-3775,'Massachusetts Avenue'],[-356,-1885,'Cambridge Street'],
  [-2533,-1407,'Massachusetts Avenue'],[-3840,-1748,'Memorial Drive']],
 Somerville:[
  [-3928,-4751,'Holland Street'],[-1682,-2844,'Union Square'],[-469,-4332,'Foley Street'],
  [-2978,-5039,'Boston Avenue'],[-2289,-4765,'Broadway'],[-4197,-5207,'Holland Street'],
  [-3441,-5214,'College Avenue'],[-1620,-3637,'Medford Street'],[-677,-3732,'Broadway'],[-1912,-3632,'Highland Avenue']],
 Fenway:[
  [-1830,758,'Lansdowne Street'],[-2008,771,'David Ortiz Drive'],[-1812,918,'Van Ness Street'],
  [-1956,970,'Van Ness Street'],[-1782,582,'Commonwealth Avenue'],[-2041,888,'Brookline Avenue'],
  [-1928,912,'Jersey Street'],[-1842,631,'Brookline Avenue']],
 Garden:[
  [1123,-1274,'Causeway Street'],[1246,-1354,'Causeway Street'],[1060,-1183,'Portland Street'],
  [1192,-1114,'Friend Street'],[952,-1112,'Merrimac Street'],[1362,-1338,'North Washington Street'],
  [932,-1298,'Red Auerbach Way'],[1206,-1196,'Canal Street']]
}
const names=['Patriots','Bruins','Celtics','Red Sox','Revolution']
const roster=new Map(teams.map(q=>[q.name,q.numbers.map(String)]))
const percent=(n,d)=>(100*n/d).toFixed(1)+'%'

canvas()
const {g,data,stores}=await world({bands:true,rail:true})
storefronts(null,null,g,data.buildings,stores,false)
g.weather={hour:17.12,season:1,wet:0}
for(const mobile of [false,true]){
 g.desktop=!mobile
 const walk=pedestrians(new Scene(),g,mobile)
 const roles=new Set(),prints=new Set(),notes=[]
 const ordinary=[],venues=[]
 function sample(){
  walk.reset();walk.update(0)
  const actors=new Map()
  walk.forEach(p=>{
   if(p.alpha<.5)return
   actors.set(p.seed,[p.role,p.team,p.number,p.print])
   if(p.role)roles.add(p.role)
   if(p.role==='tourist'||p.role==='work')assert(!p.team,'replaced work gear or camera')
   if(p.team){
    assert(names.includes(p.team))
    assert.equal(typeof p.number,'string')
    assert(roster.get(p.team).includes(p.number))
    assert(!p.bag&&!p.scarf,'covered jersey')
   }else if(p.print){
    assert.equal(p.role,p.print<=8?'student':'runner')
    assert(p.print>=1&&p.print<=12)
    prints.add(p.print)
   }
  })
  assert(actors.size>0&&actors.size<=(mobile?36:88))
  return actors
 }
 for(const [name,points] of Object.entries(districts)){
  const group=new Map()
  for(const [x,z,street] of points){
   const h=g.nearest(x,z,s=>s.road.n===street,true)
   assert(h&&h.d<2,'missing street sample on '+street)
   spawn(g.player,h)
   const people=sample()
   assert.deepEqual(sample(),people,'outfits changed after resetting on '+street)
   for(const [id,p] of people)group.set(id,p)
  }
  const fans=[...group.values()].map(p=>p[1]).filter(Boolean)
  const count=t=>fans.filter(f=>t===f).length
  const venue=name==='Fenway'||name==='Garden'
  assert(group.size>(mobile?120:250))
  if(!venue)for(const team of names)assert(count(team)>5,name+' missing '+team)
  if(name==='Fenway')assert(count('Red Sox')>fans.length*.65)
  if(name==='Garden')for(const team of ['Bruins','Celtics'])assert(count(team)>fans.length*.25)
  const rate=fans.length/group.size
  assert(venue?rate>.38&&rate<.63:rate>.18&&rate<.41,name+' jersey share '+rate)
  const pool=venue?venues:ordinary
  pool.push(...group.values())
  notes.push(name+' '+percent(fans.length,group.size))
 }
 const total=a=>a.filter(p=>p[1]).length
 assert(Math.abs(total(ordinary)/ordinary.length-.285)<.055)
 assert(Math.abs(total(venues)/venues.length-.5)<.085)
 if(!mobile){
  for(const role of ['work','tourist','student','runner','dog','shopper','local'])assert(roles.has(role))
  assert(prints.has(1)&&prints.has(2)&&[...prints].some(i=>i>=9),'lost college or run club shirts')
 }
 console.log((mobile?'Mobile':'Desktop')+' jerseys · '+notes.join(', ')+
  ' · city '+total(ordinary)+'/'+ordinary.length+', stadiums '+total(venues)+'/'+venues.length)
}
