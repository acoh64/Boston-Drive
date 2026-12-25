// The long, gently bending streetwall at Beacon and Harvard.
const H='Harvard Street',B='Beacon Street'
const pierce={height:4.42,builtRoom:true,trim:0x593d33,transom:2.57,room:3.32}
const cinema={height:4.55,builtRoom:true,trim:0xddd0b0,room:4.6}
const shop={height:4.34,transom:2.75,trim:0xb7a686}
const low={height:4.05,transom:2.61}
export function cornerRows(row){
 row(58925,3,4,B,0,[
  [14.7,1354,'Eastern Bank','bank','273d45 24416c ffffff',{sign:'EASTERN BANK',entry:.3,pitch:2.6}],
  [31,1350,'Temptations Cafe','cafe','252827 5e2a23 f5dca3',{small:'CAFÉ  •  GRILL',font:'serif',entry:.77,board:true}],
  [0,1336,'Supercuts','hairdresser','403a35 202020 e8e3d7',{sign:'SUPERCUTS',entry:.24,pitch:2.7}]
 ],pierce)
 row(58925,7,8,B,.04,[
  [11.23,1330,'','lobby','4b352f 5c3931 f2daa1',{sign:'PIERCE   BUILDING',font:'serif',canopy:0x453735,entry:.26,plants:true,lamp:true}],
  [18,1330,'','lobby','462d23 443024 e4c888',{sign:'S. S. PIERCE',font:'serif',top:'1330',lamp:true}],
  [0,1324,'Beacon Bank','bank','1d3148 202e4a f8edde',{sign:'BEACON BANK',canopy:0x253d66,entry:.79,pitch:2.05}]
 ],pierce)
 row(58925,13,22,H,.31,[
  [9.7,1324,'','bank','192941 1e3452 efe6d6',{sign:'BEACON BANK',noNumber:true,canopy:0x253d66,room:2.48}],
  [19.47,276,'Taco Bell','fast_food','383733 34214f fff8f1',{sign:'TACO BELL',entry:.67,blade:true}],
  [31.04,278,'Paris Creperie','cafe','242527 842d38 fbf1d7',{sign:'Paris Crêperie',font:'script',canopy:0x912f39,entry:.23,board:true,lamp:true}],
  [0,'278A','Bar Lunette','restaurant','293c35 203831 ecd8a3',{sign:'BAR  LUNETTE',font:'serif',canopy:0x285141,board:true,lamp:true}]
 ],pierce)
 row(59615,15,16,H,0,[
  [11.16,282,'Simons Shoes','shoes','284046 21536a fbf8e6',{sign:'SIMONS',small:'S H O E S     •     S I N C E   1 8 9 2',font:'serif',entry:.36,canopy:0x2c5065}],
  [19.89,286,'Upper Crust Pizzeria','restaurant','2a2a29 191e25 fff3d9',{sign:'THE UPPER CRUST',small:'P I Z Z E R I A',entry:.77,lamp:true}],
  [0,290,'Coolidge Corner Theatre','cinema','232834 1e2935 ffe8a7',{hiddenSign:true,entry:.5,door:3.6,room:5.08,noNumber:true,transom:2.71,signY:3.45}]
 ],cinema)
 row(58882,5,6,H,.08,[
  [22.4,294,'CVS Pharmacy','pharmacy','403d38 dfd8c9 bd2025',{sign:'♥ CVS pharmacy',entry:.16,pitch:2.43}],
  [31.76,302,'Everbrook Academy','school','1f4250 335061 fedb65',{entry:.67,font:'serif'}],
  [0,306,'Maruichi Japanese Food & Deli','supermarket','39342e 242329 fff4d5',{sign:'MARUICHI     マルイチ',small:'JAPANESE  FOOD  &  DELI',entry:.33,canopy:0x37363f,blade:true}]
 ],{...shop,height:4.88})
 row(58597,26,27,H,.02,[
  [10.44,285,'Mecha Noodle Bar','restaurant','352f28 232323 f5e4c6',{sign:'mecha',small:'NOODLE BAR',lamp:true,entry:.75,blade:true}],
  [31.11,279,'Brookline Booksmith','books','2d3740 e1dac7 d32c28',{sign:'brookline booksmith',entry:.47,pitch:2.4,room:5.42,door:2.36}],
  [40.26,275,'Topdrawer','clothes','252525 202020 f9f9ef',{sign:'TOPDRAWER',entry:.18}],
  [49.77,273,'MiniLuxe','beauty','e2e1d7 f2eee6 302e2d',{sign:'MiniLuxe',entry:.66,plants:true}],
  [0,269,'','vacant','263539 c6bdae f0eadb',{sign:'269    HARVARD',entry:.8}]
 ],shop)
 row(58597,28,29,B,0,[
  [7.12,1318,'','lobby','332c27 302825 cfba84',{sign:'1 3 1 8'}],
  [17.74,1316,"Dunkin'",'fast_food','663e31 f1ebdc ee7221',{sign:'DUNKIN’',entry:.75,blade:true}],
  [0,1314,'LensCrafters','optician','434440 f4f3ec 303438',{entry:.3,canopy:0x323537,pitch:2.14}]
 ],shop)
 row(58597,30,31,B,.13,[
  [13.6,1306,"Esmai's",'restaurant','234445 1a4241 f5deb0',{sign:'E S M A I ’ S',entry:.21,canopy:0x265451,lamp:true}],
  [21.42,1302,'Mint Julep','clothes','e6e4dc 8ab7a1 fff9f2',{font:'script',entry:.72}],
  [0,1296,'Brookline Visionhouse','optician','364448 e0dbd0 203541',{sign:'VISIONHOUSE',top:'B R O O K L I N E'}]
 ],shop)
 row(58597,32,33,B,.26,[
  [13.26,1294,'Los Amigos Taqueria','restaurant','364847 b64324 f6d696',{sign:'LOS AMIGOS',small:'TAQUERIA',entry:.37,blade:true}]
 ],shop)
 row(58630,27,28,H,.19,[
  [5.01,'313B','Bottega Fiorentina','restaurant','283a2b 213e29 fce7bd',{font:'serif',canopy:0x2e5736,door:.94,board:true}],
  [9.05,313,'Giovanni Hair Design','hairdresser','161a1a 1c2021 e8d2aa',{sign:'Giovanni',font:'script'}],
  [16.92,311,'J.P. Licks','ice_cream','222b31 9b2733 fff2d1',{sign:'J.P. LICKS',small:'HOMEMADE ICE CREAM',entry:.73,blade:true}],
  [22.03,307,'Village Vinyl','music','383432 e2c887 312523',{sign:'VILLAGE VINYL',entry:.3}],
  [33.14,307,'Coolidge Corner Clubhouse','pub','21352c 153323 f9e0a0',{sign:'CLUBHOUSE',top:'COOLIDGE   CORNER',font:'serif',border:true,entry:.81,lamp:true}],
  [44.67,305,'T-Mobile','mobile_phone','4c4b47 cf176c fffff6',{sign:'T-Mobile',entry:.19}],
  [55.82,301,'2nd STREET','second_hand','313737 222526 fef9ee',{sign:'2nd STREET',entry:.69}],
  [0,299,'Maruichi Select','cafe','413730 d8cdaf 312f27',{sign:'MARUICHI SELECT',font:'serif',canopy:0x303335,entry:.33}]
 ],low)
 row(58630,28,29,H,.08,[
  [10.48,297,'PLNT Burger','fast_food','31423a 425f39 ffed75',{sign:'PLNT BURGER',entry:.17}],
  [16,295,'Small Door Veterinary','veterinary','eee8e1 eee8e1 243740',{sign:'small door',font:'serif'}],
  [0,289,'OTTO Pizza','restaurant','272623 c8b79a aa3b29',{sign:'OTTO',entry:.7,canopy:0x323330}]
 ],low)
}
