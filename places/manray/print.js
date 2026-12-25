import {lettering} from './art.js'

// Guidebook vignette. Black and white fascia above the recessed doors.
export function manrayPrint({c,box,ring,words,glass,haze,beam,poly}){
 const ink='#100f1d',brick='#763d41',sill='#d0a788'
 box(15,16,134,83,brick)
 for(let j=0;j<21;j++){
  box(15,16+4*j,134,.65,'#df998050')
  for(let i=0;i<12;i++)box(19+11*i+(j%2)*5,16+4*j,.5,4,'#df998050')
 }
 box(14,14,136,3,sill)
 box(14,17,136,1.7,'#372031')
 box(14,40,136,3,sill)
 box(14,43,136,2,'#27172f')
 box(15,94,134,4,sill)
 box(49,42,66,56,ink)
 box(50,43,64,17,'#231d33')
 c.save();c.translate(53,44);c.scale(.075,.078);lettering(c);c.restore()
 words('THE ART OF NIGHTLIFE',76,57.5,38,3.6,'#fff')
 for(const s of [-1,1]){
  const x=82+47*s
  glass(x-10,46,20,44,1)
  box(x-9,54,18,35,haze(54,33,'#100e22','#64386a','#f480c2'))
  box(x-11,91,22,2,sill)
  box(x-7,61,14,22,ink)
  const tint=s<0?'#b294ff':'#ff85b9'
  ring(x,69,4.6,tint)
  if(s<0)ring(x+2,67.5,4.6,ink)
  else poly(ink,x-2,70,x+3,65,x+1,69,x+5,69,x-4,74)
  words(s<0?'CRYPT':'HEROES',x,78,12,4,tint)
  beam(x,82,12,22,tint)
  const u=82+8*s
  box(u-7,62,14,32,haze(62,32,'#212036','#3e3856','#a25579'))
  box(u-6*s,74,1,10,'#fad489')
  box(u+9*s-4.5+(s<0?-5:5),62,9,30,'#432b41')
  ring(u,61,1,'#fff5da')
  beam(u,61,13,19,'#ab89ff')
 }
 words('40',74,68,8,5,'#f3ecff')
 box(64,97,36,2,sill)
 beam(82,103,29,8,'#ff70b0')
}
