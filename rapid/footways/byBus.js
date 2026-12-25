import {paths} from './paths.js'

// Arrival stops in the playable bus network. Coordinates are integer
// centimetres. A crossing joins the indexed near and following far curb.
function walk(place,stop,xy,roads=[]){
 const steps=[]
 for(let i=0;i<xy.length;i+=2)steps.push({x:xy[i]/100,z:xy[i+1]/100})
 const crossings=roads.map(([index,street,marked=1,end=index+1])=>({index,end,street,marked:!!marked}))
 return {place,stop,steps,crossings}
}

// Bay A serves inbound 57. Use the same Brookline Avenue walk as the
// train, with an extra crosswalk to leave the bus island.
function ballpark(){
 const dock=walk('fenway',897,[-168250,56593,-165150,57079,-165136,57093,-165079,58364,-165350,58479,-169550,58679],
  [[2,'Commonwealth Avenue']])
 const route=paths.find(([place,,,gate])=>place==='fenway'&&gate==='elevator948')
 const gate=walk('fenway',897,route[5],route[6])
 const n=dock.steps.length
 dock.steps.push(...gate.steps)
 for(const c of gate.crossings)dock.crossings.push({...c,index:n+c.index,end:n+c.end})
 return dock
}

export const busPaths=[
 // Columbia Road and Boston Street · 8 / 41 and 16 / 17
 walk('dot',1399779821,
  [124407,376693,122564,376493,118764,375536,114864,373279,112936,371964,113564,369236,113493,366764,113821,366507,115636,366950,115693,367064,115593,367293,115398,367295]),
 walk('dot',1399776914,
  [113350,354221,112964,355064,112979,356007,112379,357521,111621,360779,111579,361550,111307,363007,111550,365221,111479,365536,111736,366536,113179,366350,114279,366536,115664,366979,115693,367121,115550,367336,115398,367295],
  [[1,'Sexton Court'],[9,'Boston Street']]),
 // Massachusetts Avenue at MIT · 1
 walk('infinite',1399811978,
  [-154612,-60887,-151687,-56812,-151637,-56812]),
 // Central Square · 1
 walk('central',11951116477,
  [-233350,-126090,-235250,-127690,-236650,-128790,-236976,-128756]),
 walk('manray',11951116477,
  [-233350,-126090,-235250,-127690,-237210,-129250,-237150,-129630,-235950,-130950,-233135,-134382,-232895,-134869,-232940,-134933]),
 walk('tasty',11951116477,
  [-233350,-126090,-235250,-127690,-237210,-129250,-237150,-129630,-235950,-130950,-231930,-135950,-232930,-136790,-233771,-135723,-233889,-135285],
  [[5,'Prospect Street']]),
 walk('spice',981381484,
  [-229110,-119670,-228850,-119470,-228790,-119310,-228950,-119050,-228990,-119030,-228170,-118550,-228090,-118490,-227230,-117750,-224611,-115626],
  [[6,'Pearl Street']]),
 walk('phoenix',981381484,
  [-229110,-119670,-228850,-119470,-228790,-119310,-228950,-119050,-228990,-119030,-228170,-118550,-228090,-118490,-227230,-117750,-221230,-112870,-221118,-112908],
  [[6,'Pearl Street']]),
 // Central Square · 47
 walk('spice',1399777767,
  [-221642,-103708,-221242,-103792,-220808,-104608,-220875,-104775,-218708,-108042,-218592,-108175,-217442,-109925,-218208,-110575,-219858,-111725,-221142,-112825,-224611,-115626],
  [[1,'Green Street'],[6,'Brookline Street']]),
 walk('phoenix',1399777767,
  [-221642,-103708,-221242,-103792,-220808,-104608,-220875,-104775,-218708,-108042,-218592,-108175,-217442,-109925,-218208,-110575,-219858,-111725,-221092,-112775,-221118,-112908],
  [[1,'Green Street'],[6,'Brookline Street']]),
 ballpark()
]
