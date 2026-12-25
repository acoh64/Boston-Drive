// Keep all relief within the original threshold and sill projection.
// A door uses the same room coordinates as the adjacent glass.
export function fittings(display,face,count,sill,top){
 const {left:L,right:R,store:s}=display,{paint:{frame},w,seed}=s
 const {window,plane,box,pt,quad}=face
 const warm=display.timber&&seed%3!==0
 const glint=warm?'#dcc397':'#ccd0cd',metal=warm?'#98744c':'#7c8384'
 const dark='#191a1b',edge=warm?'#736458':'#5e696c'
 // Jamb linings, the closer and the underside of the recessed lintel.
 const a=L+.071,b=R-.071
 for(const x of [a,b]){
  quad(pt(x,.105,.094),pt(x,.105,.336),pt(x,top,.336),pt(x,top,.094),edge)
  plane(x-.014,x+.014,.127,top-.032,.159,glint)
 }
 quad(pt(a,top-.044,.068),pt(b,top-.044,.068),pt(b,top-.044,.329),pt(a,top-.044,.329),dark)
 plane(a,b,top-.121,top-.022,.122,frame)
 plane(a,b,top-.116,top-.099,.127,edge)
 plane(b-.309,b-.073,top-.113,top-.062,.139,metal)
 for(let i=0;i<count;i++){
  const l=a+i*(b-a)/count,r=l+(b-a)/count
  const handle=i?l+.115:r-.115
  window(l+.039,r-.039,.237,top-.111,true)
  for(const x of [l+.017,r-.017]){
   plane(x-.023,x+.023,.113,top-.105,.137,frame)
   plane(x-.021,x-.008,.131,top-.126,.142,edge)
  }
  plane(l,r,.104,.26,.144,frame)
  plane(l+.018,r-.018,.139,.232,.149,metal)
  plane(l+.023,r-.022,.212,.227,.154,glint)
  for(let j=0;j<4;j++){
   const x=l+(r-l)*(.21+.193*j),y=.151+.009*((seed+j)%5)
   plane(x-.037,x+.037,y,y+.006,.155,edge)
  }
  // Safety band, two standoffs and an edge highlight on the pull.
  plane(l+.041,r-.042,1.123,1.151,.109,edge)
  plane(l+.041,r-.042,1.147,1.158,.111,glint)
  for(const y of [.897,1.298])quad(pt(handle-.019,y,.111),pt(handle+.019,y,.111),pt(handle+.019,y,.213),pt(handle-.019,y,.213),metal)
  box(handle-.019,handle+.019,.872,1.327,.203,.239,metal)
  plane(handle-.014,handle-.003,.878,1.325,.242,glint)
  const h=i?l:r
  plane(h-.021,h+.021,.92,.958,.149,glint)
  plane(h-.006,h+.006,.933,.952,.152,dark)
 }
 // Anti-slip grooves and dark thresholds at the edges of the stone step.
 for(const d of [.176,.399,.441])quad(pt(a,.121,d),pt(b,.121,d),pt(b,.121,d+.014),pt(a,.121,d+.014),edge)
 for(const [l,r]of [[.179,L-.091],[R+.091,w-.179]]){
  if(r-l<.12)continue
  plane(l,r,.07,.108,.326,edge)
  plane(l,r,sill-.102,sill-.046,.326,dark)
  if(r-l<.67||sill<.29)continue
  const n=Math.ceil((r-l)/1.443)
  for(let j=0;j<n;j++){
   const x=l+(r-l)*j/n,y=x+(r-l)/n
   plane(x+.021,y-.021,.134,sill-.118,.327,edge)
   plane(x+.038,y-.038,.147,sill-.134,.33,frame)
  }
 }
}
