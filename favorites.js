// Camera in game metres, then the closest comparable public panorama.
// Several panoramas sit off the road centre or on the opposite carriageway.
export const favorites=[
 ['harvard','Harvard Book Store','Harvard Square',-3393.06,-2076.64,2.5217,.082,53,42.372683,-71.116295,195],
 ['bartleys','Mr. Bartley’s Burger Cottage','Harvard Square',-3374,-2056,2.048,.02,65,42.372601,-71.116131,210],
 ['grolier','Grolier Poetry Book Shop','Plympton Street',-3422.1451,-2045.6265,-1.4573,.055,61,42.372435,-71.116556,109],
 ['althea','Althea','Central Square',-2020,-1043,.126,.094,61,42.363384,-71.09932,319],
 ['tosci','Toscanini’s','Main Street',-2006,-1044.5,.23,.061,60,42.363384,-71.09932,346],
 ['cheers','Cheers at Hampshire House','Beacon Hill',307,-196,-.412,.108,58,42.355745,-71.07132,24],
 ['pub','Beacon Hill Pub','Charles St · c. 2020',340.52,-713.49,-1.704,.083,54,42.36042,-71.07086,93],
 ['oyster','Union Oyster House','Union Street',1475,-796,-.618,.11,66,42.361216,-71.057100,74],
 ['bell','The Bell in Hand','Union Street',1466,-821,-.796,.106,64,42.361486,-71.057234,87],
 ['modern','Modern Pastry','North End',1651.55,-1044.92,-2.19,.083,59,42.363346,-71.054933,125],
 ['vittoria','Caffè Vittoria','North End',1711.07,-1113.26,.88,.098,64,42.363999,-71.054269,309],
 ['mikes','Mike’s Pastry','North End',1718.92,-1123.68,.85,.008,45,42.364124,-71.054133,309],
 ['giacomos','Giacomo’s Ristorante','North End',1759.38,-1185.96,-2.2076,.049,47,42.364647,-71.053592,126],
 ['regina','Pizzeria Regina','North End',1491.45,-1255.98,.208,.072,67,42.365301,-71.056876,348],
 ['santarpios','Santarpio’s Pizza','East Boston',3263,-2095.9,-3.064,.182,61,42.372856,-71.035348,169]
]
// Additional viewing angles stay on the same block. Changing angles never
// relocates the parked car or alters the driving heading.
export const pizzaViews={
 regina:[
  ['Thacher St'],
  ['Corner',1499.1,-1256.95,.78,.086,63],
  ['North Margin',1503.38,-1273,1.965,.095,62]
 ],
 santarpios:[
  ['Corner'],
  ['Chelsea St',3248,-2085,-2.054,.161,59],
  ['Takeout',3283,-2079.9,2.531,.023,59]
 ]
}
export function pizzaView(stop,index){
 const id=favorites[stop.shopView.favorite][0],options=pizzaViews[id]
 const [label,x,z,yaw,pitch,fov]=options[index]||options[0]
 if(x==null)return stop.shopView
 return {x,z,yaw,pitch,fov,favorite:stop.shopView.favorite,angle:index}
}
export function favoriteStop(g,index){
 const [id,name,area,x,z,yaw,pitch,fov,lat,lon,heading]=favorites[index]
 const street=id==='vittoria'?'Hanover Street':id==='bartleys'?'Massachusetts Avenue':null
 const stop=g.nearest(x,z,street&&(s=>s.road.n===street))||g.nearest(x,z,null,true)
 const reference='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat+'%2C'+lon+'&heading='+heading+'&pitch=8&fov=94'
 return {...stop,name,area,reference,shopView:{x,z,yaw,pitch,fov,favorite:index}}
}
