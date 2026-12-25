import {brattlePrint} from './print.js'

// A West Street souvenir for the six punched tickets, drawn entirely locally.
export function postcard(){
 const canvas=document.createElement('canvas')
 canvas.width=1728;canvas.height=1152
 const c=canvas.getContext('2d')
 const ink='#172435',paper='#f7e5c4',red='#a13527'
 const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 const ring=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function poly(k,...points){
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.fillStyle=k;c.closePath();c.fill()
 }
 function words(t,x,y,w,h,k,style='bold',family='Barlow'){
  c.fillStyle=k;c.font=style+' '+h+'px '+family+',sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  c.fillText(t,x,y,w)
 }
 function haze(y,h,...stops){
  const G=c.createLinearGradient(0,y,0,y+h)
  for(let i=0;i<stops.length;i++)G.addColorStop(i/(stops.length-1),stops[i])
  return G
 }
 function glass(x,y,w,h,bars,lit){
  box(x-1,y-1,w+2,h+2,ink)
  box(x,y,w,h,lit?haze(y,h,'#ffe39b','#b2744c'):haze(y,h,'#476377','#284159'))
  for(let i=1;i<bars;i++)box(x+i*w/bars-.48,y,1,h,ink)
  box(x,y+h*.38,w,1,ink)
 }
 box(0,0,1728,1152,paper)
 box(27,27,1674,1098,ink);box(32,32,1664,1088,paper)
 c.save()
 c.translate(56,56);c.scale(9.85,7.96)
 c.beginPath();c.rect(0,0,164,105);c.clip()
 box(0,0,164,105,ink)
 brattlePrint({box,ring,poly,glass,haze,words,beam(){}})
 c.restore()
 words('BRATTLE   BOOK   SHOP',558,972,945,93,red,'normal','Digits')
 words('WEST  STREET     •     BOSTON,  MASS.',554,1051,806,37,ink)
 box(1094,927,3,150,ink)
 words('BOSTON DRIVE',1395,982,440,80,ink,'normal','Race')
 words('ALL  SIX  TICKETS     /     06',1391,1051,414,27,red)
 // Faded ink and pressed paper fibres.
 let seed=31
 const unit=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 c.globalAlpha=.133
 for(let j=0;j<49300;j++)box(1728*unit(),1152*unit(),unit()*4.5+1,unit()*2+.7,j%2?paper:ink)
 return canvas
}
export function keepSouvenir(print,filename='Boston Drive - 9 West Street.png'){
 const a=document.createElement('a')
 a.href=print.toDataURL('image/png');a.download=filename
 a.click()
}
