import * as T from 'three'
import {dice} from '../../architectural.js'
import {disposeObject} from '../../raceMarks.js'
import {sculpture} from '../../forms.js'
import {china,flowered} from './tables.js'
import {foot,mist,morsels,utensil} from './cookware.js'
import {wok} from './wok.js'
import {tableTop as H} from './plan.js'
import {ingredients} from './menu.js'

const {PI,sin,cos,min,max,sqrt}=Math
const TAU=PI*2
const gold=0xc98630,ivory=0xfffcea,blue=0x255786
export const bowlAt=[1.724,H+.003,-6.486]
function bowl(){
 return utensil('Porcelain serving bowl · scalloped gold lip',f=>{
  f.lathe(0,0,[[0,0],[.073,0],[.074,.009],[.114,.018],[.147,.034],[.164,.051],[.179,.078],
   [.185,.079,gold],[.185,.082,gold],[.18,.082],[.174,.08],[.153,.046],[.142,.039],
   [.113,.026],[.076,.021],[0,.021]],ivory,76)
  for(let k=0;k<2;k++)f.lathe(0,0,[[.163+.003*k,.049+.005*k],[.164+.003*k,.051+.005*k]],k?gold:0x49789b,60)
 },.194)
}
function oil(heat){
 return morsels('Sesame, peppercorns and red oil',(B,f)=>{
  const pieces=wok(B,731+heat),r=dice(253)
  f.lathe(0,0,[[.134,.035],[.127,.035],[.125,.034],[.088,.034],[.035,.034],[0,.034]],heat===0?0xce7a1c:0x982609,53)
  for(let i=0;i<81;i++){
   const x=.13*sqrt(r()),a=TAU*r()
   pieces(i%9?'sesame':'peanut',x*cos(a),.034,x*sin(a),a,0,0,.84)
  }
  for(let j=0;j<heat*4+3;j++){
   const a=j*2.87
   pieces('chilli',.108*cos(a),.036,.108*sin(a),a*.743,0,0,.768)
  }
 })
}
// Each portion is a wedge that can be eaten independently. The wedge
// below it compacts first, then the selected piece follows the chopsticks.
function serving(order,index,n,seed,small){
 const keys=order.pot,heat=order.heat,r=dice(seed+index*281)
 const top=keys[index%keys.length],angle=(.5+index)*TAU/n
 const point=(a,h,R)=>[R*cos(a),h,R*sin(a)]
 const at=point(angle,.126,.068)
 const filling=morsels('Dry pot · '+ingredients.get(top)[1],B=>{
  const food=wok(B,seed+index*91)
  // Stagger the rings so a glance between leaves reveals the other
  // fillings. Larger pots are deeper and use the whole serving bowl.
  const drop=(k,x,y,z,s=1)=>food(k,x,y,z,r()*TAU,r()-.46,.818*r()-.406,s)
  let p=0
  const rings=small?[[.104,.048,19],[.124,.073,24],[.092,.081,19],[.059,.078,11],[.029,.087,8]]:[
   [.02,.059,4],[.078,.058,14],[.116,.059,19],[.132,.079,22],
   [.093,.088,17],[.053,.084,10],[.018,.1,4],[.115,.099,17],[.073,.105,11],[.042,.115,7]
  ]
  for(const [R,Y,count]of rings){
   const start=Math.floor(count*index/n),end=Math.floor(count*(index+1)/n)
   for(let j=start;j<end;j++){
    const a=(index+(j-start+.221+r()*.531)/(end-start))*TAU/n
    const radius=R+(r()-.5)*.021,h=Y+r()*.008
    const key=keys[(5*p+index*7+Math.floor(r()*keys.length))%keys.length]
    drop(key,...point(a,h,radius),.852+r()*.281)
    p++
   }
  }
  const count=Math.ceil((small?19:46)/n)
  for(let i=0;i<count;i++){
   const a=(index+r())*TAU/n,R=.128*sqrt(r()),h=(small?.092:.133)-.243*R
   if(i<=(1+heat*2)*(small?.43:1))drop('chilli',...point(a,h,R),.91+r()*.683)
   drop('peanut',...point(a+.064,h,.124*r()))
   drop('scallion',...point(a-.087,h-.003,R),.859)
   if(!small)for(let k=0;k<4;k++){
    const t=.142*sqrt(r())
    drop('sesame',...point(a-.16+r()*.32,.136-.23*t,t))
   }
  }
  if(index%2===0)drop('cilantro',...point(angle,small?.095:.139,.043),1.18)
 })
 if(small)return {filling}
 const bite=morsels(top+' with sesame',B=>{
  const food=wok(B,seed+91*index)
  food(top,0,0,0,angle-.29,.316,0,1.141)
  if(heat>0)food('chilli',.006,.008,-.004,1.44,.344,.432,.738)
  for(let j=0;j<5;j++)food('sesame',.009*cos(j),.008,.009*sin(j),j)
 })
 bite.position.fromArray(at)
 return {filling,top,bite,at}
}
function placeDish(key){
 const s=new T.Group(),r=dice(649)
 s.name=ingredients.get(key)[1]
 const color=key==='tea'?0xd39561:0xc98728
 if(key==='rice'||key==='noodles'){
  const rice=key==='rice'
  const b=utensil('Rice bowl with blue flowers',f=>flowered(f,0,0,0,.071))
  s.add(b,foot(.094))
  return {group:s,food:morsels(s.name,B=>{
   const pieces=wok(B,383)
   const {oval}=sculpture(B,B.frame(0,0))
   oval(0,.039,0,.058,.023,.058,rice?0xe2cc9b:0xbe7222,23,9)
   for(let j=0;j<(rice?415:36);j++){
    const R=sqrt(r())*(rice?.059:.043),a=r()*TAU
    pieces(key,R*sin(a),.047+.021*cos(PI*.5*R/.061)+r()*.005,R*cos(a),TAU*r(),r()*.5,r()-.5,.845)
   }
  })}
 }
 const tea=key==='tea'
 const cup=utensil(key,f=>{
  f.lathe(0,0,[[.033,.004],[.041,.127],[.042,.131],[.038,.134],[.036,.123],[.032,.016],[0,.014]],tea?0xb47649:0xba9340,22)
  f.lathe(0,0,[[.043,.118],[.044,.123],[.044,.134],[.042,.138],[.039,.138]],ivory,24)
  f.beam([-.007,.006,0],[.038,.224,0],.0045,tea?0xea775f:0x43312e,7)
  f.block(0,.046,.04,.053,.047,.003,ivory)
  f.block(0,.053,.043,.043,.032,.002,0xae3123)
 },.256)
 const top=utensil('Iced drink',f=>{
  f.lathe(0,0,[[.038,.126],[0,.126]],color,19)
  for(let j=0;j<6;j++)f.block(.02*sin(j*2),.122,.021*cos(j*2),.014,.008,.012,0xffffdd)
 })
 s.add(cup,foot(.065))
 return {group:s,food:top}
}
export function servingBowl(order,small=false){
 if(!order.valid||order.heat<0)throw Error('Choose the fillings and heat first')
 const plate=new T.Group(),portions=[]
 plate.name='Custom mala dry pot';plate.add(bowl(),oil(order.heat))
 const steam=mist()
 plate.add(steam)
 const n=small?3:order.bites
 const seed=571+order.volume*302+order.heat*913
 for(let j=0;j<n;j++){
  const p=serving(order,j,n,seed,small)
  plate.add(p.filling)
  if(p.bite)plate.add(p.bite)
  portions.push(p)
 }
 const size=small?.763:.909+order.volume*.036
 plate.scale.setScalar(size)
 return {plate,steam,portions,size}
}
export function meal(group,order){
 const {plate,steam,portions,size}=servingBowl(order)
 const root=new T.Group()
 root.name='Table four · dinner'
 const shadow=foot(.224*size)
 shadow.position.fromArray(bowlAt)
 root.add(shadow,plate)
 group.add(root)
 const side=new Map()
 for(const key of order.extras){
  const item=placeDish(key)
  item.group.add(item.food)
  item.group.position.set(2.037,H+.002,key==='rice'||key==='noodles'?-6.252:-6.707)
  root.add(item.group)
  side.set(key,item)
 }
 const sticks=utensil('Bamboo chopsticks',f=>{
  for(let j=0;j<2;j++){
   const X=(j-.5)*.008
   f.lathe(X,0,[[.0022,.006],[.0023,.026],[.0038,.226],[0,.227]],0xcda26a,10)
   for(const y of [.167,.179,.183,.209])f.lathe(X,0,[[.00381,y],[.00386,y+.0039]],0x9d341b,10)
  }
 })
 root.add(sticks)
 const axis=new T.Vector3(0,1,0),delta=new T.Vector3()
 const ready=()=>sticks.visible=false
 ready()
 plate.position.fromArray(bowlAt)
 let picked=null,nibbled=0
 const sequence=portions.slice().sort((a,b)=>b.at[2]-a.at[2])
 function deliver(x,y,d){
  plate.position.set(x,y,-d)
  const lower=min(1,max(0,1-(y-H)*5.1))
  shadow.position.x=x;shadow.position.z=-d
  shadow.material.uniforms.opacity.value=lower*.69
  for(const item of side.values())item.group.visible=lower>.574
 }
 function eat(i=sequence.findIndex(p=>!p.gone)){
  const portion=sequence[i]
  if(!portion||portion.gone||picked)return false
  picked=portion
  return ingredients.get(picked.top)[1]
 }
 function chew(u){
  if(!picked)return
  const {filling,at,bite}=picked
  const pos=bite.position,s=min(1,max(0,(u-.247)/.65)),up=s*s*(3-2*s),mark=sin(PI*up)
  // The bowl stays put as a forkful arcs up to the actual camera.
  const point=i=>bowlAt[i]+at[i]*size
  const x=point(0)+(1.581-point(0))*up+.036*mark
  const y=point(1)+(1.293-point(1))*up+.062*mark
  const z=point(2)+(-5.769-point(2))*up+.031*mark
  pos.set((x-bowlAt[0])/size,(y-bowlAt[1])/size,(z-bowlAt[2])/size)
  bite.rotation.y=up*1.032
  filling.scale.y=1-.61*min(1,up*2.13)
  filling.visible=up<.583
  bite.visible=up<.943
  const reach=min(1,u/.247)
  sticks.visible=u<.923
  sticks.position.set(x+.135*(1-reach),y+.104*(1-reach),z+.282*(1-reach))
  sticks.quaternion.setFromUnitVectors(axis,delta.set(.52,.207+.13*up,.73-.21*up).normalize())
  if(u>=1){picked.gone=true;picked=null;nibbled++;ready()}
 }
 function biteSide(key){
  const q=side.get(key)
  if(!q?.food.visible)return false
  q.food.visible=false
  return true
 }
 function step(t){
  steam.setSteam(t,1.164-.937*nibbled/sequence.length)
 }
 return {root,plate,deliver,step,eat,chew,biteSide,get picked(){return picked},sequence,
  get left(){return sequence.length-nibbled},dispose:()=>disposeObject(root)}
}
