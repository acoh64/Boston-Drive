import {rect,ink} from '../../../panels.js'
import {dice} from '../../../architectural.js'

const jackets=[
 ['WALDEN','THOREAU','#205c4c','pond'],
 ['LITTLE','WOMEN','ALCOTT','#7f312a','house'],
 ['POEMS','EMERSON','#34497d','star'],
 ['MOBY DICK','MELVILLE','#163549','ship'],
 ['THE SCARLET','LETTER','HAWTHORNE','#5c2522','monogram'],
 ['BOSTON','& ENVIRONS','A GUIDE','#304544','tower'],
 ['THE','BOSTONIANS','HENRY JAMES','#694136','tower'],
 ['TWO YEARS','BEFORE THE MAST','R. H. DANA','#282948','ship'],
 ['THE HOUSE','OF THE SEVEN GABLES','HAWTHORNE','#38423b','house']
]

const {PI,cos,sin}=Math
function emblem(c,x,y,n,style,gilt){
 c.save()
 c.translate(x,y);c.scale(n,n)
 c.fillStyle=c.strokeStyle=gilt
 c.lineWidth=.023
 const path=(points,filled)=>{
  c.beginPath()
  for(const a of points)c.lineTo(...a)
  if(filled)c.fill();else c.stroke()
 }
 if(style==='monogram')ink(c,'A',0,.062,1.7,1.51,gilt,'italic bold 1.68px Georgia, serif')
 if(style==='star'){
  for(let i=0;i<8;i++){
   c.rotate(PI/4)
   path([[0,-.87],[.094,-.19],[0,0],[-.094,-.19]],true)
  }
 }
 if(style==='ship'){
  path([[-.88,.411],[.8,.365],[.54,.58],[-.65,.58]],true)
  path([[-.12,.309],[-.12,-.836],[.68,.297]],true)
  path([[-.24,.301],[-.24,-.5],[-.711,.31]],true)
  path([[-.89,.742],[-.45,.68],[0,.742],[.58,.68],[.84,.742]])
 }
 if(style==='house'||style==='tower'){
  for(let i=0;i<3;i++){
   const a=(i-1)*.419,h=style==='tower'&&i===1?.863:.228
   path([[a-.216,.563],[a-.216,-h+.171],[a,-h],[a+.216,-h+.171],[a+.216,.563]])
   rect(c,a-.098,.095,.196,.182,gilt)
  }
  path([[-.791,.583],[.785,.583]])
 }
 if(style==='pond'){
  for(let i=0;i<5;i++){
   const a=(i-2)*.305,h=.38+cos(i*2.116)*.284
   path([[a-.15,.078],[a,-h],[a+.15,.078]],true)
   path([[a,-.1],[a,.207]])
   path([[a-.14,.26],[a+.14,.245]])
   path([[a-.1,.34],[a+.03,.346]])
   path([[a-.14,.451],[a,.45]])
  }
 }
 c.restore()
}
function cover(c,w,h,data){
 const [title,...rest]=data,style=rest.pop(),tint=rest.pop(),author=rest.pop()
 const gilt='#ffdf9a'
 rect(c,0,0,w,h,tint)
 c.strokeStyle=gilt;c.lineWidth=1.4
 for(const x of [7,10])c.strokeRect(x,x,w-x*2,h-x*2)
 rect(c,0,0,5,h,'#20171366')
 const heading=(s,y,n)=>ink(c,s,w*.51,h*y,n,w-28,gilt,'bold '+n+'px Georgia, serif')
 heading(title,rest.length?.211:.254,21)
 if(rest.length)heading(rest[0],.322,17)
 heading(author,.826,14)
 c.strokeStyle=gilt;c.lineWidth=1
 c.beginPath();c.arc(w/2,h*.565,w*.213,0,2*PI);c.stroke()
 emblem(c,w/2,h*.564,w*.202,style,gilt)
 const rand=dice(data.length*1690+style.length*331)
 for(let i=0;i<380;i++)rect(c,rand()*w,rand()*h,rand()*1.32,rand()*2,'#e4c29936')
}

function photograph(c,w,h,dusk){
 const rand=dice(dusk?776:381)
 rect(c,0,0,w,h,dusk?'#c3aa83':'#c9c5ba')
 const fill=dusk?'#5a4433':'#4a4f4d'
 for(let i=0;i<21;i++){
  const x=i*.049*w,y=h*(.438+rand()*.137),col=i%4?'#675953':'#827568'
  rect(c,x,y,w*.061,h*.782-y,col)
  for(let j=0;j<3;j++)rect(c,x+3,y+4+j*9,4,6,rand()<.66?fill:'#eedfbd')
 }
 const X=dusk?w*.59:w*.352
 rect(c,X-9,h*.322,18,h*.43,fill)
 rect(c,X-12,h*.327,24,3,fill)
 rect(c,X-7,h*.29,14,h*.032,fill)
 c.beginPath();c.moveTo(X-8,h*.297);c.lineTo(X,h*.094);c.lineTo(X+8,h*.297);c.fillStyle=fill;c.fill()
 rect(c,0,h*.712,w,h*.067,fill)
 for(let i=0;i<9;i++){
  const x=i*w*.113,Y=.776*h
  c.strokeStyle=fill;c.lineWidth=6;c.beginPath();c.arc(x+12,Y,12,PI,2*PI);c.stroke()
  rect(c,x,Y,3,11,fill)
 }
 for(let j=0;j<440;j++){
  const x=w*rand(),y=.79*h+.208*h*rand()
  rect(c,x,y,rand()*11,.6,rand()>.46?'#fff6':'#0006')
 }
 for(let k=0;k<660;k++)rect(c,rand()*w,rand()*h,1,1,'#24170b62')
}
function label(text,sub){
 return(c,w,h)=>{
  rect(c,0,0,w,h,'#fff4d3')
  rect(c,3,3,w-6,h-6,'#603038')
  rect(c,5,5,w-10,h-10,'#fff1c4')
  ink(c,text,w*.5,h*.35,22,w-17,'#722129','bold 25px Georgia, serif')
  ink(c,sub,w*.5,h*.728,22,w-25,'#282123','italic 21px Georgia, serif')
 }
}
export function paper(art){
 const photos=[0,1].map(n=>art.plate('Waterfront study '+n,222,140,(c,w,h)=>photograph(c,w,h,n)))
 const covers=jackets.map((data,i)=>art.plate('Boston binding '+i,116,163,(c,w,h)=>cover(c,w,h,data)))
 const paperback=art.plate('Bargains',246,74,label('VINTAGE PAPERBACKS','50¢ each'))
 const silver=art.plate('Photography',236,76,label('NEW & OLD','PHOTOGRAPHY'))
 const shelf=art.plate('Rare books',196,72,label('RARE BOOKS','Third floor'))
 return {photos,covers,paperback,silver,shelf}
}
