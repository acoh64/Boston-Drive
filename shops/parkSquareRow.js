
// At Edgar Allan Poe Square the shop row turns across the diagonal before
// the first full bay of the transportation building. The upper floors
// project onto the walk. Ground-floor glazing follows its own line.
const shop={street:'Park Plaza',height:4.429,signY:3.322,transom:2.414,sill:.48,clearance:1.553}
const hands={joint:-.094,street:'Park Plaza',clearance:7.421,noNumber:true,room:7.611}
const stuart={height:4.594,hiddenSign:true,door:2.383,noNumber:true,room:5.713,metal:0x757879}
const cream='79756f 756656 e1ded4'
const brown='3f312c 1c2826 f0ede1'
const red='283334 b72318 fffffa'
export const parkSquare=[
 [58186,16.136,19.217,25.574,2,'','cafe','163128 163128 fef7e0',{...shop,edge:[16.172,-26.99,19.882,-23.69],sign:'',entry:.544,canopy:0x174131}],
 [58186,19.947,25.934,20.909,'2½','L.J. Peretti Co.','gift',brown,{...shop,edge:[19.947,-23.626,25.934,-18.304],sign:'L.J. PERETTI CO.',small:'T O B A C C O N I S T S',canopy:0x182036,projection:.921,entry:.231,sill:.654}],
 [58186,25.997,30.508,16.327,3,'Old Town Trolley Welcome Center','ticket','1f4032 17352d f2f0d9',{...shop,edge:[25.99,-18.23,30.489,-14.258],sign:'OLD TOWN TROLLEY WELCOME CENTER',canopy:0x162436,projection:.957,sill:.596,entry:.387,board:true,noNumber:true}],
 [58186,30.544,34.563,12.507,4,'E Market','convenience','795033 603622 fffff4',{...shop,edge:[30.539,-14.19,34.499,-10.795],hiddenSign:true,sill:.543,entry:.501,transom:2.691}],
 [58186,34.648,81.129,11.634,8,'P.F. Chang’s','restaurant','242324 252526 f6e7d8',{...hands,design:'horses',height:6.946,cut:6.842,room:8.761,tilt:.013}],
 [58186,81.152,90.691,11.296,8,'Chipotle','fast_food','8b8c88 722829 ffeeed',{...hands,design:'pepper',height:6.951,cut:6.839,tilt:.013}],
 [58186,90.714,106.482,17.316,8,'CityPlace','lobby',brown,{...hands,clearance:11.709,design:'cityplace',height:9.794,cut:9.727,room:5.81}],
 [58186,106.501,122.714,11.243,10,'','vacant',cream,{...hands,design:'leasing',height:5.912,cut:5.819,tilt:-.029}],
 [58186,122.751,148.485,14.905,40,'CityPlace Garage','parking','393c40 192c63 fef1da',{...hands,street:'Charles Street South',clearance:8.455,design:'pilgrim',height:5.994,cut:5.744,room:11.996}],
 [58186,148.529,166.401,11.802,191,'','pharmacy',red,{...hands,design:'stuart-drug',height:5.987,cut:5.75,tilt:-.029}],
 [58186,159.228,166.032,24.426,191,'CVS Pharmacy','pharmacy',red,{...hands,design:'stuart-drug',height:5.987,cut:5.75,edge:[166.427,-12.182,166.153,-24.647],street:'Stuart Street'}],

 [58767,82.672,101.788,-16.086,1,'SieMatic','kitchens','4a4946 312f2a f2eddf',{...stuart,entry:.266,cut:4.426,pitch:3.94,clearance:2.483,sill:.493}],
 [58767,102.005,125.728,-12.944,1,'One Charles','lobby',cream,{...stuart,entry:.476,design:'one-charles',height:6.761,clearance:3.577,room:9.88}],
 [58767,125.814,143.392,-14.407,1,'','restaurant',cream,{...stuart,pitch:3.839,entry:.34,clearance:2.191,sill:.581}],
 [58767,143.493,156.895,-15.153,1,'','restaurant',cream,{...stuart,pitch:3.739,tilt:-.032,sill:.542,entry:.764}],
 [58767,156.998,164.576,-13.743,1,'Ostra','restaurant',cream,{...stuart,pitch:4.692,tilt:-.032,sill:.567,entry:.267,door:2.32,hiddenSign:true}],
 [58767,164.755,168.812,-14.978,1,'','restaurant',brown,{...stuart,edge:[168.75,15.893,164.769,13.718],entry:.417}],
 [58767,167.018,169.183,-22.885,1,'','restaurant',cream,{...stuart,edge:[169.031,32.553,168.736,15.945],pitch:4.172,entry:.362,sill:.545}],
]


const dark='302e2d 372f2b f2ebdc'
const law='3c3837 eadeba 222338'
const rooms={height:4.027,transom:2.846,sill:.932,hiddenSign:true,pitch:1.484,noNumber:true}
const shopline={...rooms,sill:.876,pitch:1.504,entry:.735}
const port={...rooms,tilt:-.135,clearance:3.12}
export const bayRow=[
 [59013,28.668,62.79,18.634,154,'New England Law Boston','college',law,{...rooms,design:'law',street:'Stuart Street',height:5.396,cut:4.932,tilt:-.0417,room:7.312}],
 [59013,62.972,75.102,18.756,64,'','lobby',dark,{...rooms,tilt:-.021,door:2.412,entry:.222}],
 [59180,97.058,116.359,19.241,'','Charles Playhouse','theatre',dark,{design:'loading',unlisted:true,height:6.428,tilt:-.021}],
 [59180,116.519,145.458,19.703,78,'Found Hotel Boston Common','hotel',dark,{design:'found',height:5.111,room:6.567,cut:4.547,clearance:1.488}],
 [58357,36.97,50.789,-12.161,200,'Rebel’s Guild','pub','46291b 9f633d d5b586',{...port,design:'rebel',street:'Stuart Street',height:6.773,cut:6.452,clearance:5.751,room:7.574}],
 [58357,51.18,61.002,-5.097,200,'Revere Hotel Boston Common','hotel','474642 575955 cebb9a',{design:'decks',street:'Stuart Street',height:6.474,unlisted:true}],
 [58357,61.718,92.456,-7.673,200,'Revere Hotel Boston Common','hotel','474642 575955 cebb9a',{...port,street:'Stuart Street',design:'decks',height:6.777,room:6.889}],
 [59519,101.274,129.012,-4.059,'','','lobby',dark,{...rooms,design:'trade',height:4.618}],
 [59519,129.846,138.356,-5.021,'','','lobby',dark,{...rooms,tilt:-.34,door:2.612,clearance:1.784}],
 [59519,138.467,149.291,-3.533,'','','lobby',dark,{...rooms,entry:.318,sill:1.152}],
 [60162,169.106,191.99,-16.994,5,'Boston Chinese Church of Saving Grace','place_of_worship',dark,{...rooms,edge:[191.937,8.753,169.107,25.343],street:'Fayette Street',design:'vestry'}],
 [60311,199.271,206.421,-2.751,'','','office',dark,{...shopline,tilt:-.045,entry:.691}],
 [60311,206.553,212.926,-2.781,121,'Charles Street Dental','clinic',dark,{...shopline,sign:'CHARLES STREET DENTAL',entry:.849,hiddenSign:false}],
 [60311,213.085,219.536,-2.569,125,'Bella Florist','florist','433a2f f0eede 435843',{...shopline,tilt:-.029,sign:'Bella Florist',entry:.194,font:'script',sill:.787,hiddenSign:false}],
 [60311,219.68,226.139,-3.092,127,'','lobby',dark,{...shopline,tilt:.123,design:'loggia',replaceHeight:10.13,entry:.68}],
 [60311,226.282,233.992,-5.382,131,'','lobby',dark,{...shopline,tilt:.29,entry:.654}],
 [60311,234.085,243.211,-10.161,135,'Corner Store','convenience','353431 f7f1e2 b12322',{...shopline,tilt:.607,entry:.461,hiddenSign:false,sign:'CORNER STORE',sill:.923,clearance:2.388}]
]
