const {sin,cos,PI}=Math
const steel=0x919795,tyre=0x22262a,blue=0x2367a6,ink=0x172532
// Positive x is forward. Docked and moving bikes share the saddle and
// handlebar positions. Use only a few rings for the steel rims.
export function bicycle(B,f,x,y,z,color=blue,hire=false){
 const bar=(a,b,r=.032,c=color)=>f.beam([x+a[0],y+a[1],z+(a[2]||0)],[x+b[0],y+b[1],z+(b[2]||0)],r,c,5)
 const point=(a,b,d)=>f.p(x+a,y+b,z+d)
 const N=18
 for(const s of [-1,1]){
  const cx=s*.529,cy=.355
  const p=(i,r,d=0)=>point(cx+cos(i*2*PI/N)*r,cy+sin(i*2*PI/N)*r,d)
  for(let i=0;i<N;i++){
   const side=(a,b,d,e,c)=>B.poly([p(i,a,d),p(i+1,a,d),p(i+1,b,e),p(i,b,e)],c)
   side(.352,.352,-.036,.036,tyre)
   side(.31,.298,.014,.014,steel)
   side(.31,.352,.014,.036,tyre)
   side(.31,.352,-.014,-.036,tyre)
   if(i%2===0)B.poly([p(i,.298),p(i+.06,.298),point(cx+.019,cy,0),point(cx,cy,0)],steel)
  }
  bar([cx,cy,-.074],[cx,cy,.074],.047,steel)
 }
 bar([-.527,.346],[-.171,.715])
 bar([-.53,.337],[0,.292])
 bar([.012,.292],[-.186,.766],.043)
 bar([-.152,.691],[.339,.736],.042)
 bar([.342,.681],[.005,.292],.059)
 bar([-.176,.72],[-.254,.957],.022,steel)
 f.block(x-.21,y+.909,z,.273,.069,.155,tyre)
 bar([.535,.357],[.313,.835])
 bar([.313,.828],[.241,1.04],.029,steel)
 bar([.261,1.041,-.276],[.261,1.041,.276],.025,steel)
 for(const s of [-1,1])bar([.26,1.042,s*.258],[.124,1.044,s*.283],.029,tyre)
 if(hire){
  f.block(x+.514,y+.734,z,.316,.189,.411,ink)
  f.block(x+.511,y+.914,z,.384,.048,.429,steel)
  for(const s of [-1,1]){
   const d=.057*s
   B.poly([point(-.853,.375,d),point(-.211,.375,d),point(-.346,.654,d),point(-.722,.66,d)],color)
   f.block(x-.544,y+.528,z+s*.063,.287,.052,.015,0xe9edec)
   f.block(x-.544,y+.477,z+s*.063,.153,.023,.017,0xa4e0de)
  }
  f.block(x-.795,y+.653,z,.136,.098,.126,0xbe2323)
 }
}

export function dock(B,S,art,x,z,N,dir=1,seed=0){
 const f=S.ground(x,z,dir,0)
 const brand=art.plate('bike-share',211,66,(c,W,H)=>{
  c.fillStyle='#194a8d';c.fillRect(0,0,W,H)
  c.fillStyle='#fff';c.textAlign='center';c.font='bold 34px Arial';c.fillText('BLUEbikes',105,46,193)
 })
 const n=1.104*(N+.7)
 f.block(n*.5-.481,-.04,-.137,n,.146,1.198,steel)
 const a=-1.41
 f.block(a,.037,0,.452,1.491,.362,ink)
 f.block(a,.794,.213,.368,.458,.097,0xaaa99d)
 f.block(a,.873,.268,.273,.246,.034,0x536f77)
 f.block(a,1.334,0,.619,.238,.376,blue)
 brand(f,a,1.352,.199,.595,.185)
 f.block(a,1.55,0,.067,1.221,.077,ink)
 f.block(a,2.661,0,.968,.102,.684,ink)
 for(let k=-3;k<=3;k++)f.block(a+.126*k,2.758,0,.118,.016,.628,0x32475b)
 for(let i=0;i<N;i++){
  const b=i*1.104
  for(const s of [-1,1]){
   const u=b+s*.112
   f.block(u,.069,0,.139,.763,.314,0x737e80)
   f.block(u,.826,0,.164,.067,.343,ink)
   f.block(u,.783,.164,.109,.067,.031,i%3?0x549252:0xc0b340)
  }
  if(sin(49*i+seed)<-.042){
   const frame=S.ground(x+b*dir,z-.661*dir,0,dir)
   bicycle(B,frame,0,.092,0,blue,true)
  }
 }
}
