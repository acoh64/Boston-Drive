// Shop order is street-facing from left to right. The inset at the east
// end of the block is the 1950s dining car, with its own raised entrance.
const street='Broadway',single={height:4.021,signY:2.929,builtRoom:true,room:3.94,door:1.113}
const south={...single,height:4.174,signY:3.057,trim:0x955541}
const north={...single,trim:0x7b5739,pitch:2.032}
export function broadwayRows(row,data){
 for(const [id,h] of [[19280,4.91],[50499,4.43],[21884,4.78],[46510,5.26]]){
  Object.assign(data.buildings[id],{handBuilt:true,h})
 }
 row(50499,4,5,street,0,[
  [0,674,'Kelly’s Diner','restaurant','84878a 912a58 fffbe7',{fixedSite:true,flat:true}]
 ])
 row(50499,6,7,street,0,[
  [11.52,682,'The Pub','pub','451323 631729 fee7bf',{sign:'THE PUB',entry:.257,door:1.796,pitch:2.27,canopy:0x5d1c28,valance:'B A L L   S Q U A R E',lamp:true,board:true,font:'serif'}],
  [24.04,688,'Ciao Somerville','restaurant','2a3030 202020 fdf5df',{sign:'ciao!',entry:.634,small:'P I Z Z A   &   P A S T A',door:1.243,canopy:0x202124,plants:true,board:true,lamp:true,font:'script'}],
  [0,692,'','shop','393b35 415846 e6e4e0',{sign:'6 9 2',entry:.76,pitch:1.876}]
 ],single)
 row(19280,2,3,street,0,[
  [10.91,698,'Ball Square Smoke Shop','tobacco','2c3132 161a1f f9ebeb',{sign:'BALL SQUARE',small:'SMOKE SHOP',pitch:2.512,entry:.139}],
  [24.62,704,'Sound Bites Café','restaurant','a8b2ab ffbb36 1e1c1b',{sign:'SOUND BITES',hiddenSign:true,trim:0xffb02f,sill:.719,pitch:2.162,entry:.556,board:true,canopy:0x211f21,sections:2}],
  [35.6,708,'Ball Square Café','restaurant','24211f 9a5839 fcf7e8',{sign:'Ball Square Café',small:'B R E A K F A S T   &   L U N C H',font:'serif',entry:.735,canopy:0x28262a,sections:1,valance:'DINE-IN    •    TAKEOUT           708 BROADWAY',lamp:true,board:true,pitch:2.362}],
  [0,716,'Ball Square Fine Wines','wine','404c43 41352c e6cf93',{sign:'BALL SQUARE',small:'F I N E   W I N E S',entry:.18,font:'serif',door:1.832,blade:true,bladeText:'WINES',canopy:0x314541,lamp:true}]
 ],south)
 row(21884,3,0,street,0,[
  [0,720,'Lyndell’s Bakery','bakery','9c9993 797884 fffbf6',{sign:'Lyndell’s',hiddenSign:true,entry:.381,door:1.734,pitch:2.384,sill:.613,room:3.91}]
 ],single)
 row(46510,11,12,street,0,[
  [3.079,106,'','lobby','4a453b 393023 e9dbc6',{noNumber:true,sign:'',room:1.82}],
  [14.509,719,'The Blue Elephant','restaurant','294968 102f66 f7f4ed',{sign:'The Blue Elephant',small:'T H A I   C U I S I N E',entry:.703,plants:true,canopy:0x314d71,font:'serif'}],
  [28.06,717,'True Grounds','cafe','393a32 93623e f8e3b9',{sign:'TRUE GROUNDS',entry:.31,pitch:2.714,door:1.266,valance:'CAFÉ   &   COFFEEHOUSE',board:true,canopy:0x222223,sections:2,font:'serif',plants:true,lamp:true}],
  [39.25,711,'Olivia’s Kitchen','restaurant','30433a ebdabc 384b42',{sign:'Olivia’s Kitchen',entry:.875,pitch:2.102,font:'script',board:true,plants:true}],
  [45.58,707,'','lobby','3b3430 563b38 eedebf',{sign:'',noNumber:true}],
  [56.25,703,'Pound House','cafe','424a44 eee2d5 425648',{sign:'pound house',small:'V I E T N A M E S E    C O F F E E',entry:.33,board:true,plants:true,blade:true,bladeText:'PH'}],
  [62.422,697,'','shop','3a3a3a 292a2c fbf8f6',{sign:'',noNumber:true,entry:.814}],
  [0,691,'Neighborhood Produce','grocery','274333 264234 f6edde',{sign:'NEIGHBORHOOD',small:'P R O D U C E',entry:.277,valance:'GROCERIES     •     PRODUCE     •     LOCAL GOODS',door:1.918,lamp:true,canopy:0x2a483a,plants:true}]
 ],north)
 row(46510,10,11,'Bristol Road',.04,[
  [10.64,106,'Lindsay Griffin Boston Hairstylist','hairdresser','383338 392f2d f8f0e4',{sign:'LINDSAY GRIFFIN',entry:.572,small:'B O S T O N   H A I R S T Y L I S T'}],
  [16.833,104,'Stinky’s Kittens & Doggies Too','pet_grooming','483e39 ede2d8 605149',{sign:'Stinky’s',noNumber:true,small:'KITTENS & DOGGIES TOO',entry:.327}],
  [0,102,'Princess Nails','beauty','c4b8ac e5d9d5 683545',{sign:'Princess Nails',entry:.567,font:'script',noNumber:true,room:1.41}]
 ],north)
}
