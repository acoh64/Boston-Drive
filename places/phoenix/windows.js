import * as T from 'three'
import {batch} from '../../architectural.js'
import {sculpture} from '../../forms.js'
import {rosette} from './fans.js'
import {staticGeometry} from '../../staticBuffers.js'
import {plan,bar,room,tables} from './plan.js'

// The two people closest to the glass face the game. Continue their
// actual shirt numbers and scarf stripes into the curb view.
function atWindow(B,x,d,turn,index){
 const f=B.frame(x,-d,Math.cos(turn),-Math.sin(turn),.872)
 const shirt=index===2?0xc42431:0xa91820,hair=index===2?0x3e251d:0xb26e34
 const skin=index===2?0xa76343:0xd19375,cream=0xffefdc,red=0x971723
 const {loft}=sculpture(B,f)
 loft('y',[
  [0,-.617,.012,.167,.121],[0,.129,0,.178,.114],[0,.188,0,.166,.099,shirt],
  [0,.342,0,.186,.116,shirt],[0,.447,0,.199,.094,shirt],
  [0,.51,0,.082,.081,shirt],[0,.526,0,.075,.068,cream]
 ],0x211e2a,8)
 f.lathe(0,0,[[.058,.513],[.06,.608],[.105,.649],[.111,.713],[.119,.726,hair],
  [.099,.797,hair],[.051,.85,hair],[0,.85,hair]],skin,8)
 if(index===3){
  f.lathe(0,.014,[[.124,.736],[.13,.763],[.077,.856],[0,.87]],red,8)
  f.lathe(0,.089,[[.123,.746],[.119,.77],[0,.775]],red,8)
 }
 for(const side of [-1,1]){
  const elbow=[side*.226,.19,-.086]
  f.beam([side*.156,.456,0],elbow,.065,shirt,6)
  f.beam([side*.216,.222,-.076],elbow,.068,cream,6)
  f.beam(elbow,[side*.08,index===2?.311:.17,-.25],.043,skin,6)
  f.beam([side*.061,.642,.022],[side*.081,.698,.054],.029,skin,5)
 }
 rosette(B,f.p,red,index)
}

function corner(B){
 const f=B.frame(-3.628,0,0,-1)
 f.panel(2.45,.711,.027,4.38,2.572,0x661b22)
 for(const [a,tint]of [[1.075,0xb71d23],[3.813,0x20202b]]){
  f.panel(a,1.204,.042,1.122,1.522,0xcda85a)
  f.panel(a,1.246,.055,1.05,1.437,0x272127)
  f.panel(a,1.485,.071,.592,.894,tint)
  f.panel(a,2.161,.078,.934,.281,tint)
  for(const i of [-1,1])f.panel(a+i*.394,2.167,.085,.15,.054,0xffdfb1)
 }
 f.block(2.456,.014,.274,1.433,1.194,.691,0x38221c)
 f.block(2.456,1.083,.346,1.486,.104,.783,0xab6d36)
 f.lathe(2.456,.387,[[.18,1.184],[.168,1.282],[.061,1.331],[.076,1.415],
  [.231,1.598],[.24,1.911],[0,1.911]],0xf0c99b,8)
 for(const side of [-1,1]){
  const x=2.456+side*.33
  f.beam([x,2.112,.387],[2.456+side*.2,1.571,.387],.028,0xf2cc9c)
  f.beam([x,2.111,.387],[2.45+side*.21,1.823,.387],.027,0xf2cc9c)
  f.panel(x,1.392,.413,.052,.688,0xbf1927)
 }
}

// A street-speed view through the glazing. Give the front windows real
// parallax without allocating twelve screens and detailed actors to
// every car that happens to pass on Mass Ave. Hide it on entry.
export function streetRoom(group){
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const B=batch(T,mat),f=B.frame(0,0)
 const [l,r,,depth,H]=room
 f.block(-.1,-.14,-10.481,7.881,.14,21,0x573325)
 f.block(-.1,H,-10.481,7.894,.15,21,0x241a1c)
 f.block(l-.038,0,-10.431,.084,H,20.782,0x51221b)
 f.block(r+.038,0,-11.71,.084,H,17.92,0x5b231c)
 f.block(-.261,0,-depth,6.924,H,.173,0x321c17)
 f.block(bar.x,0,-bar.d,.734,bar.height,bar.length,0x361e19)
 f.block(-1.957,bar.height,-bar.d,.84,.045,bar.length,0x8c5029)
 f.block(-1.946,0,-4.769,1.014,H,.313,0x79241d)
 f.block(-1.211,.915,-.388,4.429,.059,.505,0x6f3a22)
 f.block(-1.211,.071,-.179,4.437,.816,.169,0x341c1b)
 for(const y of [1.195,1.641,2.087]){
  f.block(-3.405,y,-10.86,.619,.045,10.83,0x78402b)
  f.block(-3.29,y+.036,-10.86,.097,.02,10.818,0xffd287)
 }
 const table=0x873c22
 for(const [j,d]of tables.entries()){
  f.block(2.116,.739,-d,.853,.087,1.102,table)
  f.block(2.116,0,-d,.119,.739,.123,0x231d1a)
  for(const x of [-1.659,2.131]){
   f.block(x,2.345,-d,.036,1.139,.031,0x141317)
   f.lathe(x,-d,[[0,2.317],[.194,2.337],[.212,2.388],[.058,2.57,0xa76437],[0,2.58,0x7b3f28]],0xffdd9a,8)
  }
  const q=B.frame(j%2?-3.143:2.784,-d,0,j%2?-1:1)
  q.panel(0,2.187,0,1.442,.836,0x292123)
  q.panel(0,2.24,.026,1.361,.74,0x468855)
  q.panel(0,2.827,.034,1.346,.119,0xe6dbc7)
 }
 f.panel(0,1.241,-20.45,3.31,1.895,0x418c55)
 f.panel(0,2.94,-20.438,3.31,.21,0xbd3022)
 corner(B)
 atWindow(B,-1.842,.803,.096,2)
 atWindow(B,.147,.749,-.314,3)
 for(const x of [-3.02,-2.561,-.339,.21]){
  f.lathe(x,-.347,[[.041,.981],[.052,1.112],[.051,1.13,0xffe9bd],[0,1.131,0xffe9bd]],0x683216,6)
 }
 for(const [x,d,tint] of [[-.891,6.67,0x912325],[2.807,4.391,0xbd3929]]){
  const y=.927
  f.lathe(x,-d,[[.173,.379],[.161,y],[.216,y+.126,tint],[.198,y+.239,tint],[.067,y+.279,tint],
   [.071,y+.297,0xcf9372],[.112,y+.384,0xbf8263],[.103,y+.502,0xb47152],[.085,y+.562,0x28201c],[0,y+.584,0x2d211d]],0x191722,8)
 }
 const m=B.mesh('The Phoenix Landing · seen through the front windows')
 staticGeometry(m.geometry)
 m.position.set(plan.x,plan.y,plan.z);m.rotation.y=plan.yaw
 m.castShadow=m.receiveShadow=false
 group.add(m)
 return m
}
