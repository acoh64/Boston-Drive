// Low-cost window silhouettes for smaller categories in the survey.
const dark='#252830',metal='#beccce',bronze='#c4955c',cream='#eee1be'
function bicycle(p,x,y,scale){
 const {oval,rod,pick}=p
 const hue=pick(['#ab4130','#d2a244','#447d8b','#74934d'])
 const ox=u=>x+u*scale,oy=a=>y+a*scale
 const bar=(a,b,c,d,color=hue,t=.046)=>rod(ox(a),oy(b),ox(c),oy(d),t*scale,color)
 for(const s of [-1,1])for(const [r,color]of [[.337,dark],[.296,metal],[.274,'#383839'],[.032,metal]]){
  oval(ox(.514*s),oy(.337),r*scale,r*scale,color)
 }
 bar(-.514,.337,-.078,.329);bar(-.514,.337,-.182,.823);bar(-.078,.329,-.205,.94)
 bar(-.182,.823,.357,.796);bar(-.078,.329,.377,.702);bar(.514,.337,.316,.98)
 bar(.321,.972,.457,.985,dark,.051);bar(-.294,.933,-.122,.928,dark,.062)
 oval(ox(-.078),oy(.329),.094*scale,.094*scale,dark)
 bar(-.108,.283,.014,.397,metal,.025)
}
function guitar(p,x,y){
 const {fill,oval,pick}=p
 const color=pick(['#b36432','#82402f','#d99d49','#ba7b48'])
 for(const [t,w,h]of [[.174,.212,.181],[.398,.168,.128]])oval(x,y+t,w,h,color)
 oval(x,y+.321,.079,.073,bronze);oval(x,y+.321,.071,.068,dark)
 fill(x-.055,y+.447,.11,.612,dark)
 fill(x-.066,y+.992,.132,.147,color)
 fill(x-.101,y+.148,.202,.041,dark)
 for(const s of [-1,1])fill(x+s*.024,y+.154,.012,.862,cream)
}
function studio(p,front){
 const {l,r,w,h,fill,plant,paint,picture,store:{kind}}=p
 if(front){
  plant((l+r)/2,.021,Math.min(1.66,(r-l)*1.27))
  return
 }
 fill(0,0,w,h,kind==='shop'?'#d7c8aa':'#766551')
 for(let x=.129;x<w-.75;x+=1.461)picture(x,1.341,.719,Math.min(h-1.651,.827))
 fill(0,.113,w,.867,paint.frame)
 fill(0,.749,w,.091,paint.bg)
 fill(0,.953,w,.089,cream)
 fill(w*.522,1.046,.148,.346,dark)
 fill(w*.528-.133,1.207,.418,.279,dark)
}
function posters(p,x){
 const {fill,pick,oval,shape}=p
 const top=1.835
 fill(x-.347,.718,.694,1.227,dark)
 fill(x-.316,.766,.632,1.132,bronze)
 fill(x-.286,.81,.572,1.042,pick())
 oval(x,1.411,.203,.238,cream)
 shape(dark,x-.181,1.137,x-.121,1.611,x+.151,1.422,x+.268,1.026)
 for(let j=0;j<3;j++)fill(x-.18,top-.078-j*.046,.395-j*.061,.022,cream)
 fill(x-.222,.931,.444,.053,cream)
}
function tools(p,x,y){
 const {fill,pick,rod}=p
 for(const j of [-1,0,1]){
  const a=x+j*.197
  fill(a-.083,y,.166,.237,pick())
  fill(a-.093,y+.201,.186,.043,metal)
  fill(a-.086,y+.084,.172,.057,cream)
  rod(a-.078,y+.212,a,y+.321,.012,dark)
  rod(a+.069,y+.212,a,y+.321,.012,dark)
 }
}
export function specialties(p,front){
 const {type,w,h,fill,rod,l,r,lamp}=p
 if(type==='studio')return studio(p,front)
 const stage=type==='stage',bike=type==='bicycle',kit=type==='tools'
 const a=front?l:.083,b=front?r:w-.083
 const n=Math.max(1,Math.floor((b-a)/(stage?.906:bike?1.798:kit?.669:.531)))
 const cell=(b-a)/n
 if(!front)fill(0,0,w,h,stage?'#672d2d':kit?'#816951':'#413736')
 if(front&&stage){
  fill(a,.536,b-a,.034,'#852c2a')
  for(const x of [a,b-.042]){
   fill(x,.09,.056,.753,bronze)
   fill(x-.066,.061,.176,.092,dark)
  }
  return
 }
 if(front||kit)fill(a,.023,b-a,.284,'#65513a')
 for(let i=0;i<n;i++){
  const x=a+cell*(i+.5)
  if(bike){
   const y=front?.318:.177
   bicycle(p,x,y,Math.min(1,cell*.536))
   if(!front)bicycle(p,x,y+1.086,Math.min(1,cell*.531))
  }else if(kit){
   for(let y=.344;y<(front?.994:h-.461);y+=.437){
    fill(x-cell/2,y-.049,cell,.052,metal)
    tools(p,x,y)
   }
   if(!front){
    rod(x,h-.491,x+.116,h-.193,.051,bronze)
    fill(x+.021,h-.237,.197,.089,dark)
   }
  }else if(stage)posters(p,x)
  else guitar(p,x,front?.308:.665+.316*(i%2))
  if(!front&&i%2===0)lamp(x,h-.437,.874)
 }
}
