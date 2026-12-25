// Source IDs refer to OSM nodes, ways and relations. Rows describe the
// *open* pump roofs separately from the enclosed parts of these parcels.
// [east, south, angle of the cross-aisle axis from east in degrees,
//  width, lane length, island count, optional dispensers per island].
// Negative counts denote an uncovered island. Kiosks sharing a survey
// mesh with the canopy have their own ground-floor outline in metres.
function lot(id,brand,address,roofs,pads,store,name=brand){
 return {id,brand,address,roofs:Array.isArray(roofs)?roofs:roofs?[roofs]:[],pads,store,name}
}
const garage=(id,label)=>({id,label,service:true})
const market=(id,label)=>({id,label})
const kiosk=(box,label,service=false)=>({box,label,service})
export const lots=[
 lot('n345423100','Sunoco','254 Broadway',28982,[[-1294.01,-4074.14,-57.13,6.95,9.45,1]],garage(28983,'Auto Service')),
 lot('n356119414','Mobil','2615 Massachusetts Avenue',0,[
  [-4975.5,-5237.26,32.45,12.61,6.93,2],[-4974.7,-5219.81,-59.87,13.31,7.28,2]
 ],market(75792,'Mobil Mart')),
 lot('n945798666','Cumberland Farms','701 Somerville Avenue',22384,[
  [-3207.96,-3550.88,47.68,7.47,7.26,1],[-3196.35,-3538.25,47.68,8.7,7.53,1]
 ],kiosk([-3204.05,-3542.25,47.68,7.3,10.94],'Cumberland Farms')),
 lot('n1107057571','Belmont Street Gas','180 Belmont Street',0,[[-6834.95,-2439.29,-74,5.75,7.1,-1]],garage(46240,'Belmont Auto Center')),
 lot('n1708499129','Shell','1001 Cambridge Street',79445,[[-1525.37,-2106.55,-80.14,13.84,7.65,2]],garage(74873,'Service Center')),
 lot('n1915267811','Shell','219 Cambridge Street',61287,[[-4216.86,-470.46,-25.53,23.79,14.09,3]],market(62646,'Food Mart')),
 lot('n1975943661','Gulf','888 Dorchester Avenue',55858,[[1521.17,3712.77,54.87,12.64,10.54,2]],garage(55324,'Gulf Service'),'Columbia Road Gulf'),
 lot('n2377575147','AL Prime Energy','510 Main Street',0,[[-2393.4,-5179,-44,8.8,12.8,1]],kiosk([-2384.47,-5188.07,46.2,15.42,11.4],'AL Prime',true)),
 lot('n2547125297','Pearl Street Gas','180 Pearl Street',34253,[[-1315.12,-3615.6,48.91,13.91,6.71,2]],garage(34226,'Pearl Street Auto')),
 lot('n3395486727','Mobil','850 Commonwealth Avenue',66090,[[-3174.41,380.2,-80.13,9.36,9.34,1]]),
 lot('n4456008435','Shell','52 Meridian Street',56755,[[2947.24,-1972.34,88.13,14.4,7.48,2]],market(56433,'Food Mart')),
 // The art at Boylston belongs to shops/fenway.js. Only index its aisles.
 lot('n7711828654','Sunoco','1250 Boylston Street',0,[[-1675.18,1001.09,-20.077,24.74,10.8,3]]),
 lot('n7801604967','Shell','1 Rutherford Avenue',62605,[[973.63,-1983.39,.29,21.51,7.85,3]],market(66522,'Food Mart')),
 lot('n9301640141','Speedway','100 Brighton Avenue',60431,[[-4515.42,161.63,-81.27,15.11,17.21,2]],kiosk([-4506.34,175.69,9.15,37.35,8.53],'Speedway')),
 lot('n9307559577','Speedway','2055 Massachusetts Avenue',75650,[[-3898.05,-4138,-44.37,12.57,15.38,2]],market(75456,'Speedway')),
 lot('n9307561244','Speedway','123 Cambridge Street',55140,[[-410.83,-3162.87,83.16,20.13,15.95,3]],kiosk([-413.63,-3177.62,-6.76,16.26,8.05],'Speedway')),
 lot('n9806690295',"John & Nick’s",'975 Massachusetts Avenue',0,[[-2915,-1689.5,-64.75,7.6,9.5,-1]],garage(77351,"John & Nick’s")),
 lot('n9826872460','Irving','434 Cambridge Street',63501,[[-4926.85,-28.62,-30.03,14.9,10.29,2]],null,'Allston Car Wash · Irving'),
 lot('n11362763501','Sunoco','266 Massachusetts Avenue',76864,[[-1888.9,-865.44,39.06,13.8,6.56,2]],market(81383,'APlus')),
 lot('n11718008198','CITGO','199 Concord Avenue',0,[[-4615.85,-3187.15,-58.5,8.44,12.9,1]],garage(76451,'Auto Service')),
 lot('n11972266363','Mobil','816 Memorial Drive',82882,[[-3346.51,-812.76,-6.07,9.25,9.54,1]],null,'Memorial Drive Mobil'),
 lot('n12889599163','Fresh Pond Gas','480 Concord Avenue',[82726,84550],[
  [-5410.98,-3611.28,-37.86,12.14,6.85,2],[-5397.9,-3615.91,-5.56,7.23,6.46,1]
 ],garage(78407,'Fresh Pond Gas')),
 lot('n12994968216','Titan','590 Boston Avenue',27254,[[-3166.43,-5409.86,-27.54,15.28,10.64,2]],market(18677,'Titan Car Wash'),'Titan Gas & Car Wash'),
 lot('n13142997822','Sam’s Gas','166 Boston Avenue',26000,[[-4447.71,-6948.58,-48.17,6.43,9.99,1]],garage(25999,'Sam’s Gas & Service')),
 lot('n13203573783','Global','231 Washington Street',17688,[[-1504.58,-2852.02,-81.09,7.09,8.78,1]],garage(17689,'Auto Service')),
 lot('n13227237248','Sunoco','541 Broadway',32892,[[-2580.54,-4910.3,-67.05,6.4,9.3,1]],garage(50500,'Auto Service')),
 lot('n13694124201','Mobil','198 Harvard Street',0,[[-3807.17,1598.62,13.78,10.62,7.91,1]],garage(50534,'Auto Service')),
 lot('n13951048440','Sunoco','454 Harvard Street',0,[[-4398.21,834.16,-29.46,7.84,13.42,1]],garage(62416,'Auto Service')),
 lot('w29531384','Jack’s Gas','2535 Massachusetts Avenue',0,[[-4811.23,-5114.85,-57.94,7.95,11.6,1]],garage(76205,'Jack’s Gas')),
 lot('w29537537','Mobil','360 Medford Street',34056,[[-1816.64,-3867.92,53.73,21.22,7.25,3]],market(23425,'Mobil Mart')),
 lot('w29538060','Shell',"239 Monsignor O’Brien Highway",79252,[[-498.2,-2169.54,-57.28,14.44,8.22,2]],market(80823,'Food Mart')),
 lot('w29613466','Speedway','874 Dorchester Avenue',55593,[[1517.12,3648.76,89.59,17.42,9.75,2]],kiosk([1520.82,3638.09,-.62,12.96,3.57],'Speedway')),
 lot('w29622378','Speedway','151 Old Colony Avenue',61645,[[1623.58,2155.07,65.91,24.43,11.37,3]]),
 lot('w29634843','Junior’s','1725 Massachusetts Avenue',0,[[-3635.11,-3344.1,4.06,8.34,12.1,-1]],garage(73859,'Junior’s Automotive'),'Junior’s Automotive & Gas'),
 lot('w29642271','Speedway','709 McGrath Highway',40267,[[-983.54,-4068.03,-53.06,23.52,8.82,3]],market(34363,'Speedway')),
 lot('w29648812','Sunoco','895 Massachusetts Avenue',55104,[[324.29,2515.54,34.48,36.56,12.24,4]],kiosk([341.55,2527.77,34.48,5.17,7.27],'APlus')),
 lot('w29650844','Gulf','785 Tremont Street',[49755,40615],[
  [-512.73,1649.63,-35.03,7.01,5.4,1],[-498.25,1651.75,-35.99,10.63,6.98,1]
 ],garage(61746,'Ell-Bern Automotive')),
 lot('w29746763','Shell','287 Prospect Street',74189,[[-1981.97,-2060.58,41.06,22.75,10.48,3]]),
 lot('w29805421','Mobil','85 Southampton Street',55656,[[381.44,2453.53,-74.97,18.67,11.42,2]],market(55317,'Alltown'),'Roxbury Mobil'),
 lot('w29806343','Shell','200 Ipswich Street',0,[[-1656.98,925.35,-19.85,22.65,10.65,3]]),
 lot('w29902309','Shell','187 Magazine Street',16803,[[-3232.58,-296.49,-36.96,14.78,8.96,2]],garage(16514,'Shell Service Center'),'Magazine Beach Shell'),
 lot('w29932852','Broadway Gas','320 Broadway',76593,[[-2170.5,-1697.27,-64.72,16.52,10.33,2]],garage(79398,'Broadway Gas')),
 lot('w29946760','Southie Gas','79 West Broadway',71743,[[1611.23,1392.54,-48.64,20.06,20.77,3]],kiosk([1606.45,1409.17,41.21,14.59,7.44],'Southie Gas')),
 lot('w93045976','Sunoco','395 Alewife Brook Parkway',37090,[[-4606.27,-6679.31,-1.86,7.58,12.41,1]],garage(37089,'Auto Service')),
 lot('w93167666','Gulf','379 Alewife Brook Parkway',25937,[[-4610.25,-6617.45,0,16.7,16.7,2]],market(31301,'Gulf Mart')),
 lot('w212124454','Stop & Shop','1100 Massachusetts Avenue',55410,[[859.93,3177.99,-34.34,33.78,8.61,4]],null,'Stop & Shop Gas'),
 lot('w247838869','Gulf','212 Broadway',40227,[[-1090.12,-3926.94,36.78,12.18,10.59,2]],null,'Broadway Gulf'),
 lot('w350480325','Nouria','198 Western Avenue',61032,[[-4562.2,-996.26,83.73,19.5,13.86,3]],kiosk([-4557.46,-982.36,-5.37,14.22,6.96],'Nouria')),
 lot('w405514198','Shell','584 Columbus Avenue',64280,[[-555.69,1520.54,51.45,15.19,10.11,2]]),
 lot('w835882215','Shell','820 Memorial Drive',84173,[[-3361,-861.7,-3.33,7.51,8.65,1]]),
 lot('w1181215105','Shell','260 Lexington Avenue',84050,[[-5547.54,-3244.05,29.86,6.64,9.88,1]],garage(77226,'Service Center')),
 lot('r9075962','Sunoco','515 Concord Avenue',78204,[[-5502.92,-3726.1,-51.34,15.09,9.81,2]],garage(73794,'Chico’s Sunoco'),'Chico’s Sunoco'),
 lot('r9078072','Mobil','343 Fresh Pond Parkway',76002,[[-5427.79,-3482.19,3.65,16.81,10.4,2]],market(80520,'Mobil Mart'),'Fresh Pond Mobil'),
 lot('r13500843','Shell','45 Transportation Way',52445,[
  [3876.25,-1383.76,-60.26,40.65,11.81,5],[3866.16,-1356.54,-60.26,15.9,7.52,2]
 ],market(54492,'Nouria'),'Shell · Nouria at Logan')
]
