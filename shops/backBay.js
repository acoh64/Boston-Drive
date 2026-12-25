// Distances along Boylston, from the center of Dartmouth. North is the
// odd-numbered side. A doorway can be set back from the main street wall.
export const boylston={origin:[-192.8,434.4,176.2,-64.4],street:'Boylston Street'}
export const backBay=[
 // building, left and right limits in street coordinates, setback, number,
 // name, use, frame / sign / lettering, details
 [802,-179.52,-165.28,18.8,699,'Bank of America','bank','37434a fcfcf7 154c9d',{design:'exeter',sign:'BANK OF AMERICA',height:7.36,room:4.228}],
 [802,-165.28,-158.658,18.8,699,'','lobby','43535c 37434a efede7',{design:'exeter',height:7.36,room:4.34}],
 [802,-158.658,-146.06,18.8,699,'Boston Conservatory at Berklee','school','313d42 333a41 fff7ec',{design:'exeter',sign:'Boston Conservatory',small:'A T    B E R K L E E',height:7.36,room:4.26}],
 [802,-146.06,-131.9,18.8,699,'AT&T','phone','394048 323a41 f7fbfb',{design:'exeter',height:7.36,mark:'globe',room:4.26}],
 [58777,-131.69,-124.04,18.9,671,'Marathon Sports','sports','302e31 d6d5c2 211e22',{height:4.49,trim:0xe2d9b3,display:'marathon',noBoard:true,entry:.88,sideDoor:true,single:true,hiddenSign:true,sign:'MARATHON PLACE',room:4.67}],
 [58777,-124.01,-116.27,18.89,669,'CAVA','restaurant','25272b 3b4144 f1ede4',{height:4.48,trim:0xe7dfca,display:'cava',hiddenSign:true,noBoard:true,entry:.109,patio:0x404449,room:5.14}],
 [58777,-116.2,-109.07,18.81,665,'Sakabayashi Sushi Tavern','restaurant','393131 f1e7d0 212324',{height:3.68,signY:3.044,hiddenSign:true,valance:'SAKABAYASHI  •  SUSHI TAVERN',entry:.782,canopy:0x103b72,projection:2.146,single:true,lamp:true,room:4.986}],
 [58777,-109,-101.77,18.9,659,'Sweetgreen','restaurant','f5f3e6 69513b fffffb',{height:3.78,sign:'sweetgreen',trim:0xe3dfd2,patio:0xe6dcc8,plants:true}],
 [58777,-101.7,-97.54,18.94,655,'Charlesmark Hotel','hotel','272523 282728 cbc2a6',{height:3.91,sign:'CHARLESMARK',small:'H O T E L',tall:'HOTEL',canopy:0x262526}],
 [58777,-97.48,-87.54,18.91,653,'Cafe Landwer','cafe','292921 eaddc5 e0a927',{design:'landwer',height:3.913,room:5.624,patio:0xf4efdc,seat:0xae734e,terrace:4.903,openPatio:true}],
 [58777,-87.52,-79.68,18.87,647,'Blank Street Coffee','cafe','abc3ae b8cfba 1c342c',{height:3.49,sign:'BLANK STREET',small:'C O F F E E',blade:true,entry:.263,plants:true}],
 [58219,-170.34,-154.41,-16.74,700,'Newsfeed Café','cafe','293138 343c3e f2e6cd',{sign:'NEWSFEED  CAFÉ',height:4.57,entry:.18,flat:true}],
 // Copley Square opposite the fountain. Vacated units keep their old
 // storefront architecture but do not put a defunct brand on the map.
 [58468,11.74,27.25,19.41,607,'Citizens Bank','bank','367461 f9f9f6 177455',{sign:'Citizens',height:4.58,mark:'sun',blade:true}],
 [58468,27.31,35.04,19.36,607,'Bromer Booksellers','books','493625 312f2f e5c891',{sign:'B R O M E R',small:'B O O K S E L L E R S   •   U P S T A I R S',font:'serif',height:4.59,entry:.49,lobby:true}],
 [58468,35.15,58.61,19.27,587,'CVS Pharmacy','pharmacy','383b3b e7dfd0 c72426',{sign:'♥  CVS pharmacy',height:4.61,blade:true,entry:.28}],
 [58468,58.74,71.67,18.22,581,'','vacant','3e433e e9e4db 695c47',{sign:'',font:'serif',height:4.49,entry:.5,noNumber:true}],
 [58468,71.82,86.92,18.2,575,'','lobby','51483f 3f3832 e5dbcd',{sign:'575    B O Y L S T O N',font:'serif',height:4.47,entry:.5,lamp:true}],
 [58468,87.06,93.57,16.52,569,'Chick-fil-A','fast_food','23262a f6f4ef c7192b',{font:'script',height:4.98,entry:.196,patio:0xad1f2e,room:5.29}],
 [58468,93.75,100.65,18.17,565,"All’Antico Vinaio",'restaurant','351c1c 941d20 f7d580',{sign:"All’Antico Vinaio",small:'F I R E N Z E    •    1 9 9 1',font:'serif',height:4.3,canopy:0x922123,queue:8,blade:true}],
 [58468,100.73,108.36,18.2,563,'Clarendon Wine','wine','35352f 322e26 dab67b',{sign:'CLARENDON WINE',height:4.29,font:'serif',blade:true}],
 [58468,108.43,115.81,18.14,557,'DIG','fast_food','454542 f5eee1 2d3534',{height:4.35,blade:true,entry:.672}],
 [58468,115.97,123.32,17.62,553,'Chipotle','fast_food','38322c 4b3127 f1ede3',{sign:'CHIPOTLE',height:4.18,mark:'pepper'}],
 [58468,123.48,131.19,17.68,551,"Wendy’s",'fast_food','433839 c52430 ffffff',{font:'script',height:4.1,blade:true}],
 [58468,131.42,137.71,18.55,545,'Yamato II','restaurant','392825 242225 f4efe7',{sign:'YAMATO II',small:'J A P A N E S E    R E S T A U R A N T',font:'serif',height:4.02,canopy:0x65392f}],
 [58468,137.76,148.19,18.55,545,'Smashburger','restaurant','252526 282728 f6f3e9',{sign:'SMASHBURGER',height:4.01,blade:true,canopy:0x9a2020}],
 [58468,148.27,154.63,18.56,545,'GNC','shop','404148 ffffff c62529',{height:4.01}],
 [58468,154.73,164.31,18.57,535,'Finagle A Bagel','bakery','2e474d 305660 f4dfac',{font:'serif',height:3.97,canopy:0x20464f,entry:.268,lamp:true}],
 [58468,164.52,168.59,16.16,535,'','lobby','3f4241 414642 e4d3ac',{sign:'5 3 5',height:3.37}],
 [58468,168.72,177.86,18.5,535,'TD Bank','bank','306055 00834e f7f8f1',{height:3.99,blade:true}],
 // Fairfield to Exeter, north side.
 [54635,-378.42,-365.46,17.45,795,'','vacant','353734 393632 d6c1a5',{height:4.709,sign:'',lobby:true,door:1.811}],
 [54549,-365.28,-348.92,15.614,793,"Abe & Louie’s",'restaurant','402b23 201e1c e8be75',{height:4.448,sign:'ABE & LOUIE’S',small:'B O S T O N     •     S T E A K H O U S E',font:'serif',canopy:0x1d303e,stripe:0xeee7d1,sections:3,entry:.87,sill:.692,door:1.82,metal:0xb59a6d,patio:true,plants:true,lamp:true,terrace:2.896,flowers:0x292221}],
 [54549,-348.74,-340.77,17.214,777,'First Watch','cafe','302e2b 313430 f5ead6',{height:4.509,sign:'FIRST WATCH',small:'T H E    D A Y T I M E    C A F E',entry:.257,door:1.86,sill:.137,plants:true}],
 [54549,-340.71,-332.76,17.187,777,'Swingers','bar','2c3432 123e31 fce9a4',{height:4.509,small:'T H E   C R A Z Y   G O L F   C L U B',font:'script',entry:.724,door:1.863,blade:true,board:true}],
 [54549,-332.55,-322.22,15.529,761,'Atlantic Fish','restaurant','532e24 21374a ead586',{height:4.417,sign:'ATLANTIC FISH',font:'serif',trim:0xdfcfaa,canopy:0x0b5487,sections:2,entry:.162,metal:0x9f875a,patio:true,terrace:3.49,plants:true,flowers:0x1f3c54,lamp:true}],
 [54605,-321.993,-313.585,17.455,755,"Raising Cane’s",'fast_food','28262a 262628 f8e6cf',{height:4.03,entry:.203,sign:'RAISING CANE’S',small:'C H I C K E N    F I N G E R S',blade:true,patio:true,terrace:2.491}],
 [54605,-313.533,-310.31,17.45,755,'','lobby','25262a 262625 c4ac80',{height:4.03,sign:'7 5 5',font:'serif'}],
 [54605,-310.238,-303.318,17.45,755,'','vacant','272729 292729 daccb3',{height:4.03,door:1.68,noNumber:true}],
 [54605,-303.272,-290.783,17.43,745,'','vacant','492d22 4e3223 d7ab75',{height:4.007,replaceHeight:22.469,clearance:2.26,entry:.34,noNumber:true,sill:.588}],
 [54605,-290.64,-275.425,16.323,745,'Verizon','phone','262628 222226 fefefe',{height:4.593,sign:'verizon',tilt:.012,pitch:2.04,entry:.716,room:6.438}],
 [54605,-275.363,-270.529,16.201,745,'','lobby','8b6545 806749 e7c584',{height:4.566,sign:'745',door:1.934,font:'serif',lamp:true}],
 [54605,-270.493,-255.178,16.087,745,'','phone','28282a 222226 fefefe',{height:4.594,sign:'verizon',tilt:.013,pitch:2.04,noNumber:true,entry:.214,room:6.438}],
 [54605,-254.942,-248.113,17.103,729,'PNC Bank','bank','2b3037 093453 ffffff',{height:4.19,sign:'PNC BANK',blade:true,side:-1}],
 [54605,-248.05,-240.742,16.615,729,'','bank','2b3037 093453 ffffff',{height:4.19,sign:'PNC',noNumber:true,entry:.76}],
 [54605,-240.605,-233.3,17.169,725,'Typhoon Asian Bistro','restaurant','3b2520 1c1d20 e44033',{height:3.974,sign:'TYPHOON',small:'A S I A N    B I S T R O',entry:.285,canopy:0x241e20,lamp:true,patio:0x983c38,blade:true}],
 [54605,-233.195,-226.168,17.143,717,'The Wild Duck Market Place','wine','383339 241f23 f8dc8c',{height:3.94,sign:'MARKET PLACE',font:'script',entry:.706,canopy:0x313033}],
 [54605,-226.047,-218.606,17.17,715,'Dunkin’','fast_food','979481 989685 f86d1c',{height:4.11,design:'backCoffee',room:12.388,cut:3.571}],
 [54605,-218.432,-213.909,16.447,711,'G2O Spa + Salon','beauty','2c3335 3d4040 f5eddf',{height:4.599,lobby:true,sign:'G2O',small:'S P A  +  S A L O N',door:1.893}],
 [54605,-213.844,-197.186,16.437,711,'Capital One Café','cafe','323b3a 243441 f5f0e3',{height:4.6,entry:.827,sign:'Capital One Café',font:'script',pitch:2.15,plants:true,patio:0xab2a2a,blade:true}],
 // Prudential Center and the Lenox, south side (right-to-left).
 [59623,-207.017,-197.406,-10.617,704,'Lindt Chocolate Shop','gift','34231d 472d1c ffdf9d',{height:4.917,sign:'Lindt',font:'script',small:'S W I S S    C H O C O L A T I E R',sill:.39,blade:true}],
 [59623,-213.123,-207.058,-10.654,710,'The Lenox Hotel','hotel','3b2d22 352e25 f6deaf',{height:4.91,sign:'THE LENOX',font:'serif',lamp:true,door:2.22,canopy:0x37302a,projection:2.07,plants:true}],
 [59623,-226.111,-213.177,-10.65,710,"Sweeney’s",'pub','253629 213625 e9cf87',{sign:'S W E E N E Y ’ S',small:'I R I S H    P U B',font:'serif',border:true,height:4.921,canopy:0x2e4636,sections:3,entry:.803,sill:.742,lamp:true,blade:true,board:true}],
 [58089,-288.338,-232.483,-12.294,760,"Dick’s House of Sport",'sports','22272b 181f21 ffffff',{height:13.436,cut:12.662,room:8.67,clearance:2.317,design:'field'}],
 [58089,-328.523,-311.32,-13.077,772,'Citizens Bank','bank','425952 eceeea 16784d',{height:5.265,sign:'Citizens',mark:'sun',tilt:.019,entry:.466}],
 [58089,-339.087,-328.721,-11.998,774,"Ramsay’s Kitchen",'restaurant','332927 242120 f3e9cf',{height:5.179,sign:'R A M S A Y ’ S   K I T C H E N',small:'B Y    G O R D O N    R A M S A Y',entry:.686,trim:0xb59768,canopy:0x282321,plants:true,blade:true,side:-1}],
 [58089,-351.398,-339.278,-13.226,774,'','restaurant','483733 231d1d efe6d4',{height:5.205,sign:'',noNumber:true,canopy:0x282321,sections:3,pitch:1.294}],
 [58089,-362.112,-351.554,-11.961,776,'','lobby','504639 383230 e6c788',{height:5.284,sign:'',noNumber:true,plants:true}],
 [58089,-383.945,-362.279,-13.145,776,'Mandarin Oriental','hotel','423830 362b26 ecdab0',{height:6.207,sign:'M A N D A R I N   O R I E N T A L',small:'B O S T O N',font:'serif',entry:.54,door:2.68,pitch:2,plants:true,noBoard:true}],
 [58089,-396.621,-384.041,-12.391,776,'','lobby','534738 3d342d ecdcc2',{height:5.251,noNumber:true,clearance:1.456,tilt:.018}],
 [58089,-405.771,-396.824,-11.78,'776C','La Maison du Chocolat','gift','473731 39241f ffe9d1',{height:5.134,sign:'LA MAISON DU CHOCOLAT',small:'P A R I S',font:'serif',blade:true,plants:true}],
 [58089,-416.225,-405.823,-11.78,'776B','Frette','boutique','272426 232127 eef1ea',{height:5.118,sign:'F R E T T E',sill:.218,entry:.319,canopy:0x292327}],
 [58089,-430.791,-416.302,-11.79,776,'','lobby','3c3730 39312c edddc1',{height:5.19,sign:'',noNumber:true}],
 [58089,-442.919,-431.064,-13.041,800,'','garage','2b3135 18334a f0f3f0',{height:5.214,design:'serviceBay',room:13.151,cut:4.481}],
 [58089,-450.923,-443.285,-11.839,800,'Chase','bank','636568 8999a9 fdfcfb',{height:4.697,design:'chase',tilt:.021}],
 [58089,-458.454,-451.002,-12.101,800,'','bank','636568 8999a9 fdfcfb',{height:4.697,design:'chaseBay',tilt:.026}],
 [58089,-472.268,-460.867,-16.769,800,'Prudential Center','mall','324345 273d3b f6f6ee',{design:'arcade',cut:11.331,clearance:4.22,room:24.98,height:12.183}],
 [58089,-489.412,-480.229,-31.376,888,"Del Frisco’s Double Eagle Steakhouse",'restaurant','202923 202326 fffbe7',{height:5.614,sign:"Del Frisco’s",font:'script',small:'D O U B L E   E A G L E   S T E A K H O U S E',plants:true}],
 [58089,-498.52,-489.49,-31.38,888,'Tesla','cars','212629 202424 f5fbfa',{height:5.58,sign:'T E S L A',entry:.239,room:6.68,pitch:2.619,design:'carshop'}],
 [58089,-507.121,-498.611,-31.384,888,'','clothes','242c2e 212626 ecebe8',{height:5.546,sign:'',noNumber:true}],
 [58089,-516.256,-507.212,-31.391,888,'','lobby','292f31 22292a e8ebe8',{height:5.611,sign:'8 8 8',door:2.681}],
 // The corresponding north sidewalk.
 [60573,-549.265,-533.053,13.86,885,'Santander Bank','bank','272829 d02829 fef7f0',{height:3.919,sign:'Santander',entry:.194,blade:true}],
 [58547,-530.481,-517.192,17.468,867,'Back Bay Social','pub','272420 26201c f2d6ab',{height:4.016,sign:'BACK BAY SOCIAL',font:'serif',entry:.848,patio:0x2c2923,canopy:0x2d2b29,plants:true,blade:true}],
 [58547,-516.914,-501.624,17.438,855,'T-Mobile','phone','262829 242426 f53586',{height:4.329,pitch:1.97,blade:true}],
 [58547,-501.333,-490.374,18.282,855,'','lobby','424851 252c31 f3e9cd',{height:7.576,sign:'8 5 5',entry:.485,tilt:.03,door:2.431,pitch:2.032}],
 [58547,-490.121,-474.66,17.498,855,'Bank of America','bank','262a34 173970 f0f4ef',{height:4.312,sign:'BANK OF AMERICA',entry:.409,blade:true}],
 [58547,-474.453,-458.788,13.369,841,'Walgreens','pharmacy','303131 f0eee3 c42122',{height:4.77,font:'script',sill:.689,entry:.216,blade:true}],
 [58547,-458.509,-442.882,17.216,827,'Sir Speedy','print','30302e 382e29 fbd674',{height:4.021,sign:'Sir Speedy',small:'P R I N T   •   S I G N S   •   M A R K E T I N G',entry:.719,canopy:0x282625,tilt:-.014}],
 [58547,-442.609,-426.015,19.813,815,'Apple Boylston Street','electronics','bcbab9 dfe6e9 ffffff',{design:'glass',height:15.491,cut:15.369,room:12.517}],
 [58547,-425.763,-416.611,16.837,811,'Mattress Firm','furniture','2e3033 e8e9e6 c02828',{height:4.064,sign:'MATTRESS FIRM',pitch:2.297,entry:.714}],
 [58547,-416.471,-412.387,17.474,801,'Turnstyle','fitness','272524 292724 d9d0c0',{height:4.139,sign:'TURNSTYLE',lobby:true,door:1.302,blade:true}],
 [58547,-412.189,-403.59,15.846,801,'','lobby','2d3033 242126 f8e7cf',{height:4.153,sign:'8 0 1   B O Y L S T O N'}],
 // Hereford, the Hynes and Berklee
 [58089,-553.113,-537.147,-15.419,900,'Rochambeau','restaurant','272927 20231f f9e9c1',{height:4.421,sign:'R O C H A M B E A U',font:'serif',canopy:0x7e2422,plants:true,patio:0xedece2,entry:.827}],
 [58089,-580.293,-553.492,-9.773,900,'Hynes Convention Center','conference','1c2626 252823 e4d2b2',{design:'hynes',height:13.948,cut:13.217,room:11.372}],
 [58089,-706.803,-680.527,-15.128,900,'The Capital Grille','restaurant','291f1b 29201e e5c58a',{height:5.938,sign:'T H E    C A P I T A L    G R I L L E',font:'serif',entry:.257,sill:.842,patio:0x202220,plants:true,sections:5,canopy:0x282122,lamp:true}],
 [58647,-580.598,-569.472,12.764,899,'Free People','clothes','bea27f e2d9c6 272724',{height:4.419,sign:'Free People',font:'script',entry:.322,sill:.119,plants:true}],
 [58647,-590.071,-580.694,12.766,899,"Trader Joe’s",'grocery','3c352e e7deca af2320',{height:4.448,sign:'TRADER JOE’S',font:'serif',entry:.727,door:1.832,blade:true,board:true}],
 [58647,-598.046,-590.258,13.867,903,'Zhu','restaurant','352d26 231d1c d7b282',{height:3.933,clearance:1.862,sign:'Z H U',canopy:0x262222,trim:0x4d4030,sill:.454,entry:.417,blade:true}],
 [58647,-605.675,-598.167,14.406,909,'Dani’s Queer Bar','bar','403132 733c60 f9c69e',{height:4.097,replaceHeight:16.726,clearance:1.893,sign:'DANI’S',small:'Q U E E R    B A R',entry:.208,canopy:0x5c3246,lamp:true,blade:true}],
 [58647,-613.036,-605.746,13.952,911,'A.T. O’Keeffe’s','pub','244839 254336 f4d392',{height:4.127,replaceHeight:16.756,clearance:1.82,sign:'A.T. O’KEEFFE’S',small:'P R O V I S I O N S    &    P U B',font:'serif',entry:.738,sill:.71,canopy:0x203725,lamp:true,blade:true,board:true}],
 [58647,-628.029,-613.127,12.434,921,'David Friend Recital Hall','theatre','33312e 201f1f f2e9d1',{height:4.173,sign:'B E R K L E E',small:'DAVID FRIEND RECITAL HALL',entry:.413,tall:'BERKLEE',lobby:true,door:2.754}],
 [58647,-664.113,-636.103,14.968,939,'','lobby','262c2c 212527 f4f2e6',{height:4.548,tilt:.007,sign:'B E R K L E E    C O L L E G E    O F    M U S I C',door:2.615,entry:.307,pitch:2.19}],
 [58647,-684.527,-664.21,15.122,939,'The Red Room at Cafe 939','theatre','252529 952630 f9f2db',{height:4.574,tilt:.008,sign:'THE  RED  ROOM',small:'A T   C A F E   9 3 9',entry:.685,blade:true,lobby:true}],
 [59657,-722.209,-703.318,13.509,941,'Engine 33 & Ladder 15','fire_station','a14832 563837 e1c298',{design:'engine',height:5.912,cut:5.656,room:10.948}],
 [59657,-736.013,-722.356,13.339,951,'Boston Architectural College','college','49352a 3e342b e5d595',{design:'station',height:5.737,cut:4.785,room:4.211}],
 [59657,-746.557,-738.773,13.643,955,'Dillon’s','pub','2b2823 222022 eee7da',{height:4.117,sign:'DILLON’S',font:'serif',canopy:0x222124,valance:'DILLON’S    RESTAURANT AND BAR',entry:.247,sill:.746,lamp:true}],
 // Across Mass Ave, the Berklee block. The small restaurants share walls
 // and the upstairs windows run continuously across several addresses.
 [58729,-937.141,-928.024,-16.561,1076,'Amelia’s Taqueria','fast_food','372623 7a3525 f7d176',{height:3.984,sign:'AMELIA’S',small:'TAQUERIA',entry:.747,canopy:0x9e3824,tilt:-.041}],
 [58729,-943.454,-937.321,-15.135,1080,'Don’t Tell Aunty','restaurant','312626 17544b ffdca7',{height:4.031,sign:'Don’t Tell Aunty',font:'script',entry:.293,blade:true}],
 [58729,-951.076,-943.534,-14.994,1084,'Taco Bell','fast_food','2c292d 29262d f5f0e8',{height:4.174,sign:'TACO BELL',blade:true,entry:.796,trim:0x633c80}],
 [58729,-956.256,-951.138,-15.058,1084,'T-Mobile','phone','342b2e 1f2022 ef2787',{height:4.173,entry:.672}],
 [58729,-962.286,-956.413,-15.884,1088,'','lobby','382a23 302920 dfd2ad',{height:3.812,sign:'1088',font:'serif',tilt:.075}],
 [58729,-975.432,-962.696,-14.711,1090,'Berklee Bookstore','books','363637 c51e32 fffff7',{height:3.964,sign:'Berklee',small:'C O L L E G E    O F    M U S I C    B O O K S T O R E',entry:.263,blade:true,board:true}],
 [58729,-982.522,-975.596,-15.122,1096,'Pavement Coffeehouse','cafe','2d2a27 262723 f8e9cd',{height:3.744,sign:'PAVEMENT',small:'C O F F E E H O U S E',entry:.184,board:true}],
 [58729,-990.519,-982.557,-15.166,1100,'Boston Burger Company','restaurant','30251e 44251b e68639',{height:3.764,sign:'BOSTON BURGER CO.',font:'condensed',entry:.747,blade:true,lamp:true,canopy:0x2b1e19}],
 [58729,-995.782,-990.587,-15.251,1106,'J.P. Licks','ice_cream','212225 f4e9d5 272525',{height:3.766,sign:'J.P. LICKS',font:'serif',entry:.315,board:true,blade:true}],
 [58729,-1000.439,-995.824,-15.262,1110,'Tori Japan','restaurant','231d1b 792628 fef2ce',{height:3.749,sign:'TORI JAPAN',entry:.239}],
 [58729,-1005.916,-1000.522,-15.322,1112,'Achilito’s Taqueria','fast_food','49372b a62c26 f6e658',{height:3.783,sign:'Achilito’s',small:'T A Q U E R I A',font:'script',entry:.682}],
 [58729,-1014.524,-1005.987,-15.366,1116,'The Bebop','pub','40332a 3c2d23 eccb8d',{height:3.765,sign:'T H E   B E B O P',font:'serif',entry:.814,sill:.592,canopy:0x29251f,lamp:true,blade:true,board:true}],
 [58729,-1020.092,-1014.635,-15.438,1122,'Tropical Smoothie Cafe','cafe','333530 ead8bb 22806b',{height:3.762,sign:'TROPICAL SMOOTHIE',small:'C A F É',entry:.62}],
 [58729,-1026.272,-1020.281,-15.211,1124,"Shah’s Halal Food",'fast_food','24433d 1c5944 fceac0',{height:4.237,sign:"SHAH’S HALAL",entry:.736,blade:true}],
 [58729,-1030.802,-1026.364,-15.266,1130,'Symphony Mart','convenience','342a24 762827 eadd93',{height:4.233,sign:'SYMPHONY MART',entry:.318}],
 [58729,-1042.625,-1030.902,-25.877,1130,'','market','423833 8f2a25 efe5ce',{height:4.157,edge:[-1030.936,15.809,-1036.413,24.778],sign:'S Y M P H O N Y    M A R T',unlisted:true}],
 [58668,-1073.66,-1051.433,-13.21,1140,'Oliver Colvin Recital Hall','theatre','242627 222426 ffeedd',{design:'berk',height:4.052,sign:'OLIVER  COLVIN  RECITAL  HALL',entry:.711,door:2.31,lobby:true,replaceHeight:4.3}],
 [58668,-1091.403,-1073.87,-13.201,1140,'Berklee College of Music','college','29292a 292827 ffeedd',{design:'berk',height:4.015,sign:'B e r k l e e',small:'1 1 4 0    B O Y L S T O N    S T',door:3.991,lobby:true,lamp:true}],
 [58668,-1118.318,-1091.482,-14.136,1140,'Lawrence & Alma Berk Recital Hall','theatre','322f2d 231f1f e6dbcd',{design:'berk',height:4.075,sign:'L A W R E N C E   &   A L M A   B E R K   R E C I T A L   H A L L',lobby:true,entry:.229,door:1.917,clearance:1.831}],
 [58489,-893.778,-875.05,-10.872,130,'Berklee Ensemble Building','college','222426 222528 eedec0',{street:'Massachusetts Avenue',design:'ensemble',height:9.037,cut:8.984,tilt:-.017}],
 [58489,-898.89,-896.644,-32.01,136,'Berklee Performance Center','theatre','2d2824 1e2020 fffff6',{street:'Massachusetts Avenue',edge:[-898.999,31.863,-898.991,48.636],design:'concert',height:6.264,cut:6.173,sign:'BERKLEE',small:'P E R F O R M A N C E   C E N T E R',lobby:true,door:4.837,pitch:1.416,blade:true}],
 [64195,-840.402,-825.171,35.509,'','Hynes Convention Center • Boylston entrance','station','333635 165d44 ffffff',{edge:[-825.08,-32.029,-821.557,-39.718],design:'annex',height:3.954,sign:'Hynes Convention Center',entry:.584,door:2.824}],
 [58620,-898.61,-895.433,63.167,100,'Hynes Convention Center • Green Line','station','313431 136043 ffffff',{street:'Massachusetts Avenue',edge:[-898.697,-69.25,-898.693,-62.811],design:'hynesT',height:4.216,sign:'Hynes Convention Center',door:4.761,entry:.47,pitch:1.06}],
 [54504,-998.211,-983.289,20.014,1001,'','lobby','22221f 403932 d6c399',{tilt:-.027,height:5.124,sign:'P A R K I N G    ·    1 0 0 1',door:3.139}],
 [54504,-982.643,-973.598,17.175,1001,'','lobby','242727 302e2a f8e8ba',{height:5.157,sign:'L Y R I K',door:2.54}],
 [54504,-973.367,-960.665,17.177,1001,'Lyrik Back Bay','office','272c2a 34332e ffefd0',{height:5.197,sign:'1 0 0 1     B O Y L S T O N',door:4.035,lobby:true}],
 [54504,-960.51,-949.929,17.181,1001,'','restaurant','2f312c 312f2a f9edcc',{height:5.146,sign:'E S T I A T O R I O',lamp:true,plants:true,unlisted:true}],
 [54504,-949.804,-933.867,17.132,1001,'Avra Estiatorio','restaurant','3b3428 292c27 fffffd',{height:5.158,sign:'A  V  R  A',font:'serif',entry:.723,pitch:2.55,sill:.135,canopy:0xebe5d7,lamp:true,plants:true}],
 [54504,-933.67,-930.509,25.199,1001,'','restaurant','413b31 2a2b24 f5eedf',{height:5.162,sign:'A V R A',edge:[-930.437,-21.343,-930.465,-35.876],font:'serif',patio:0xefe7d3,plants:true}],
 [54504,-946.11,-935.615,40.425,1001,'George Howell Coffee','cafe','242722 2a2d29 f8ece9',{edge:[-935.265,-37.102,-935.249,-47.922],height:5.226,sign:'george howell coffee',board:true,patio:true}],
 [54504,-942.661,-936.804,51.3,1001,'Van Leeuwen Ice Cream','ice_cream','4d4336 f7dd82 322627',{edge:[-936.822,-49.414,-943.862,-55.193],height:5.215,sign:'Van Leeuwen',font:'script',entry:.197,board:true}],
 [54504,-957.663,-944.104,60.112,400,'Rivian','car','33312d 2d302d f6f1e8',{street:'Newbury Street',edge:[-943.967,-55.233,-957.952,-66.612],height:5.145,sign:'R  I  V  I  A  N',sill:.082,design:'carshop',room:6.582,door:2.814,entry:.318,lobby:true}],
 [54504,-952.785,-936.721,76.644,400,'Pink Carrot','cafe','c58e73 e7af9f 8e3b2a',{street:'Newbury Street',edge:[-952.716,-74.35,-936.823,-78.29],height:5.192,sign:'pink carrot',font:'serif',plants:true}],
 [61132,-1011.163,-1005.468,17.725,1085,'','lobby','312621 332823 ddcb97',{height:3.91,sign:'1 0 8 5',font:'serif',lamp:true,entry:.5}],
 [60680,-1028.209,-1021.845,18.613,1089,'','lobby','2c2725 342522 e3cbaa',{height:4.213,sign:'1 0 8 9   —   1 0 9 1',font:'serif',lamp:true,plants:true}],
]

// Profile coordinates relative to each frontage. Only the ground-level
// projections should block the car or a pedestrian. The survey footprints
// still supply the roof outline and the map keys.
export const landwerBay=[[-4.63,.202],[-4.01,.202],[-3.321,1.012],[1.367,1.012],[2.098,.202],[2.432,.202]]
export const lobbyDrum={center:-.621,z:-.446,radius:1.158}

export function approachLots(buildings){
 const [X,Z,u,v]=boylston.origin,c=u/Math.hypot(u,v),s=v/Math.hypot(u,v)
 const world=([x,z])=>[X+c*x-s*z,Z+s*x+c*z]
 function relative(row,profile){
  const [,a,b,d]=row
  return profile.map(([x,z])=>world([(a+b)/2+x,z-d]))
 }
 const exeter=buildings[802]
 if(exeter?.p.length===29&&exeter.p[0][0]===-339.3&&exeter.p[0][1]===466.1){
  exeter.handBuilt=true
  const row=backBay.find(q=>q[0]===802&&q[6]==='lobby')
  const {center,z,radius}=lobbyDrum
  const drum=Array.from({length:16},(_,i)=>{
   const angle=i*Math.PI/8
   return [center+radius*Math.cos(angle),z+radius*Math.sin(angle)]
  })
  exeter.footprints=[
   [[-180.72,-44.88],[-176.42,-44.88],[-176.42,-23.96],[-131.9,-23.96],
    [-131.9,-18.8],[-179.52,-18.8],[-180.72,-20]].map(world),
   relative(row,drum)
  ]
 }
 const row=backBay.find(q=>q[8]?.design==='landwer'),cafe=buildings[row[0]]
 if(cafe?.p.length===65&&cafe.p[0][0]===-274&&cafe.p[0][1]===444){
  const bay=[[landwerBay[0][0],-.105],...landwerBay,[landwerBay.at(-1)[0],-.105]]
  cafe.footprints=[cafe.p,relative(row,bay)]
 }
}
