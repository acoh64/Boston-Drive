// Across from the Garden. The Heritage wraps around Arlington. Its food and
// salon entrances open onto Park Plaza on the far side of the block.
const teal=0x1b564f
const heritage={height:4.612,canopy:teal,sections:3,signY:3.769,metal:0xb49667,sill:.394,font:'serif'}
const hotel={height:5.832,hiddenSign:true,pitch:1.178,noNumber:true,metal:0xd0bd8a}
export const gardenRow=[
 [58444,19.779,31.953,-10.574,320,'Hermès','clothes','704428 85421a f2dbb9',{...heritage,sign:'H E R M È S',small:'P A R I S',entry:.313,pitch:2.46}],
 [58444,32.188,36.64,-12.83,320,'','clothes','704428 85421a f2dbb9',{...heritage,tilt:.448,sign:'H E R M È S',noNumber:true,sections:1}],
 [58444,36.795,52.122,-13.086,320,'','clothes','764c2c 3c3830 e5dbc0',{...heritage,sections:4,sign:'H E R M È S',noNumber:true,entry:.716,pitch:2.782}],
 [58444,52.205,59.166,-10.687,310,'Bottega Veneta','clothes','302923 2b2725 f4f2ef',{...heritage,sections:2,sign:'BOTTEGA  VENETA',entry:.271,pitch:2.267}],
 [58444,59.224,65.448,-10.757,300,'The Heritage on the Garden','lobby','917443 25453f f3e1c4',{height:4.919,room:4.226,clearance:4.369,replaceHeight:5.343,door:2.415,hiddenSign:true}],
 [58444,65.534,69.366,-10.177,300,'Audemars Piguet','jewelry','3c3222 1d291c e9d4a9',{...heritage,entry:.727,sections:1,sill:.791,sign:'AUDEMARS PIGUET'}],
 [58444,69.417,73.16,-11.937,292,'St. John','clothes','403324 45403e f6ead8',{...heritage,sections:1,sign:'S T.   J O H N',entry:.34}],
 [58444,73.688,88.426,-13.174,292,'','clothes','3a312b 373331 f6ead8',{...heritage,sections:4,sign:'S T.   J O H N',entry:.501,sill:.632,noNumber:true}],
 [58444,89.675,96.734,-12.016,280,'','clothes','352e26 282722 f3f3f0',{...heritage,sections:2,sign:'ANNE  FONTAINE',clearance:2.273,replaceHeight:6.858,noNumber:true}],
 [58444,96.828,102.035,-10.232,280,'Anne Fontaine','clothes','393934 1b1c1d fcfcfa',{...heritage,sections:2,entry:.261,replaceHeight:6.471,sign:'ANNE  FONTAINE'}],
 [58444,102.117,109.47,-11.982,272,'Bistro du Midi','restaurant','2e3029 393328 fef2cd',{...heritage,sections:2,canopy:0x174457,stripe:0xf6f1e5,entry:.673,sign:'BISTRO DU MIDI',clearance:2.152,replaceHeight:6.858,plants:true,lamp:true}],
 [58444,109.676,123.56,-11.418,272,'','restaurant','312d23 3e3228 f5d397',{...heritage,canopy:0x174457,stripe:0xf6f1e5,entry:.856,noNumber:true,sign:'BISTRO DU MIDI',patio:0xf4e9d9,terrace:2.738,noBoard:true}],
 [58444,14.064,17.883,-43.871,79,'Legal Sea Foods','restaurant','1d2428 242a34 fbf5e3',{height:4.563,sign:'LEGAL SEA FOODS',street:'Park Plaza',canopy:0x273d54,sections:4,edge:[14.137,32.868,14.092,56.906],entry:.752,lamp:true,blade:true}],
 [58444,18.286,34.425,-63.166,79,'','restaurant','1d2428 242a34 fbf5e3',{height:4.529,sign:'LEGAL SEA FOODS',street:'Park Plaza',canopy:0x273d54,noNumber:true,sections:4,edge:[18.286,63.288,34.425,63.181],entry:.68}],
 [58444,41.954,56.25,-54.571,71,'Salon Mario Russo','hairdresser','332d29 262625 ffffff',{...heritage,street:'Park Plaza',edge:[41.954,54.687,56.25,54.529],sign:'M A R I O   R U S S O',entry:.302,clearance:1.226}],

 [58474,136.957,153.778,-11.863,220,'','lobby','4a3a2d 433322 fff4e9',{...hotel,entry:.574,door:2.278}],
 [58474,153.905,181.057,-11.782,200,'Four Seasons Hotel Boston','hotel','54402e 4a3627 f5d69a',{height:7.38,design:'seasons',cut:7.23,room:10.684}],
 [58474,181.224,198.35,-11.784,200,'','lobby','433328 343030 e6ccb9',{...hotel,entry:.34}],
 [58474,198.452,215.039,-11.833,200,'','lobby','34271f 34261e d7c49d',{...hotel,entry:.729}],
 [58474,215.166,232.366,-11.835,200,'Coterie','restaurant','392e29 362a25 ffeecc',{...hotel,entry:.784}],
 [58474,232.449,244.024,-11.828,200,'','restaurant','3c3028 382f2c fff5ea',{...hotel,entry:.39}],
 [58474,244.141,252.69,-16.01,200,'','restaurant','3b3028 362c25 fff0ef',{...hotel,tilt:.638,clearance:1.584}]
]

const TILT=-.0145
export const pianoRow=[
 [58186,32.262,41.023,-5.722,2,'Starbucks','cafe','17382c 1e332e f7f7ea',{tilt:-.091,height:4.426,sign:'STARBUCKS',canopy:0x163a2c,sill:.496,street:'Park Plaza',entry:.68,noNumber:true}],
 [58799,50.135,64.376,-5.822,162,'Steinert Hall','vacant','5b4a33 332b27 e9d2a7',{height:6.273,design:'steinert',tilt:TILT}],
 [58799,64.51,72.031,-5.679,158,'','vacant','282728 27272b e0d6c6',{tilt:TILT,height:3.854,hiddenSign:true,sill:.417}],
 [58799,72.22,89.209,-5.542,150,'Piano Row','lobby','767a79 2c213a fffefe',{tilt:TILT,height:5.758,sign:'emerson',small:'P I A N O   R O W',door:3.941,entry:.538,pitch:2.337}],
 [58799,89.253,102.084,-5.304,150,'The Max','cafe','67696a 34273d fffefe',{tilt:TILT,height:5.753,hiddenSign:true,entry:.187,pitch:2.21}],
 [58799,102.16,109.73,-4.351,140,'Shaking Crab','restaurant','332017 231619 f37631',{tilt:-.016,height:4.037,sign:'SHAKING  CRAB',sill:.531,entry:.716,blade:true,board:true}],
 [58799,109.92,117.161,-4.849,134,'Pick N’Roll Sushi','restaurant','303030 1b1c21 fff2d8',{height:4.13,sign:'PICK N’ROLL',small:'S U S H I',entry:.792,blade:true}],
 [58799,117.291,123.698,-6.002,130,'','vacant','423833 292527 f3ead6',{height:4.216,hiddenSign:true,entry:.783,sill:.386}],
 [58186,131.482,141.522,-4.941,122,'Emerson College Dining Center','cafe','403834 2f2438 f3ddec',{height:5.119,tilt:.027,sign:'Emerson College',small:'D I N I N G   C E N T E R',entry:.744,sill:.465}],
 [58186,141.68,147.897,-5.154,120,'Walker Building','lobby','413831 62544b ffe2c1',{height:5.152,tilt:.026,hiddenSign:true,door:2.116}],
 [58186,148.034,157.86,-4.672,114,'Emerson College Bookstore','books','392c25 321e40 f8eee1',{height:5.216,sign:'EMERSON  COLLEGE',small:'B O O K S T O R E',sill:.516,entry:.699,blade:true,canopy:0x3a2149}],
 [58186,157.949,165.111,-4.702,116,'Center Stage','cafe','483126 392248 f1e9d8',{height:5.214,sign:'CENTER  STAGE',entry:.313,board:true}],
 [58186,165.225,176.017,-4.668,106,'','lobby','65412c 58412e f7edc7',{height:5.819,hiddenSign:true,sill:.544,entry:.826}],
 [58186,176.129,186.77,-4.659,106,'Emerson Colonial Theatre','theatre','74492a 221418 eac17d',{height:6.139,design:'colonial',room:5.684}],
 [58186,186.901,197.892,-4.699,98,'','lobby','624433 4a2c22 f3d6ad',{height:5.819,hiddenSign:true,sill:.578,entry:.872}],
 [58186,198.047,202.829,-4.642,80,'','lobby','753e2e 3e2a21 e7cdac',{height:4.46,sign:'8 0',entry:.407,door:2.241}],
 [58186,202.928,212.655,-4.604,80,'El Jefe’s Taqueria','restaurant','462e21 792316 ffe68e',{height:4.457,sign:'EL JEFE’S',small:'T A Q U E R I A',entry:.369,board:true,pitch:1.615}],
 [58186,212.814,218.835,-4.571,80,'Little Building','lobby','56412f 2d2322 edd5a6',{height:5.664,hiddenSign:true,door:2.634}],
 [58186,218.962,230.518,-4.502,80,'Tatte Bakery & Cafe','bakery','302c29 242424 ffffff',{height:4.459,sign:'TATTE',small:'B A K E R Y   &   C A F E',entry:.397,blade:true,board:true,pitch:1.626}],
 [58186,227.234,230.546,-12.583,80,'Burg & Shaw','restaurant','262524 e6d6c3 b32914',{height:4.427,edge:[229.024,18.656,230.573,5.12],sign:'BURG & SHAW',pitch:1.736,entry:.262,blade:true,board:true}],

 [59267,250.395,256.8,-6.771,62,'Starbucks','cafe','343633 27302c fffefe',{height:4.581,tilt:-.031,sign:'S T A R B U C K S',entry:.624,board:true}],
 [59267,256.91,267.056,-6.462,62,'bb.q Chicken','restaurant','342426 b0202a fff8ec',{height:4.596,tilt:-.031,sign:'bb.q  CHICKEN',entry:.711,blade:true,canopy:0x752021}],
 [59267,267.202,272.717,-6.177,60,'Viva Karaoke','bar','282530 211834 f770bd',{height:4.577,tilt:-.031,sign:'VIVA',small:'K A R A O K E',door:1.883,tall:'VIVA',tallH:3.494}],
 [59261,277.986,290.024,-6.472,48,'','office','303030 333337 bfac8c',{height:4.397,tilt:-.026,hiddenSign:true,pitch:2.317}],
 [59261,290.288,302.18,-5.689,40,'40 Boylston','lobby','523729 2d2725 e9d2b1',{height:4.392,tilt:-.026,entry:.456,door:2.484,sign:'4 0   B O Y L S T O N'}],
 [59261,302.31,314.478,-5.346,40,'Downtown Convenience','convenience','393434 214757 f5f4ea',{height:4.379,tilt:-.026,entry:.35,sign:'DOWNTOWN   CONVENIENCE',blade:true,sill:.536}],
 [59261,314.591,322.671,-5.134,40,'','vacant','412b24 262222 f7ebdf',{height:4.392,tilt:-.026,hiddenSign:true}],
 [1672,333.208,351.848,-6.97,2,'Urban College of Boston','office','563731 853422 fae9cd',{height:4.711,tilt:.0558,sign:'URBAN   COLLEGE   OF   BOSTON',entry:.509,pitch:2.069,flat:true}],
 [1672,351.925,369.06,-7.988,2,'Chinatown Branch Library','books','392e2a 444446 fdf6e7',{height:4.764,tilt:.0558,entry:.713,sign:'B O S T O N   P U B L I C   L I B R A R Y',small:'C H I N A T O W N',flat:true,pitch:1.784}],
 [1672,369.169,388.813,-9.032,2,'China Trade Center','lobby','64231e 872a1e eac179',{height:4.714,tilt:.0558,sign:'C H I N A   T R A D E   C E N T E R',font:'serif',entry:.517,door:4.34,pitch:2.137,flat:true}],

 [59220,257.878,269.939,6.299,51,'','lobby','554138 453833 ecd9bb',{height:5.628,tilt:-.0479,pitch:2.931,hiddenSign:true,sill:.731}],
 [59220,270.031,278.621,6.811,51,'Grand Lodge of Massachusetts','lobby','60431f a99981 ffe9c7',{height:5.642,tilt:-.0479,door:3.828,hiddenSign:true}],
 [59220,278.72,292.131,7.322,51,'','lobby','494037 453831 eed7b1',{height:5.633,tilt:-.0479,pitch:2.693,hiddenSign:true,sill:.718}],
 [58233,297.432,310.072,8.867,31,'','lobby','474344 3e3937 ffe9ca',{height:4.836,tilt:-.034,hiddenSign:true,sill:.842}],
 [58233,310.153,338.532,9.951,31,'','lobby','4d4949 3e3937 e2ad83',{height:4.842,tilt:-.064,hiddenSign:true,sill:.924}],
 [58233,342.727,374.386,15.359,1,'','lobby','463a30 3c3430 e3b588',{height:5.233,tilt:-.229,hiddenSign:true,pitch:2.284}],
 [58233,374.522,390.017,20.87,631,'CVS Pharmacy','pharmacy','4c4845 e7ddd0 c52721',{height:5.218,tilt:-.229,street:'Washington Street',sign:'CVS pharmacy',entry:.782,pitch:1.874}]
]
