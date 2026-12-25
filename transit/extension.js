import {ink,rect} from '../panels.js'
import {lamp} from '../spans.js'
import {random} from '../roads.js'

const {min,max,ceil,PI}=Math
const pair=[-1,1]
const black=0x242d30,runner=0x474c4e,grey=0x939692,zinc=0xb4b4aa,granite=0xbdbab0
const enamel=0xf8eed8,light=0xffe8af,red=0xaa382a
const stops={
 unsqu:['Prospect St, Somerville Ave','#b05437','#efbe50','#3b8c8c',1],
 esomr:['Washington St','#3988b6','#eb734b','#c29ec1',-1],
 gilmn:['School St, Medford St','#657fb8','#475c7e','#c8432f',1],
 mgngl:['Lowell St','#349486','#ed9046','#2b597a',-1],
 balsq:['Broadway, Boston Ave','#e3b832','#477d94','#508041',-1],
 mdftf:['Boston Ave, College Ave','#4675af','#e9b74e','#2c6897',-1]
}

function lettering(ctx,title,sub){
 rect(ctx,0,0,480,90,'#fbfbfa')
 rect(ctx,0,0,480,56,'#177c55')
 ink(ctx,title,240,30,47,446)
 rect(ctx,0,56,480,2,'#273435')
 ink(ctx,sub,240,74,22,452,'#192127')
}

function line(ctx,color,width,path){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath()
 ctx.moveTo(...path[0])
 for(let j=1;j<path.length;j++)ctx.lineTo(...path[j])
 ctx.stroke()
}

// Original small diagrams with the branching pattern visible even through
// a moving window. The second face is an individual station art panel.
function map(ctx,id){
 rect(ctx,0,90,480,256,'#e9eeee')
 line(ctx,'#abcfde',20,[[0,186],[58,211],[119,192],[159,177],[215,152],[230,94]])
 line(ctx,'#abcfde',15,[[170,304],[180,253],[201,218],[210,160]])
 for(const [color,x,y,dx,dy] of [['#cc3f41',34,104,163,216],['#ef952b',156,103,-110,222],['#3769a4',104,200,115,-87],
 ['#118259',108,231,23,-119],['#118259',70,130,48,30],['#118259',14,238,95,-21],['#118259',22,260,84,-40],['#118259',45,283,65,-65]]){
  line(ctx,color,3,[[x,y],[x+dx*.42,y+dy*.58],[x+dx,y+dy]])
  for(let j=0;j<12;j++){
   const t=j/12,u=t<.5?t*.84:.42+(t-.5)*1.16,v=t<.5?t*1.16:.58+(t-.5)*.84
   rect(ctx,x+u*dx-1.5,y+v*dy-1.5,3,3,'#fcfafa',1)
  }
 }
 const north=['Medford / Tufts','Ball Square','Magoun Square','Gilman Square','East Somerville','Lechmere','Science Park','North Station','Haymarket','Government Center','Park Street','Boylston','Arlington','Copley']
 const i=['mdftf','balsq','mgngl','gilmn','esomr','lech'].indexOf(id)
 rect(ctx,338,106,5,148,'#027649')
 for(const [j,title] of north.entries()){
  rect(ctx,335,103+11*j,10,9,'#173030',4)
  rect(ctx,337,105+11*j,6,5,j===i?'#f23c27':'#fdffff',3)
  ink(ctx,title,331,107+11*j,9,87,'#1c2f33','bold','right')
 }
 ink(ctx,'GREEN LINE',411,111,13,114,'#14563e')
 line(ctx,'#017449',4,[[394,140],[365,140],[341,164]])
 rect(ctx,389,135,10,10,id==='unsqu'?'#ed461c':'#092e28',5)
 ink(ctx,'Union Square',400,140,10,71,'#1e302f','bold','left')
 for(const [j,b] of [...'BCDE'].entries()){
  const x=269+j*57
  line(ctx,'#06744c',4,[[341,251],[x,278],[x,312]])
  for(let k=0;k<4;k++)rect(ctx,x-3,277+8*k,6,6,'#16332b',3)
  rect(ctx,x-10,312,20,20,'#04724c',10)
  ink(ctx,b,x,323,14,16)
 }
}
function illustration(c,id){
 const palette=stops[id].slice(1,4)
 const rand=random(id.charCodeAt(2)*182+id.charCodeAt(0))
 rect(c,0,90,480,256,'#ece8d6')
 c.save();c.beginPath();c.rect(0,93,480,250);c.clip()
 if(id==='balsq'){
  for(let i=0;i<28;i++){
   const x=8+rand()*455,y=105+rand()*228
   const color=i%4===3?'#132436':palette[i%3]
   c.fillStyle=color;c.beginPath()
   if(i%3===2)c.arc(x,y,rand()*16+4,0,PI*2)
   else{c.moveTo(x-8,y);c.lineTo(x+rand()*60,y+31);c.lineTo(x-18,y+rand()*82)}
   c.fill()
   if(i%3===1)line(c,i%2?'#30547c':'#212227',2.6,[[x,y],[rand()*443,rand()*215+105],[x+36,y+80]])
  }
 }else{
  for(let j=0;j<3;j++)for(let i=0;i<23;i++){
   const x=i*24-26+j*6,y=146+57*j+rand()*78
   const col=palette[(j+1)%3]
   rect(c,x,y,28,353-y,col)
   c.fillStyle=col;c.beginPath();c.moveTo(x-1,y+1);c.lineTo(x+13,y-rand()*30);c.lineTo(x+29,y+1);c.fill()
   for(let k=0;k<3;k++)for(let t=0;t<2;t++)rect(c,x+6+t*12,y+5+15*k,6,9,rand()>.44?'#ffecb6':'#273e4e')
  }
  line(c,'#263440',8,[[0,306],[155,300],[320,295],[480,266]])
  line(c,'#e9e6d3',4,[[0,306],[155,300],[320,295],[480,266]])
 }
 c.restore()
}

function artwork(art,id,name){
 const title=name.replace('/',' / ').toUpperCase()
 const exit=stops[id][0].toUpperCase()
 const sign=dir=>art.plate('glx'+dir,480,90,c=>{
  const destination=dir<0?'COPLEY & WEST':id==='unsqu'?'UNION SQUARE':'MEDFORD / TUFTS'
  lettering(c,title,'GREEN LINE  ·  '+destination)
 })
 const board=diagram=>art.plate('panel'+diagram,480,346,c=>{
  lettering(c,title,(diagram?'←  ':'')+exit+(diagram?'':'  →'))
  if(diagram)map(c,id)
  else illustration(c,id)
 })
 const way=art.plate('exit',166,54,c=>{
  rect(c,0,0,166,54,'#fef8d6')
  rect(c,2,2,162,50,'#147144')
  ink(c,'↗  EXIT',83,29,39,143,'#fffddd')
 })
 const call=art.plate('help',96,120,c=>{
  rect(c,0,0,96,120,'#143347')
  rect(c,2,3,92,42,'#4aabe2');ink(c,'HELP',48,26,30,83)
  rect(c,11,52,74,59,'#f3c042')
  rect(c,36,65,24,24,'#b34b36',12)
 })
 return {board,sign,way,call}
}


function canopy(scene,kit,r,d,y,cross,signs,display){
 const {beam,frame,pos}=kit
 const h=y+3.664,w=2.819
 const alloy=0xaea99c
 for(let j=-4;j<=4;j++){
  const a=d+j*6.188,f=frame(a)
  f.block(0,y,0,.605,.428,.506,granite,4)
  f.block(0,y+.428,0,.43,.04,.421,runner)
  f.lathe(0,0,[[.163,y+.449],[.163,h-.338],[.238,h-.275]],grey,10)
  f.block(0,h-.334,0,.457,.274,.432,grey)
  for(const s of pair){
   f.beam([0,h-.428,0],[0,h+.061,w*s],.146,alloy,4)
   f.block(0,h-.122,1.59*s,.159,.152,2.54,grey)
   if(j===4)continue
   const b=a+6.188
   const L=w*s
   kit.quad(a,b,0,L,0,L,h,h+.255,h,h+.255,0xc8c7c2,4)
   beam(a,b,L,L,h+.053,.25,.104,grey)
   for(const l of [.52,1.61,2.38])beam(a,b,l*s,l*s,h-.134+.085*l,.135,.086,alloy)
   for(const l of [.422,2.613]){
    const base=h-.225+.076*l
    beam(a,b,l*s,l*s,base,.113,.181,runner)
    for(let k=0;k<3;k++)beam(a+.163+2.019*k,a+1.999+2.019*k,l*s,l*s,base-.021,.033,.106,light,base-.021,16)
   }
   // Drain spouts, their brackets and the shallow corrugated roof.
   f.beam([.208,y+.447,s*.106],[.208,h+.016,s*.106],.043,runner,6)
   for(const v of [.84,1.718,2.683])f.block(.215,y+v,s*.104,.111,.043,.127,zinc)
  }
  if(j!==4){
   for(let k=1;k<17;k++){
    const span=frame(a+6.188*k/17)
    for(const s of pair)span.beam([0,h,0],[0,h+.25,w*s],.017,zinc,3)
   }
  }
  if(j===-3||j===2){
   const sign=frame(a+1.45)
   const side=j===2?1:-1
   const o=side*1.71
   sign.block(0,h-.677,o,.491,.304,.084,black)
   for(const s of pair){
    sign.block(s*.189,h-.379,o,.021,.249,.021,grey)
    signs.way(frame(a+1.45,o,s),0,h-.657,.045,.449,.246)
   }
  }
  if(j===-1||j===3){
   f.block(.196,y+.23,.163,.047,1.245,.096,enamel)
   f.block(.184,y+.924,.208,.159,.164,.084,red)
   f.block(.174,y+1.209,.237,.207,.362,.068,black)
   signs.call(f,.174,y+1.215,.275,.198,.338)
  }
  if(j%2)lamp(scene,pos(a,0,h-.211),.822,0xffedc2,y+r.y(a))
  if(j===-2||j===2){
   const a0=a+1.4
   for(const s of pair){
    for(const k of pair){
     const p=r.sample(a0,s*1.382)
     // Hang the screen across the passenger's line of sight. The station
     // signs and artwork face across the track instead.
     const face=cross(p,a0,k)
     display(face,s,y+2.432)
     for(const n of pair)face.block(n*.585,y+2.622,0,.033,.974,.035,grey)
    }
   }
  }
 }
}
function cases(kit,d,y,signs,id){
 const {frame}=kit
 for(const [j,k] of [-3,-1,0,2].entries()){
  const a=d+(k+.48)*6.188,F=frame(a)
  for(const s of pair){
   const q=s*1.463
   F.block(q,y,0,.267,.129,.276,granite,4)
   F.block(q,y+.108,0,.093,2.482,.102,black)
   F.block(q,y+.129,0,.214,.028,.208,runner)
   const f=frame(a,0,s)
   signs.board(j%2===(s>0?0:1))(f,0,y+.548,.056,2.86,2.037)
   if(s===(j%2?1:-1)){
    for(let i=0;i<7;i++)f.block(0,y+.47,.125+i*.062,1.768,.034,.054,black)
    for(const u of pair){
     f.block(u*.781,y+.358,.304,.066,.112,.465,runner)
     f.beam([u*.781,y+.394,.496],[u*.781,y+.204,.043],.027,black)
    }
   }
  }
  F.block(0,y+.524,0,2.948,2.091,.104,black)
  F.block(0,y+.214,0,2.95,.102,.078,black)
 }
 for(const j of [-3,1,3]){
  const b=frame(d+j*6.188+1.302)
  for(let k=0;k<2;k++){
   const a=k*.687
   b.lathe(a,0,[[.246,y],[.272,y+.058],[.334,y+.872],[.351,y+.886,runner],[.353,y+.931],[.229,y+.97,zinc],[.204,y+.869,black],[0,y+.811,black]],k?0x456d57:0x9b9a8a,10)
  }
 }
}


// Tie the coping, retaining panels and cable runs to terrain on each side
// independently. The cut is deeper on the uphill side of the GLX.
function trackside(kit,r,m,y,signs,id){
 const {beam,frame}=kit
 const deep=['balsq','mgngl','mdftf','gilmn'].includes(id)
 const soundWall=id==='balsq'||id==='esomr'
 for(const s of pair){
  for(let i=-15;i<15;i++){
   const a=m+4*i,b=a+4,l=r.width(a),L=r.width(b)
   const A=l*s,B=L*s
   const h=deep?r.ground(a,A)-r.y(a)+.207:0,H=deep?r.ground(b,B)-r.y(b)+.207:0
   const f=frame(a,A-.155*s,-s)
   if(deep){
    const shade=i%2===0?0x9d9e98:0xa9aaa4
    beam(a,b,A-.111*s,B-.111*s,h-.252,.25,.365,granite,H-.252,4)
    beam(a,b,A-.201*s,B-.201*s,.047,.395,.212,shade,.047,4)
    beam(a,b,A-.133*s,B-.133*s,1.294,.057,.056,runner)
    const height=min(h,H)-.291
    f.block(0,0,.068,.119,h-.091,.137,0x858681,4)
    if(id==='mgngl'||id==='gilmn'){
     for(let j=1;j<height;j+=.984)beam(a,b,A-.081*s,B-.081*s,j,.042,.135,shade)
     for(const k of [1.3,2.903])f.block(s*k,.596,.013,.102,.111,.077,runner)
    }else{
     for(let n=1;n<3;n++)beam(a,b,A-.181*s,B-.181*s,h-.31-.122*n,.059,.07,black,H-.31-.122*n)
    }
    if(i%6===1){
     f.block(0,.029,.163,.42,.816,.268,grey)
     f.block(0,.851,.159,.503,.089,.34,zinc)
     f.block(0,.476,.306,.104,.151,.028,red)
     f.block(0,.017,.179,.553,.121,.403,granite)
    }
    if(i%5===1&&height>4){
     f.block(0,0,.16,.116,h-.224,.115,runner)
     for(let v=.33;v<h-.34;v+=1.291)f.block(0,v,.166,.18,.067,.153,zinc)
    }
   }
   if(soundWall&&s===1){
    const dark=id==='balsq'?0x857865:0x978e79
    for(let j=0;j<4;j++)beam(a,b,A,B,h+.088+j*.66,.638,.124,dark,H+.088+j*.66,4)
    f.block(0,h,.16,.162,2.82,.126,grey)
    f.block(0,h,.22,.21,2.829,.05,zinc)
   }
  }
  for(const j of [-1,0,1]){
   const a=m+19.72*j,E=frame(a,(r.width(a)-.534)*s,-s)
   for(const q of pair){
    E.block(q*1.579,-.208,0,.083,2.626,.083,black)
    E.block(q*1.579,-.158,0,.236,.304,.231,granite)
   }
   E.block(0,1.798,0,3.223,.616,.1,black)
   signs.sign(s)(E,0,1.812,.056,3.165,.578)
  }
  // Rubber panels at the platform lip, platform drains and control boxes.
  for(let j=-10;j<10;j++){
   const a=m+3.8*j,b=a+3.794
   beam(a,b,s*3.123,s*3.123,y-.035,.042,.108,0x2d3434)
   beam(a,b,s*2.285,s*2.285,y-.019,.029,.047,0x74776f)
   const f=frame(a)
   f.block(.005,y-.003,s*1.012,.017,.011,1.992,0x8f8d85)
  }
 }
}

// A compact stair landing with a glass elevator tower and a catwalk
// bridging the retaining cut. The roof clears the overhead traction wire.
function landing(kit,r,d,y,dir,roundel,id){
 const along=dir*54.5,at=d+along,f=kit.frame(at,0,dir)
 const top=r.ground(at)-r.y(at)+.021
 if(top<y+1)return
 const H=max(6.542,top),edge=dir>0?1:-1
 const lift=kit.frame(at+dir*3.122,0,dir)
 const levels=ceil((H+3.028)/1.788)
 for(const i of pair){
  lift.block(i*1.24,y,0,.133,H-y+3.116,2.667,runner)
  lift.block(0,y,1.256*i,2.445,H-y+3.057,.078,0x58767b,8)
  for(const j of pair){
   lift.block(1.222*j,y,1.237*i,.14,H-y+3.116,.143,zinc)
   lift.block(.393*j,y,1.3*i,.058,H-y+3.074,.052,grey)
  }
  for(let k=0;k<levels;k++){
   const h=y+k*(H-y+3.076)/levels
   lift.block(0,h,i*1.303,2.569,.079,.079,zinc)
   if(id==='balsq'||id==='mdftf')lift.block((k%3-1)*.803,h+.117,1.329*i,.726,.714,
    .047,[0x3978ad,0xdba323,0x559681,0xbd5159][k%4])
  }
  lift.block(0,H+.118,1.322*i,1.428,2.261,.057,grey)
  lift.block(0,H+.186,1.354*i,.039,2.165,.031,runner)
  lift.block(0,H+2.544,1.316*i,1.796,.082,.089,light,16)
 }
 lift.block(0,H+3.117,0,3,.182,3.042,grey)
 f.block(.492,H-.25,0,3.144,.26,2.49,granite,4)
 const depth=r.width(at)+1.214
 const length=depth-1.062
 const z=(depth+1.062)/2
 f.block(1.163,H-.302,edge*z,2.421,.329,length,grey)
 for(const j of pair){
  const x=1.163+j*1.104
  f.block(x,H,edge*z,.069,1.288,length,0x718485,8)
  for(const h of [.086,1.177])f.block(x,H+h,edge*z,.088,.089,length,runner)
  for(let k=1.066;k<depth;k+=1.057)f.block(x,H,edge*k,.096,1.217,.087,grey)
 }
 // A marker visible both from the platform and from street level.
 f.block(-.771,H,0,.104,2.995,.104,black)
 roundel(f,-.771,H+2.124,.081,1.204)
 roundel(kit.frame(at,0,-dir),.771,H+2.124,.081,1.204)
}

export function extension(scene,B,kit,r,id,name,m,y,art,roundel,display,stairs){
 const signs=artwork(art,id,name)
 const cross=(p,a,s)=>B.frame(p.x,p.z,p.dz*s,-p.dx*s,r.y(a))
 canopy(scene,kit,r,m,y,cross,signs,display)
 cases(kit,m,y,signs,id)
 trackside(kit,r,m,y,signs,id)
 const access=stops[id][4]
 for(const dir of id==='gilmn'?pair:[access]){
  stairs(B,r,kit,m+36*dir,y,18.5,2.44,dir)
  landing(kit,r,m,y,dir,roundel,id)
 }
}
