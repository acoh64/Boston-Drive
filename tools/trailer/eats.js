// The actual counter, meal, cue ball and oven belong to their venues.
// Each take starts from a game link. Every action uses the venue controls.
import {central} from '../../places/central.js'
import {regina} from '../../places/pizzerias.js'

const order='?time=18.41&season=fall#enter=tasty/order'
export const eatsTakes={
 prospect:[order,3.8,0,'order'],
 service:[order,3.8,0,'order'],
 basket:[order,3.8,0,'order'],
 billiard:['?time=18.41&season=fall#enter=tasty/pool',3.8,0,'pool'],
 thacher:['?time=18.53&season=fall#1491.45,-1255.98,.208,.208,.072,67,3.15',3.8],
 pie:['?time=18.53&season=fall#enter=regina/order',3.8,0,'order'],
 hanover:['?time=18.53&season=fall#1718.92,-1123.68,.85,.85,.008,45,3',3.8],
 steeple:['?time=18.31&season=fall#1651,-1393,0,0,.1086,40,23',3.8]
}

const room=plan=>([a,h,d])=>{
 const {x,z}=plan.world(a,d)
 return [x,plan.y+h,z]
}
const tasty=room(central),pizza=room(regina)

export function eatsCamera({name,aim,lerp,vertical,rooms}){
 const track=(a,b,c,d,wide,tall,map=point=>point)=>({
  view(i,u){aim(map(lerp(a,b,u)),map(lerp(c,d,u)),vertical?tall:wide)}
 })
 // A solo break at the seven-foot coin table, or a slice of Giambotta.
 const play=(mode,frame)=>i=>{
  if(i===0)rooms.focus.key(mode,false)
  if(i===frame)rooms.focus.key('Space',false)
 }
 switch(name){
  case 'prospect':
   // Approach the 23 Prospect entrance. The pickup counter and pool
   // table stay visible through the front glass.
   return track([-1.689,1.427,-5.54],[-1.395,1.938,-2.17],
    [vertical?-1.72:-3.22,1.882,1.28],[vertical?-1.67:-2.28,2.219,1.28],39,62,tasty)
  case 'service':
   return track([-2.334,1.662,2.681],[-4.427,1.55,2.981],
    [vertical?-6.04:-6.32,1.991,5.53],[vertical?-5.51:-5.783,2.012,5.32],58,73,tasty)
  case 'basket':
   if(vertical)return track([-5.659,1.341,4.509],[-5.455,1.236,4.531],
    [-5.617,1.223,5.055],[-5.612,1.224,5.055],35,69,tasty)
   return track([-5.794,1.344,4.573],[-5.506,1.251,4.604],
    [-5.612,1.173,5.055],[-5.624,1.17,5.055],35,69,tasty)
  case 'billiard':
   return {...track([vertical?-3.37:-2.63,1.755,17.36],[-3.97,1.208,17.719],
    [-4.09,.946,15.844],[-3.972,.897,15.69],45,68,tasty),before:play('Digit3',29)}
  case 'thacher':
   // Follow the scalloped canopy around to the lit blade on North Margin.
   return track([1481.37,5.422,-1256.61],[1488.24,6.116,-1258.13],
    [vertical?1491.88:1490.04,6.732,-1264.18],[vertical?1492.976:1491.574,7.047,-1264.075],48,61)
  case 'pie':
   return {...track([9.077,1.234,4.56],[9.218,1.11,4.378],
    [9.527,.832,4.74],[9.527,.846,4.693],49,78,pizza),before:play('Digit4',57)}
  case 'hanover':
   // Frame one complete half of the angled Mike’s Pastry sign on phones.
   return track([1715.12,9.177,-1117.866],[1717.926,9.544,-1128.66],
    [vertical?1709.14:1710.35,9.705,vertical?-1129.35:-1131.128],
    [vertical?1709.01:1710.45,9.745,vertical?-1129.27:-1131.165],43,65)
  case 'steeple':
   return track([1621,26,-1401],[1640,41,-1407],[1679,39,-1377],[1679,46,-1377],56,69)
 }
}
