import {floorPlan} from '../space.js'

// The street wall of the shared building runs SW-NE along Prospect.
// The neighboring salon and optician have their own entries to the north.
// Positive d is distance into the club, negative Z in Three.js room space.
export const plan=floorPlan({
 id:'manray',name:'ManRay',title:'ManRay',district:'Central Square',address:'40 Prospect St',
 street:'Prospect Street',short:'Prospect St',tag:'Darkwave DJ booth, dance floor & lounge',
 x:-2327.015,z:-1347.13,yaw:Math.atan2(-35.4,-28.5),y:4.345,
 color:'#dbabff',range:16,radius:3.1,
 // Street lens boxes are [left,right,rear,front,bottom,top] in facade space.
 streetLens:[[-5.46,5.46,-.3,.546,-.34,4.37],[-2.45,2.45,-.3,.65,2.23,4.03]],
 outside:[0,-1.48],start:[0,3.33,0,23.7],pitch:.048,exit:[0,1.48,0,.55],
 limits:[-7.05,12.39,1.02,27.29],
 fixtures:[
  [-8,-4.8,0,6.11],[-7.5,-1.79,5.2,6.11],  // lobby returns
  [-5.4,-2.76,1.55,4.95,true],              // check-in
  [1.79,5.3,5.2,6.11],[4.84,5.77,0,7.83], // partition & lounge passage
  [4.84,5.77,9.92,13.76],[4.84,13,12.78,13.76],
  [7.77,13,13.45,28],                       // main wall beyond the lounge
  [9.97,13,2.25,11.49,true],                // lounge bar
  [5.3,7.06,1,6.95,true],                   // banquette
  [5.3,7.73,10.68,13.31,true],             // cocktail table
  [-8,-4.47,8.12,21.48,true],              // long bar
  [5.24,8.24,15.29,22.63,true],             // small bar
  [-4.77,4.77,23.38,28,true],               // performance stage
  [-1.97,1.97,22.32,24.01,true],           // decks
  [-5.53,-3.82,22.28,25.11],[3.82,5.53,22.28,25.11],  // ground stacks
  [-7.51,-5.08,23.74,28],[5.08,8.14,23.74,28]
 ],
 stations:[
  ['decks','DJ booth',0,21.61,0,23.31,'song'],
  ['dance','Dance floor',0,14.4,0,23.72,'star'],
  ['lounge','Dominion Lounge',9.23,7.08,10.73,7.08,'soda']
 ],
 via:[[0,4.92],[0,6.9],[3.53,8.86],[6.8,8.86],[8.76,7.99],[0,18.73]]
})
export function manrayLot(data,stores){
 const row=stores.rows.find(r=>r[3]===16674&&r[2]==='40'&&/^manray$/i.test(r[0]))
 if(row){row[0]=plan.name;row[10]='custom'}
}
