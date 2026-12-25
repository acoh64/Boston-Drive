import {M,cream,gold,iron,ivory,bronze,oak,ebony,honey} from './finishes.js'
import {ink,rect} from '../../panels.js'
import {random} from '../../roads.js'
const {PI,cos,sin,ceil,max,round}=Math

// A reveal is built as well as the face, so the openings have a real
// thickness from the stairs and when looking along the wall.
export function archivolt(B,f,x,y,r,width,z,depth,col,finish=M.marble,n=20){
 function point(t,R,d){return f.p(x+cos(t)*R,y+sin(t)*R,d)}
 for(let i=0;i<n;i++){
  const t=PI*i/n,u=PI*(i+1)/n
  const a=point(t,r,z),b=point(u,r,z),c=point(u,r+width,z),d=point(t,r+width,z)
  B.poly([a,b,c,d],col,finish,null,i%2?.94:1)
  if(depth){
   B.poly([a,b,point(u,r,z-depth),point(t,r,z-depth)],col,finish,null,.71)
   B.poly([c,d,point(t,r+width,z-depth),point(u,r+width,z-depth)],col,finish,null,.86)
  }
 }
}
export function spandrel(B,f,x,y,r,z,top,col,finish=M.marble,n=20){
 for(let i=0;i<n;i++){
  const a=i*PI/n,b=(i+1)*PI/n,l=x+r*cos(a),u=x+r*cos(b)
  B.poly([f.p(l,y+r*sin(a),z),f.p(u,y+r*sin(b),z),f.p(u,top,z),f.p(l,top,z)],col,finish)
 }
}
export function windowBay(B,f,x,bottom,y,r,z=0){
 const h=y+r-bottom
 const H=(y-bottom)/h
 const v=(a,b)=>f.p(x+a,b,z)
 B.poly([v(-r,bottom),v(r,bottom),v(r,y),v(-r,y)],0xfffdf8,M.window,[0,0,1,0,1,H,0,H])
 for(let i=0;i<24;i++){
  const a=i*PI/24,b=(i+1)*PI/24
  const p=t=>v(r*cos(t),y+r*sin(t))
  B.poly([v(0,y),p(a),p(b)],0xfffdf8,M.window,
   [.5,H,.5+.5*cos(a),H+r*sin(a)/h,.5+.5*cos(b),H+r*sin(b)/h])
  if(i%4===0)f.beam([x,y,z+.035],[x+r*cos(a),y+r*sin(a),z+.035],.024,iron,5)
 }
 archivolt(B,f,x,y,r*.405,.038,z+.067,.062,iron,0,14)
 for(const i of [-1,0,1])f.block(x+i*r*.5,bottom,z+.048,.048,y-bottom,.066,iron)
 for(let i=1;i<=3;i++)f.block(x,bottom+(y-bottom)*i/3,z+.058,r*2,.055,.076,iron)
 archivolt(B,f,x,y,r-.062,.105,z+.097,.124,iron,0)
 for(const side of [-1,1])f.block(x+side*r,bottom,z+.043,.12,y-bottom,.134,iron)
}
export function post(f,x,z,h,r,shaft=cream,metal=gold){
 const y=h-r*1.48
 f.block(x,0,z,r*2.91,.137,r*2.91,shaft,M.marble)
 f.lathe(x,z,[[r*1.39,.137],[r*1.39,.212],[r*1.09,.282],[r*1.12,.347],
  [r,.419],[r*.921,y],[r*1.078,y+r*.11,metal,M.brass],[r*1.05,y+r*.265],
  [r*1.32,y+r*.94],[r*1.38,y+r*1.16,metal,M.brass]],shaft,16,M.marble)
 for(let i=0;i<10;i++){
  const a=2*PI*i/10
  f.beam([x+cos(a)*r,y+r*.26,z+sin(a)*r],[x+cos(a)*r*1.43,y+r*1.06,z+sin(a)*r*1.43],r*.11,metal,5)
 }
 f.block(x,h-.33*r,z,3.13*r,.33*r,3.13*r,shaft,M.marble)
}
export function doors(f,x,z,w,h,material=oak){
 for(const s of [-1,1]){
  const a=x+s*w*.25
  f.block(a,0,z,w*.5-.016,h,.115,material,M.oakZ)
  for(const j of [0,1,2]){
   const y=.14+(h-.18)*j/3
   f.block(a,y,z+.06,w*.5-.227,h*.258,.019,ebony,M.oak)
   f.block(a,y+.046,z+.083,w*.5-.303,h*.258-.093,.036,material,M.oakZ)
  }
  f.block(x+s*.133,.881,z+.104,.101,.372,.033,gold,M.brass)
  f.block(x+s*.133,.917,z+.168,.042,.298,.062,bronze,M.brass)
 }
}
export function wallLight(f,x,y,z,r=.131){
 f.block(x,y-.114,z,.115,.412,.098,bronze,M.brass)
 f.beam([x,y,z],[x,y+.279,z+.31],.032,gold,6)
 f.lathe(x,z+.31,[[.039,y+.164],[.078,y+.231],[.062,y+.381],
  [r*1.023,y+.422],[r,y+.456],[r*.6,y+.481],[r*.84,y+.507,0xffeca7,M.globe],
  [r*.88,y+.626,0xffeca7,M.globe],[r*.535,y+.74,0xffeca7,M.globe],[.002,y+.777,0xffeca7,M.globe]],gold,9,M.brass)
}
export function legend(art,words,panelColor='#624128',inkColor='#ffe19f'){
 return art.plate('Lettering '+words,262,38,(c,w,h)=>{
  if(panelColor)rect(c,0,0,w,h,panelColor)
  ink(c,words,w/2,h/2+1,0,w-6,inkColor,'bold 29px Georgia, serif')
 })
}

// The shelves have deep dividers and a different edge to each shelf.
// Individual gilt bindings use a few interchangeable strips in one atlas.
export function spines(art,id){
 return art.plate('bindings '+id,484,112,(c,w,h)=>{
  const rng=random(127+id*197681)
  const palette=['#492623','#355046','#9f5734','#9e7648','#886449','#782d22','#5c2418','#394952','#705b35',
   '#473c34','#39523f','#7f793f','#852e1a','#5d3028','#a18861','#442314','#27272b']
  rect(c,0,0,w,h,'#211710')
  let x=2,tint,len=0,H=0
  while(x<w){
   if(len<=0){
    tint=palette[Math.floor(palette.length*rng())]
    len=rng()<.34?3+6*rng():1
    H=78+30*rng()
   }
   const b=8+18*rng(),y=h-H+3*rng(),foil=rng()>.13?'#ecc789':'#beac8a'
   c.save()
   c.translate(x,h)
   if(rng()>.93)c.rotate(-.067)
   rect(c,0,y-h,b-1,H,tint)
   rect(c,0,y-h,b*.15,H,'#ecbb8270')
   rect(c,b*.72,y-h,b*.24,H,'#150f1080')
   for(const at of [4,7,22,H-5])rect(c,1,y-h+at,b-3,.857,foil)
   for(let j=0;j<4;j++)rect(c,2,y-h+11+2.32*j,(b-4)*(.49+rng()*.52),.92,foil)
   if(rng()>.29)rect(c,1,-15,b-3,8,'#e0d3bd')
   if(rng()>.34)rect(c,b*.31,y-h+36,b*.37,10,'#fae3ae70')
   c.restore()
   x+=b
   len--
  }
  const shadow=c.createLinearGradient(0,0,0,h)
  shadow.addColorStop(0,'#060605cc')
  shadow.addColorStop(.44,'#08050309')
  shadow.addColorStop(.9,'#40220c10')
  shadow.addColorStop(1,'#1107044a')
  rect(c,0,0,w,h,shadow)
 })
}
export function bookcase(f,art,x,z,width,seed,h=2.821,panels=false){
 const n=max(1,round(width/1.072)),w=width/n,rows=ceil((h-.4)/.362)
 const step=(h-.419)/rows
 f.block(x,0,z+.191,width,.152,.468,0x803f32,M.marble)
 f.block(x,.152,z+.186,width,.095,.454,ebony,M.oak)
 f.block(x,.247,z+.108,width,h-.277,.181,ebony,M.oak)
 for(let i=0;i<n;i++){
  const a=x-width*.5+w*(i+.5)
  if(panels){
   f.block(a,.333,z+.204,w-.1,h-.63,.102,oak,M.oak)
   f.block(a,.461,z+.267,w-.24,h-.891,.067,honey,M.oak)
  }else for(let k=0;k<rows;k++){
   const y=.261+k*step,id=(seed+i*5+k*7)%9
   spines(art,id)(f,a,y,z+.268,w-.059,step-.012,0xfff1da,.87+.135*((k+i)%2))
  }
 }
 for(let i=0;i<=n;i++)f.block(x-width*.5+i*w,.23,z+.249,.076,h-.301,.321,oak,M.oakZ)
 if(!panels)for(let k=0;k<=rows;k++)f.block(x,.238+k*step,z+.316,width,.031,.148,k%2?honey:oak,M.oak)
 for(const [y,t,g,c]of [[h-.139,.091,.39,oak],[h-.053,.053,.483,honey],[h,.033,.43,ebony]])
  f.block(x,y,z+g/2,width+.047,t,g,c,M.oak)
}
