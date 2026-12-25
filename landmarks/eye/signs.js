import {panelAtlas,ink,rect} from '../../panels.js'

const teal='#168ea4',blue='#0a3878'
function pavilion(c,x,y,size,color){
 c.save()
 c.translate(x,y);c.scale(size/100,size/100)
 c.fillStyle=color
 c.beginPath();c.moveTo(0,15);c.lineTo(50,0);c.lineTo(100,15)
 c.lineTo(100,24);c.lineTo(50,11);c.lineTo(0,24);c.closePath();c.fill()
 for(const y of [29,81,95])rect(c,0,y,100,7,color)
 for(let i=0;i<4;i++)rect(c,4+27*i,42,11,33,color)
 c.restore()
}
export function insignia(V,f,x,y,w,z=.095,shadow=true){
 const lit=V.lit??=panelAtlas(1024,{brightness:1.342})
 const title=lit.plate('Blue lettering',899,166,c=>{
  pavilion(c,4,17,133,teal)
  ink(c,'Mass General Brigham',157,47,59,687,blue,'bold 67px Arial','left')
  ink(c,'Mass Eye and Ear',154,119,86,742,blue,'bold 88px Arial','left')
 })
 if(shadow){
  const dark=V.art.plate('Shadow of lettering',899,166,c=>{
   pavilion(c,4,17,133,'#403f39')
   ink(c,'Mass General Brigham',157,47,59,687,'#46443f','bold 67px Arial','left')
   ink(c,'Mass Eye and Ear',154,119,86,742,'#41403a','bold 88px Arial','left')
  })
  dark(f,x+w*.003,y-w*.006,z-.081,w)
 }
 title(f,x,y,z,w)
}
export function sign(V,f,x,y,z,w,h,text,bg='#2c4872',color='#fff',lit=false){
 const paint=lit?V.lit:V.art
 paint.plate(text,332,68,(c,a,b)=>{
  rect(c,0,0,a,b,bg);ink(c,text,a/2,b/2,43,a-15,color)
 })(f,x,y,z,w,h)
}
export function arrows(V,f,x,y,z,w){
 const h=w*.539
 f.block(x,y,z-.036,w,h,.093,0xbababa)
 V.art.plate('Hospital directions',403,217,(c,a,b)=>{
  rect(c,0,0,a,b,'#f9f7f3')
  pavilion(c,17,19,48,teal)
  ink(c,'Mass Eye and Ear',219,44,39,278,blue)
  rect(c,0,89,403,57,'#b52d21')
  ink(c,'←   EMERGENCY',173,119,33,322)
  ink(c,'←   Main Entrance',176,181,31,329,blue)
 })(f,x,y,z+.013,w,h)
}
