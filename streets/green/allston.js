// The two blocks at Harvard Avenue. Five Guys and McDonald's both use
// 1223 Commonwealth, but they occupy opposite sides of Harvard Avenue.
const comm='Commonwealth Avenue',harvard='Harvard Avenue'
const east={height:4.091,signY:3.104,pitch:2.331,door:1.096,trim:0x926d52}
const west={...east,trim:0xdac5a3}
const stone={...west,trim:0xe5c891,height:4.337,signY:3.542,pitch:2.402}
export function allstonRows(row){
 row(59161,12,13,comm,.009,[
  [10.37,1245,'Seoul Soulongtang','restaurant','252124 4e221f f9e9c2',{entry:.822,sign:'서울설렁탕',small:'SEOUL SOULONGTANG',canopy:0x5e2324,sections:2,board:true,lamp:true}],
  [0,1243,'Pavement Coffeehouse','cafe','342e32 312a2d fffffa',{entry:.193,sign:'COFFEEHOUSE',signY:2.899,height:3.632,board:true,plants:true,hiddenSign:true,sill:.412,pitch:2.623}]
 ],west)
 row(59161,14,15,comm,.03,[
  [13.4,1237,'Bank of America','bank','777475 ebe8e4 214c90',{door:1.754,entry:.767,sign:'BANK OF AMERICA',pitch:2.663}],
  [22.81,1231,'Allston Nails','beauty','544443 efdee1 671c38',{entry:.396,sign:'Allston Nails',font:'script',lamp:true}],
  [33.9,1229,'The Wild Duck Wine & Spirits','wine','293938 1a3732 f8efd0',{entry:.229,sign:'THE WILD DUCK',small:'WINE   •   BEER   •   SPIRITS',font:'serif',door:1.686,canopy:0x223e32,sections:2,blade:true,bladeText:'WINE'}],
  [0,1227,'7-Eleven','convenience','445551 eee8de 196638',{entry:.678,sign:'7-ELEVEN',hiddenSign:true,door:1.925,pitch:2.173,room:3.43}]
 ],east)
 row(59161,17,18,comm,2.31,[
  [22.42,1223,'Five Guys','fast_food','242024 ece5d6 c42b2a',{entry:.399,door:1.948,sign:'FIVE GUYS',small:'BURGERS AND FRIES',font:'condensed',canopy:0xb5161a,sections:3,lamp:true,sill:.651,blade:true,bladeText:'FIVE GUYS'}]
 ],east)
 row(59661,71,72,comm,0,[
  [0,1249,'The Avenue','pub','282526 18377a ffd88b',{entry:.898,sign:'THE AVENUE',sill:.832,transom:1.981,hiddenSign:true,pitch:1.325,height:3.916,signY:2.798}]
 ])
 row(63142,2,3,comm,0,[
  [5.644,1247,'Volmer’s Hair Salon','hairdresser','383337 d3d5cb 3a2b30',{sign:'Volmer’s',font:'script',entry:.788,small:'H A I R    S A L O N'}],
  [0,1247,'','lobby','474041 322d27 eee9df',{sign:'1247',noNumber:true,room:2.13}]
 ],west)
 row(59219,4,5,comm,0,[
  [6.85,1223,'McDonald’s','fast_food','322d29 302c26 fff7e8',{entry:.578,door:1.816,sign:'McDonald’s',pitch:1.619,room:3.21}],
  [13,'1217A','Habibi’s Lounge','pub','292327 292225 f4cf83',{entry:.363,sign:'Habibi’s',small:'L O U N G E',font:'script',canopy:0x37242a}],
  [18.63,1219,'Ajeen','restaurant','222322 332f2e ead7a1',{entry:.831,sign:'AJEEN',small:'MEDITERRANEAN BAKERY',board:true,lamp:true}],
  [24.08,1217,'Banchan & Co','restaurant','3a3a36 eadfc6 234733',{entry:.227,sign:'Banchan & Co',font:'serif',plants:true}],
  [0,1215,'Berezka International Food Store','grocery','613232 f2e9da 9e2623',{entry:.696,sign:'BEREZKA',small:'INTERNATIONAL FOOD STORE',canopy:0x7b332a,pitch:2.159}]
 ],east)
 row(59219,3,4,harvard,9.56,[
  [20.22,182,'bb.q Chicken','fast_food','282826 832320 f6f0df',{sign:'bb.q CHICKEN',entry:.192,canopy:0x242226,board:true}],
  [30.37,'','','shop','323031 393634 d3ccb9',{sign:'',noNumber:true,door:1.762,entry:.676}],
  [37.16,190,'AWOL','clothes','272728 1e1f20 f9f9f7',{entry:.704,sign:'A W O L',lamp:true,pitch:2.611}],
  [45.33,194,'Mala Town','restaurant','672a20 963520 fff0cb',{sign:'MALA TOWN',small:'自选麻辣烫',entry:.2,board:true,lamp:true,blade:true,bladeText:'MALA'}],
  [50.61,196,'Approach International Student Center','school','5c5b5c 264262 efebe0',{entry:.412,sign:'APPROACH',small:'INTERNATIONAL STUDENT CENTER'}],
  [57.4,'','','fast_food','322d29 302c26 fff7e8',{sign:'McDonald’s',entry:.403,door:1.793,noNumber:true,room:2.46}]
 ],east)
 row(59590,34,38,comm,0,[
  [0,1222,'Taco Bell Cantina','fast_food','343030 262423 fbf9f7',{sign:'TACO BELL',small:'cantina',hiddenSign:true,entry:.727,door:1.794,pitch:2.882,sill:.498,height:4.218,signY:3.14,clearance:1.53,trim:0xe4ddd3}]
 ])
 row(59590,42,43,harvard,0,[
  [0,202,'Zena Salon','hairdresser','463c37 292023 f5e8cb',{font:'script',sign:'Zena Salon',entry:.301,plants:true}]
 ],east)
 row(59590,46,47,harvard,0,[
  [0,204,'BOS’ Sichuan Taste','restaurant','302322 932d26 ffedc2',{entry:.781,sign:'BOS’ Sichuan Taste',small:'一碟川菜馆',board:true}]
 ],east)
 row(59037,34,35,comm,0,[
  [0,1230,'TD Bank','bank','868489 184939 f1f7f2',{door:1.938,sign:'TD Bank',entry:.251,canopy:0x195243,valance:'TD Bank',sections:3,pitch:2.063,sill:.232,trim:0x865345}]
 ],stone)
 row(59037,36,37,comm,0,[
  [8.824,1232,'Inbound Pizza & Restaurant','restaurant','251f22 782039 fdeedf',{entry:.123,sign:'INBOUND PIZZA',hiddenSign:true,sill:.812,pitch:3.442,door:1.193,signY:3.022}],
  [11.193,1234,'','lobby','262425 211f20 eedfcb',{sign:'',door:1.443,noNumber:true,signY:3.41,room:2.34}],
  [16.258,1236,'Hair Design Center','hairdresser','353130 349494 fafbfb',{sign:'Hair Design Center',font:'script',entry:.281}],
  [0,'1236B','Miss Rainbow','beauty','282228 1e1d1f f5f3ef',{sign:'MISS RAINBOW',small:'NAILS LOUNGE',entry:.687}]
 ],stone)
}
