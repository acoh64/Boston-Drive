// Columns numbered from zero at the west entrance. Bay assignments are
// estimates where tenants have changed since the interior panoramas.
export const pitch=(164.081-12.624)/58
export const post=n=>6.312+n*pitch
const stalls=[
 // key, first/last bay, sign, order, category, palette, service counter
 ['bakey',0,4,'Bakey Babka','Chocolate babka','bun','f3d9b4 42241f ef542f','8a5330'],
 ['cookies',4,6,'The Boston Chipyard','Chocolate chip cookies','cookie','253d3b f0d994 f6f2db','533525'],
 ['pasta',6,9,'DalMoros','Fresh pasta','pasta','f7ebc2 853d24 149061','e2e0d9'],
 ['shake',9,12,'Monkey Bar','Mango smoothie','smoothie','25232e ef6393 e2bb6d','efe5d6'],
 ['gyro',12,15,'Steve’s Greek Cuisine','Lamb gyro','wrap','f0dfb6 76531b 231b18','bc985c'],
 ['pizza',16,20,'Regina Pizzeria','Pepperoni slice','pizza','20171a ef3c20 ffe4b8','995925'],
 ['berry',20,22,'The Berry Twist','Berry swirl','cream','a4c65c e14689 501d43','789f43'],
 ['mona',22,24,'Mona Sweets','Chocolate strawberries','fruit','513426 fed5aa f3bc35','874a27'],
 ['bakery',34,36,'North End Bakery','Cannoli','cannoli','fff0c5 203e31 be4832','19413b'],
 ['tea',36,38,'ViVi Bubble Tea','Taro milk tea','smoothie','f5e7ed e22a72 21213b','e199ab'],
 ['sushi',38,40,'Ueno Sushi','Salmon maki','sushi','ffdc78 b5312a 22615b','4b7860'],
 ['lobsta',40,43,'Wicked Lobsta','Cold lobster roll','lobster','1a3447 f9ebbd bd3428','45879a'],
 ['smash',44,46,'Smashed by BRED','Double burger','burger','951c19 ffd54b fbf3c9','ba2d27'],
 ['dog',46,49,'The Dog House','Boston dog','dog','201f20 fdefc2 d23529','975734'],
 ['prime',49,52,'The Prime Shoppe','Roast beef sub','wrap','f6dfb0 44281b b3781f','dcddd0'],
 ['waffle',52,55,'Naughty Waffle','Belgian waffle','waffle','362323 ffe3ab d46066','dbc8b4'],
 ['scoops',55,58,'Boston Scoops','Double scoop','cream','42618d f7c1bc fff1df','636e82']
]
const south=[
 ['pokeworks',0,4,'Pokeworks','Salmon poke','rice','1a2c35 f9f7f3 e7492e','9f6242'],
 ['pastry',6,9,'West End Strollers','Spinach roll','bun','f8e8c3 592526 456451','d5baa1'],
 ['fish',9,12,'Boston & Maine Fish Co.','Hot lobster roll','lobster','a1d3c2 242345 fffaed','3e304a'],
 ['wok',12,15,'Jen Lai','Sesame chicken','rice','f9eecc 261d15 c2392c','25403c'],
 ['chowda',16,19,'Boston Chowda','Clam chowder','chowder','faf7ef 16234b b72c28','efe7d9'],
 ['gelato',22,24,'Joey’s Gelateria','Pistachio gelato','cream','fcfcf2 28495e c43025','99b2ad'],
 ['azul',34,36,'Azul Mexican Kitchen','Fish tacos','wrap','314e9a fce8be e37343','e69e5e'],
 ['kongdog',36,39,'KongDog','Korean corn dog','dog','c42c25 fff4dc f5b634','e4dbcc'],
 ['paso',39,41,'El Paso Enchiladas','Chicken enchiladas','wrap','3c2857 ffdb73 e13327','c5381c'],
 ['curry',41,43,'The Maharaja','Chicken tikka','rice','923621 ffe8b9 f5a644','bf7b4a'],
 ['oyster',44,46,'Oyster Bar','Oysters on ice','oyster','3c6b6b e9eadb 412821','986136'],
 ['megumi',46,52,'Megumi','Chicken teriyaki','rice','ad312e f8ecd0 191622','eddab5']
]
function one([id,a,b,name,dish,type,colors,base],side){
 const [paper,ink,accent]=colors.split(' ').map(c=>'#'+c)
 const d=post((a+b)/2)
 const at=Math.floor((a+b-1)/2)+.5
 const z=post(at)
 return {id,name,dish,type,side,d,a,b,z,span:post(b)-post(a),base:parseInt(base,16),paper,ink,accent}
}
export const colonnade=[...stalls.map(q=>one(q,-1)),...south.map(q=>one(q,1))].sort((a,b)=>a.d-b.d)
export function marketStops(plan){
 return colonnade.map(f=>{
  const {id,name,side,z}=f
  const a=side*.998
  return {id:'food-'+id,name:'Order at '+name,...plan.world(a,z),a,d:z,
   face:plan.world(side*2.311,z),level:0,stall:f,reach:1.986}
 })
}
