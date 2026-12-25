// Winter-walk illustrations. Small two-colour silhouettes with amber
// windows and strings of lights, using the palette of the event sheet.
const colors=['#ffbd64','#ff7774','#83d8bc','#f68691','#ffedab']
const skies=['#38478c','#653266','#254171','#473c76','#40568a','#445995','#2f6178','#722f52']
const deep='#15263f',dark='#0f1f38',snow='#c6e4ec',white='#fff1c8'
export function postcard(i,accent){
 const shape=(color,d)=>'<path fill="'+color+'" d="'+d+'"/>'
 const box=(x,y,w,h,col)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+col+'"/>'
 const dot=(x,y,r,col)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>'
 const ticks=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('')
 const town=(x,y,w,h,paint,lit=accent)=>box(x,y,w,h,paint)+box(x-2,y,w+4,4,deep)+ticks(Math.floor((h-8)/13),k=>
  ticks(Math.floor(w/10),j=>box(x+4+j*10,y+8+13*k,4,7,(j*3+k+i)%5<2?lit:'#334761')))
 const garland=(a,b,y,drop,n=19)=>ticks(n,k=>dot(a+(b-a)*k/(n-1),y+Math.sin(k*Math.PI/(n-1))*drop,1.72,k%3?white:accent))
 const spruce=(x,h,r,m)=>{
  let art=box(x-3,86,6,21,'#7b5545')+shape('#144742','M'+x+' '+h+'L'+(x+r)+' 98H'+(x-r)+'Z')
  for(let k=0;k<5;k++){
   const t=(k+1)/5,w=r*(.371+t*.655),y=h+t*(98-h)
   art+=shape(k%2?'#176164':'#247370','M'+x+' '+(y-41*t-15)+' L'+(x+w)+' '+y+'H'+(x-w)+'Z')
   art+=ticks(4+2*k,j=>dot(x+w*(1.713*j/(3+2*k)-.852),y-6+4*Math.sin(j*.6),1.981,m?white:colors[(j+k)%5]))
  }
  return art+'<g transform="translate('+x+' '+(h-1)+')">'+shape(white,'M0 -8L2 -2L9 -2L3 2L5 9L0 5L-5 9L-3 2L-9 -2L-2 -2Z')+'</g>'
 }
 const trees=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+
  shape(dark,'M-5 0L-2 -51L-31 -81L-4 -63L-14 -100L0 -76L20 -105L6 -69L39 -92L4 -51L5 0Z')+
  ticks(17,j=>dot(2.5*Math.cos(1.26*j),-6-j*3.46,1.4,white))+garland(-26,27,-78,16,14)+'</g>'
 const arch=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+box(0,0,69,51,'#d5af81')+
  ticks(5,k=>box(5+13*k,6,7,44,deep)+box(7+13*k,8,2,14,white))+shape('#f2dbbf','M-7 1 L34 -22 L77 1V5H-7Z')+
  shape('#c49c7e','M4 -2L34 -17L64 -2Z')+garland(-6,77,7,5)+'</g>'
 const lamp=(x,y)=>'<g transform="translate('+x+' '+y+')">'+box(-2,0,4,53,deep)+box(-4,47,8,8,deep)+
  dot(0,-5,13,'#ffb84c44')+shape(dark,'M-11 -13L0 -21L11 -13L6 4H-6Z')+
  shape(white,'M-7 -11H7L4 1H-4Z')+shape('#e43d41','M-11 4L11 13V4L-11 13Z')+'</g>'
 let art=box(0,0,180,125,skies[i])+dot(i%2?37:143,22,10,white)
 art+=ticks(10,j=>town(j*21-8,39+(j*11+i*3)%26,19,53,'#283864',j%3?'#526386':accent))
 art+=shape(snow,'M-2 91L183 79V130H-2Z')+shape('#7693ae','M-2 127L80 92L180 89V130Z')
 if(i===0)art+=trees(22,101,.75)+trees(162,97,.73)+spruce(88,13,35,false)+lamp(133,54)
 if(i===1)art+=town(-6,33,36,68,deep)+arch(102,51,1)+spruce(71,18,36,true)
 if(i===2)art+=shape('#4f7093','M50 125L88 93H93L130 125Z')+
  [0,1,2].map(k=>trees(58-k*25,93+k*9,.49+k*.352)+trees(122+k*25,93+k*9,.49+k*.352)).join('')+
  garland(15,165,17,18,28)+garland(45,132,30,21)
 if(i===3)art+=town(-2,21,41,79,'#924458')+town(39,44,34,50,'#74394e')+town(130,25,56,82,'#783b55')+
  shape(deep,'M-1 68H76L68 80H-7Z')+garland(-5,73,69,6)+lamp(124,57)+lamp(53,55)
 if(i===4)art+=shape('#2d547e','M0 83L180 94V131H0Z')+trees(0,96,.987)+trees(164,94,.773)+
  shape(deep,'M-6 93Q90 26 188 93V105Q90 41-6 105Z')+box(50,31,7,77,dark)+box(123,31,7,77,dark)+
  garland(50,127,34,15)+garland(-4,51,31,40)+garland(127,182,31,40)+lamp(45,32)
 if(i===5)art+=town(7,20,72,74,'#863e45')+arch(24,63,.761)+trees(144,107,1.079)+lamp(103,51)+garland(-2,162,22,14,32)
 if(i===6)art+=town(-5,27,66,71,'#a05443')+trees(158,104,.851)+box(31,79,95,19,'#247376')+
  shape('#a7dce1','M22 80L43 69H118L133 80Z')+box(86,41,6,71,deep)+dot(89,40,23,dark)+dot(89,40,20,white)+box(76,28,26,7,deep)+box(85,34,8,22,deep)+garland(6,80,58,11)
 if(i===7)art+=town(-5,44,84,61,'#97453d')+town(79,39,77,64,'#813f44')+box(-2,69,155,35,'#123b36')+
  ticks(7,k=>box(1+22*k,83,17,17,k%2?'#ffae5b':'#ffcc88'))+trees(155,111,.944)+garland(-1,138,68,7,28)+lamp(24,57)
 art+=ticks(48,k=>dot((k*211+i*37)%179,(k*k*7+k*31+i*17)%127,k%4?.727:1.407,'#efffffad'))
 return '<svg aria-hidden="true" viewBox="0 0 180 125" preserveAspectRatio="xMidYMid slice">'+art+'</svg>'
}
