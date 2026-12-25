import {patrolBody,ambulance,pumper} from './apparatus.js'
import {stepVan} from './parcel.js'
import {busBody} from './bus.js'
import {press} from './press.js'
import {styles} from './spec.js'
import {canopy} from './glass.js'
import {coachwork,contours} from './fender.js'
import {fascia} from './lamps.js'

export function buildCar(kind,close=false,animated=true){
 const S=styles[kind],B=press(animated),G=close?press(animated):B
 if(kind===7)ambulance(B,G,S,close)
 else if(kind===8)pumper(B,G,S,close)
 else if(kind===9)stepVan(B,G,S,close)
 else if(S.bus)busBody(B,G,S,close)
 else{
  const Q=contours(S)
  coachwork(B,S,Q,close)
  fascia(B,S,Q,close)
  canopy(B,G,S,Q,close)
  if(S.police)patrolBody(B,S,Q,close)
 }
 return {body:B.finish(),glass:close?G.finish():null}
}
