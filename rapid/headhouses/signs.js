import {rect,ink} from '../../panels.js'
import {word,countdown,roundel} from '../entrances/wayfinding.js'

const white='#fff9e8',coal='#11171f',amber='#ffcf59'
const {PI}=Math
const lines={orange:['ORANGE LINE','#ec871b',coal],blue:['BLUE LINE','#064ea2',white],
 green:['GREEN LINE','#047348',white],red:['RED LINE','#c52137',white],purple:['RAIL','#782777',white],
 silver:['SL1','#737d87',white]}
const transfer={north:'green',haecl:'green',dwnxg:'red',bbsta:'purple',gover:'green',aport:'silver'}
function connection(path,id){
 return id==='state'?(path.key==='blue'?'orange':'blue'):transfer[id]
}
function medallion(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()
}
export function routePanel(K,f,x,y,z,w=.912){
 const {path,stop,art}=K,h=w*328/212
 const tile=art.plate('line-map '+path.key,212,328,(c,W,H)=>{
  const [name,base,fg]=lines[path.key]
  rect(c,0,0,W,H,white)
  rect(c,0,0,W,35,base)
  ink(c,name,9,19,25,W-18,fg,'900','left')
  rect(c,0,35,W,24,coal)
  ink(c,'You are here',10,48,15,W-32,white,'bold','left')
  medallion(c,W-15,47,6,amber)
  const n=path.stops.length,step=Math.min(31,200/(n-1))
  const top=176-(n-1)*step/2,last=top+step*(n-1)
  const x=50
  rect(c,x-2.5,top-9,5,step*(n-1)+18,base)
  for(const [j,s] of path.stops.entries()){
   const y=top+step*j,on=s.id===stop.id
   const via=connection(path,s.id)
   if(via){
    const [link,bg]=lines[via]
    rect(c,5,y-1.4,x-4,3,bg)
    ink(c,link.split(' ')[0],24,y-6,9,40,bg)
   }
   if(on)rect(c,x+9,y-8,W-x-14,16,amber,3)
   medallion(c,x,y,on?7.2:4.818,coal)
   medallion(c,x,y,on?5.24:2.726,on?amber:white)
   ink(c,s.name,x+13,y+.6,on?14:12.8,W-x-20,coal,on?'900':'bold','left')
  }
  for(const [s,y] of [[-1,top-12],[1,last+12]]){
   if(path.key==='blue'&&s===1)continue
   c.fillStyle=base;c.beginPath();c.moveTo(x,y+s*6);c.lineTo(x+6,y-s*5);c.lineTo(x-6,y-s*5);c.closePath();c.fill()
  }
  rect(c,0,H-26,W,26,coal)
  ink(c,'BOSTON DRIVE    /    IN GAME',W/2,H-12,12,W-15,white)
 })
 f.block(x,y-.03,z-.072,w+.061,h+.06,.126,0x22292f)
 tile(f,x,y,z,w,h)
 f.block(x,y+h+.016,z-.01,w+.095,.046,.182,0x929b9c)
 f.panel(x,y+h+.009,z+.021,w,.023,0xffddb0,16)
}
export function fascia(K,f,x,y,z,w,h,sub='',title=K.stop.name.toUpperCase()){
 const {stop,path}=K
 const via=connection(path,stop.id),two=via&&!sub
 const label=K.art.plate([title,sub,via,path.key].join('|'),457,79,(c,W,H)=>{
  const active=lines[path.key]
  rect(c,0,0,W,47,white)
  ink(c,title,W/2,25,42,W-21,coal,'900')
  for(const [i,s]of (two?[active,lines[via]]:[active]).entries()){
   const cut=two?W*.5:W
   const text=sub||s[0]+(two?'':'   •   ALL TRAINS')
   rect(c,cut*i,47,cut,H-47,s[1])
   ink(c,text,(i+.5)*cut,64,24,cut-11,s[2],'900')
  }
 })
 f.block(x,y-.042,z-.099,w+.081,h+.087,.181,0x252c34)
 f.block(x,y+h+.029,z-.073,w+.126,.032,.219,0xb6bebd)
 label(f,x,y,z,w,h)
}
export function blade(K,p,x,y,z,angle=0,diam=.963){
 const f=K.plane(p,0,0,0,K.level(p,x,z))
 f.block(x,y-.043,z-.346,.063,.086,.711,0x30373e)
 roundel(K,p,x,y,z,diam,angle+PI/2,false)
}
export function pylon(K,p,x,z,{angle=0,disc=false,direction=0,clear=.113}={}){
 const h=K.level(p,x,z),f=K.plane(p,x,z,angle,h)
 const dark=0x212a32
 f.block(0,-.132,0,1.257,.281,.439,0x8a847a,4)
 f.block(0,.133,0,1.157,2.51,.267,dark)
 f.block(0,2.647,0,1.189,.066,.283,0xb5beb9)
 const dir=direction||(K.stop.id==='bomnl'?-1:0)
 for(const i of [angle,angle+PI]){
  const q=K.plane(p,x,z,i,h)
  routePanel(K,q,0,.431,.149,.938)
  countdown(K,q,0,dir?2.211:1.978,.218,1.031,dir)
  if(dir)word(K,q,0,2.009,.179,.964,.193,'Next train','#10191e',amber)
  word(K,q,0,.2,.14,.968,.179,K.stop.name)
 }
 if(disc){
  f.block(0,2.677,0,.088,.404,.081,dark)
  roundel(K,p,x,3.506,z,1.071,angle,false)
 }
 for(const s of [-.392,0,.392])K.post(p,x+s*Math.cos(angle),z+s*Math.sin(angle),clear)
}
