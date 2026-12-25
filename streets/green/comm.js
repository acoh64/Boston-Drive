const comm='Commonwealth Avenue'
const retail={height:4.473,transom:2.817,trim:0x968476}
const village={height:4.957,transom:2.899,trim:0xbdabab,room:5.56}
const music={height:4.206,trim:0x733e2f}
export function westRows(row){
 // South sidewalk, Amory to Pleasant. The bookstore is 910, and the
 // pharmacy is on the St Paul corner, not a second time at Pleasant.
 row(58378,14,15,comm,0,[
  [31.37,860,'Target','department_store','353939 e5dcd0 c61220',{sign:'',entry:.325,pitch:2.49,door:2.916,height:5.17,room:6.9}],
  [46.34,872,'Taco Bell Cantina','fast_food','2e2c33 201f27 f5f4ef',{sign:'TACO BELL',small:'C  A  N  T  I  N  A',entry:.662,blade:true}],
  [62.389,876,'Chipotle','fast_food','3a3433 642019 f8ebd7',{sign:'CHIPOTLE',small:'M E X I C A N    G R I L L',entry:.25,canopy:0x672e20}],
  [0,880,'Chase','bank','3f4548 004c89 ffffff',{sign:'C H A S E',entry:.692,pitch:2.42}]
 ],retail)
 row(58473,8,9,comm,0,[
  [12.891,888,'','lobby','262929 454945 f2e5d2',{sign:'8 8 8',noNumber:true}],
  [30.39,888,'OTTO Pizza','restaurant','38322b e7ddce af2723',{sign:'OTTO',entry:.273,blade:true,canopy:0x2e2927,board:true}],
  [0,888,'Life Alive','cafe','415648 395541 f7eccc',{sign:'Life Alive',font:'script',small:'O R G A N I C   C A F E',entry:.542,pitch:2.421,canopy:0x9b6544,plants:true,board:true,lamp:true,height:4.82}]
 ],{...retail,height:3.87})
 row(58210,3,4,comm,0,[
  [0,900,'CVS Pharmacy','pharmacy','3d4247 dacea8 bd1e2e',{sign:'♥ CVS pharmacy',entry:.324,pitch:2.421,door:2.8,blade:true,bladeText:'CVS'}]
 ],village)
 row(59751,2,3,comm,0,[
  [0,910,'Boston University Campus Store','books','342f30 962634 fff6e5',{sign:'BOSTON UNIVERSITY',small:'C A M P U S   S T O R E',entry:.513,font:'serif',blade:true,bladeText:'BU',verticalColor:0xc7283e,door:2.32}]
 ],village)
 row(59217,1,2,comm,.08,[
  [14.768,916,'Sunset Cantina','restaurant','36383c 6e2119 ffae42',{sign:'SUNSET',small:'C A N T I N A',font:'condensed',entry:.25,canopy:0x491f1b,board:true,lamp:true}],
  [0,920,'GymIt','fitness_centre','2e3439 272e34 f99b37',{sign:'gymIt',entry:.386,door:1.244}]
 ],retail)
 row(59217,3,4,comm,0,[[0,920,'','fitness_centre','3c4345 232a2c eb9033',{sign:'920',noNumber:true}]],retail)
 row(59217,5,6,comm,0,[[0,930,'Metro Credit Union','bank','323c44 134a76 f4f3ec',{sign:'METRO',small:'CREDIT UNION',entry:.75}]],retail)
 // Paradise and the narrow passage to the Playwrights’ theatre.
 row(58372,1,2,comm,.127,[
  [20.907,973,'Gopchang Story','restaurant','282825 272725 f3e6c3',{sign:'GOPCHANG STORY',small:'KOREAN BBQ',font:'serif',canopy:0x323232,entry:.632,board:true}],
  [36.742,967,'Paradise Rock Club','pub','1d2224 191b20 eef4ec',{sign:'PARADISE',entry:.52,door:2.644,lamp:true,hiddenSign:true,room:5.61}],
  [53.688,965,'Goodwill','charity','353942 034b9b fffff7',{entry:.786,canopy:0x1a488d,sign:'goodwill'}],
  [66.832,961,'Boston Halal','restaurant','204338 1e4140 f4db85',{sign:'BOSTON HALAL',entry:.31,board:true}],
  [73.622,957,'City Smoke Shop','tobacco','262523 28272a f5e6ce',{sign:'CITY',small:'SMOKE SHOP',entry:.59}],
  [0,957,"El Jefe’s Taqueria",'fast_food','343330 f0c575 9d3423',{sign:'EL JEFE’S',small:'TAQUERIA',entry:.725,blade:true,bladeText:'EL JEFE’S'}]
 ],music)
 row(58372,3,4,comm,.021,[
  [0,949,"Boston Playwrights’ Theatre",'theatre','292926 871820 fff7ed',{sign:'B • P • T',entry:.5,room:2.797}]
 ],music)
 row(58372,5,6,comm,0,[
  [0,949,"Raising Cane’s",'fast_food','342d2a b71f25 fff7e0',{sign:'Raising Cane’s',small:'C H I C K E N   F I N G E R S',font:'script',entry:.767,canopy:0x3b2922,lamp:true}]
 ],music)
 row(58183,14,15,'Huntington Avenue',0,[[0,465,'Museum of Fine Arts','museum','b9aea0 b5a291 3b3531',{flat:true,fixedSite:true}]])
 // Activate a map/search entry for each public university entrance.
 // Glasswork and lettering come from the dedicated building meshes.
 for(const [id,i,j,n,name] of [[58169,27,30,925,'Agganis Arena'],[58169,51,55,915,'BU Fitness & Recreation Center'],[58312,6,7,855,'BU College of Fine Arts'],[58312,2,3,871,'BU College of General Studies'],[58392,20,21,881,'BU Student Health Services']]){
  row(id,i,j,comm,0,[[0,n,name,'lobby','434953 c12428 ffffff',{flat:true,fixedSite:true}]])
 }
}
