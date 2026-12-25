import {stonework,iron,cedar,brown,pale,granite,copper} from './stonework.js'
import {ink,rect} from './panels.js'
const {PI,sin,cos}=Math
const sandstone=0x9a7b69,shadow=0x4d3930,dark=0x4b362c,cream=0xdacbb1,buff=0xc7ac94

// Trinity's silhouette, nave, roofs and towers follow the city survey.
// The front porch is opened up and built forward of the west windows.
export function trinity(B,F,art){
 const {arch,crest,curve,column,cross,triangle}=stonework(B,art)
 const entry=F(108.4,66.57,0,1)
 const {block,panel}=entry
 const floor=3.782
 for(let i=0;i<4;i++)block(0,2.74,1.28-i*.136,30.12,.587+i*.151,3.1-i*.273,0xa69c88,4)
 block(0,floor-.214,-1.81,30,.214,4.55,granite,4)
 panel(0,floor,-3.66,29.67,9.02,0x2c1c19)
 block(0,12.42,-1.684,29.612,.357,4.17,brown)
 let last=-14.87
 // Clip the spandrels to the three curved soffits. Shadowed double doors
 // stand 3.4 m behind the line of the outer columns.
 for(const [x,r,s]of [[-10.77,1.82,8.76],[0,2.557,9.1],[10.77,1.82,8.76]]){
  const l=x-r,R=x+r
  block((l+last)*.5,floor,-1.65,l-last,12.64-floor,3.474,0x906e57,5)
  last=R
  const pt=(i,top)=>entry.p(x+r*cos(i*PI/24),top?12.654:s+r*sin(i*PI/24),.092)
  for(let j=0;j<24;j++)B.poly([pt(j,0),pt(j,1),pt(j+1,1),pt(j+1,0)],buff)
  arch(entry,x,floor,s,r,{d:.256,depth:3.6,kind:'vault',edge:.412,rim:shadow,outer:sandstone})
  for(let i=0;i<3;i++)curve(entry,x,s,.277+i*.112,r+.388+i*.143,.151,i===1?cedar:brown,{depth:.18,alt:i===2?sandstone:null})
  const bar=r+.639
  for(const side of [-1,1]){
   for(let j=0;j<3;j++)column(entry,x+side*(r+.21+j*.304),.29+j*.142,floor+.84,s-floor-.84,.153,j%2?brown:sandstone,brown)
   block(x+side*bar,3.79,.42,1.42,.92,.941,0x84644e,5)
   block(x+side*bar,4.606,.475,1.493,.14,.952,brown)
   for(let j=0;j<3;j++)block(x+side*bar,s-.19+j*.145,.472,1.48+j*.093,.135,.974,brown)
  }
  const roof=s+r+.47
  crest(entry,x,roof,.223,2*r+3.8,2.35,buff,shadow)
  triangle(entry,x,roof,.235,2*r+2.85,1.861,sandstone)
  cross(entry,x,roof+2.117,.324,1.034)
  for(let j=-4;j<=4;j++)block(x+j*(r+1.69)*.25,roof+2.195-Math.abs(j)*.544,.303,.22,.266,.36,shadow)
  for(let j=0;j<2;j++){
   const z=-1.46-j*1.21
   entry.lathe(x,z,[[.05,s+.18],[.054,s-.28],[.27,s-.38],[.246,s-.96,0xf4c593,16],[.03,s-1.08]],iron,6)
  }
 }
 block(14.328,floor,-1.65,1.181,12.64-floor,3.474,sandstone)
 for(const side of [-1,1]){
  for(let j=0;j<2;j++){
   const x=side*(5.65+j*1.22)
   arch(entry,x,4.92,8.08,.412,{kind:'slats',edge:.204,depth:.208,d:.344})
   arch(entry,x,9.06,10.56,.413,{kind:'slats',edge:.196,depth:.197,d:.347})
   art.relief(entry,x,9.191,.237,.716,.716)
  }
  block(6.29*side,4.74,.244,2.92,.132,.436,shadow)
  block(6.29*side,8.6,.231,3.34,.286,.524,brown)
  for(let i=0;i<8;i++)block(side*(5.02+i*.354),8.941,.385,.116,.337,.196,brown)
  for(const i of [4.23,7.84,13.94]){
   const a=i*side
   column(entry,a,.524,floor+1.04,6.49,.183,cedar,brown)
   entry.lathe(a,.508,[[.208,11.264],[.331,11.588],[.23,12.566],[.04,13.185]],shadow,6)
  }
 }
 block(0,12.51,.192,29.889,.196,.694,brown)
 for(let i=0;i<89;i++)block(-14.55+i*.331,12.217,.281,.135,.315,.272,shadow)
 for(const u of [-13.52,-7.69,-3.54,3.54,7.69,13.52]){
  for(let i=0;i<=4;i++)block(u,3.279+.131*i,2.57-i*.55,.034,.836,.038,iron)
  entry.beam([u,4.092,2.57],[u,4.61,.37],.03,iron)
 }
 const notice=art.textures.plate('trinity-events',210,260,(c,w,h)=>{
  rect(c,0,0,w,h,'#482f2b')
  ink(c,'TRINITY',105,33,0,174,'#eedeb9','bold 30px Georgia')
  ink(c,'CHURCH',105,61,0,170,'#eedeb9','16px Georgia')
  rect(c,16,82,178,152,'#efe9da')
  ink(c,'All are welcome',105,122,0,155,'#4f3024','italic 22px Georgia')
  for(let i=0;i<5;i++)rect(c,46,153+i*9,118-(i%2)*16,3,'#817462')
 })
 for(const x of [-4.27,4.27])notice(entry,x,3.91,.948,.894,1.19)
 const outer=F(113.515,66.88,0,1)
 for(const side of [-1,1]){
  const x=side*10.916
  for(let i of [-1,1])arch(outer,x+i*1.284,18.28,22.511,.815,{edge:.377,outer:cedar})
  for(const [y,h,w,c]of [[17.84,.374,6.63,brown],[23.79,.684,6.56,brown],[24.67,.38,6.72,dark],[28.28,.613,6.72,dark]])
   outer.block(x,y,.195,w,h,.433,c)
  art.diamonds(outer,x,23.652,.43,6.57,1.054)
  for(const j of [-1,0,1]){
   const a=x+j*1.53
   arch(outer,a,25.034,27.088,.495,{kind:'slats',edge:.183})
   crest(outer,a,27.694,.176,1.76,1.05,buff,shadow)
  }
  outer.block(x,24.924,.166,6.46,.214,.382,sandstone)
  for(const j of [-1,1]){
   column(outer,x+j*3.076,.142,24.905,3.49,.17,brown,shadow)
   cross(outer,x+j*3.076,28.412,.115,.639)
  }
  const turret=F(117.63,66.987+side*10.85)
  cross(turret,0,side>0?36.87:35.848,0,1.05)
  for(let i=0;i<12;i++){
   const a=i*PI/6
   turret.beam([3.194*cos(a),28.731,3.194*sin(a)],[0,36.2,0],.067,brown,4)
  }
 }
 // Five-bay arcade flanked by pairs of lights in the two small towers.
 outer.block(0,12.8,-.049,16.121,11.79,.293,buff,5)
 for(let i=-2;i<=2;i++){
  arch(outer,i*2.574,13.41,19.187,.933,{d:.41,depth:.297,edge:.339,outer:brown,double:true})
  curve(outer,i*2.574,19.187,.556,1.27,.16,cedar,{depth:.114})
 }
 for(let i=0;i<6;i++){
  const x=(i-2.5)*2.574
  column(outer,x,.38,13.217,5.892,.17,brown,cedar)
  outer.block(x,19.047,.237,.717,.181,.736,sandstone)
 }
 for(const y of [12.891,21.029,23.112,24.372])outer.block(0,y,.21,16.237,.235,.613,brown)
 art.diamonds(outer,0,21.22,.18,15.97,1.913)
 for(let i=-8;i<=8;i++)art.relief(outer,i*.879,23.591,.205,.55,.55)
 crest(outer,0,24.667,.143,5.43,2.09,granite,brown)
 cross(outer,0,26.62,.227,.979)
 // Prominent crossing tower. Four matching galleries and central dormers.
 for(let j=0;j<4;j++){
  const u=cos(j*PI*.5),v=sin(j*PI*.5)
  const f=F(140.2-v*8.24,66.956+u*8.15,u,v)
  for(const i of [-2,-1,0,1,2]){
   const x=i*2.07
   arch(f,x,26.37,29.77,.651,{edge:.233,d:.337,kind:'glass'})
   arch(f,x,32.512,i?37.79:38.26,i?.691:.987,{edge:.299,d:.373,kind:'slats',double:true})
  }
  for(const y of [25.979,30.822,31.479,39.422,40.691])f.block(0,y,.193,13.54,.343,.526,brown)
  for(const a of [-5.48,-3.07,-1.22,1.22,3.07,5.48])column(f,a,.397,31.59,6.043,.173,brown,cedar)
  for(let i=0;i<19;i++)f.block(-5.624+i*.623,39.772,.157,.35,.427,.227,shadow)
  f.block(0,40.45,.359,4.1,2.49,.825,sandstone,5)
  crest(f,0,42.9,.773,4.25,2.712,buff,shadow)
  for(const i of [-1,0,1])arch(f,i*1.07,40.871,42.037,.351,{edge:.132,kind:'slats',d:.938})
  art.relief(f,0,43.292,.789,1.05,1.05)
  f.lathe(-7.34,-.898,[[1.72,24.805],[1.719,31.259],[1.765,31.334,brown],[1.779,31.661,cedar],[1.621,31.871],
   [1.629,40.655],[1.752,40.801,brown],[1.75,41.395,brown],[1.516,41.629,cedar]],granite,14,5)
  for(let i=0;i<3;i++)f.lathe(-7.34,-.898,[[1.751,26.76+i*3.52],[1.751,26.955+i*3.52]],sandstone,14)
  for(const a of [-.76,-.39,0,.39,.76])f.beam([a*6,41.627,-.492],[a*.281,58.628,-7.989],.045,cedar,4)
 }
 cross(F(140.204,66.945),0,58.53,0,2.22)
 for(const side of [1,-1]){
  const f=F(140.35,side===1?85.95:48.52,side,0)
  for(let j=-1;j<=1;j++){
   arch(f,j*3.572,10.84,16.904,1.257,{edge:.367,double:true})
   for(const t of [-1,1])arch(f,j*3.572+t*.576,5.311,6.621,.35,{edge:.105,posts:false})
  }
  for(const y of [4.23,7.332,9.972,18.593])f.block(0,y,.153,17.74,.273,.417,brown)
  art.diamonds(f,0,8.342,.135,17.757,.949)
  for(const j of [-1,1])f.beam([j*8.83,18.736,.152],[0,27.766,.152],.161,sandstone)
  arch(f,0,20.2,22.41,.86,{edge:.275})
 }
 // Parish hall and cloister face the Boylston sidewalk.
 for(const [x,z,u,v,w]of [[175.33,39.5,0,-1,33.27],[171.135,22.701,-1,0,8.36],[159.14,27.07,-1,0,15.65],[151.165,37.87,0,1,21.28]]){
  const f=F(x,z,u,v),n=Math.max(2,Math.round(w/3.81))
  for(let i=0;i<n;i++){
   const a=(i-(n-1)*.5)*w/n
   arch(f,a,5.181,7.11,.83,{d:.216,edge:.264,posts:false})
   arch(f,a,9.23,11.13,.731,{d:.251,edge:.247})
  }
  for(const y of [3.96,8.519,12.616])f.block(0,y,.083,w,.198,.382,brown)
 }
}

// The Campanile and the two gabled elevations of Old South meet at the
// Dartmouth corner. Its much smaller triple arcade sits west of the gable.
export function oldSouth(B,F,art){
 const {arch,crest,ring,flower,column,cross,curve}=stonework(B,art)
 const rock=0xc1af97,red=0x86503e,stone=0xe0cba6,archkit={pointed:true,outer:red,rim:granite,alt:red}
 const tower=F(-57.08,-22.986)
 for(let j=0;j<4;j++){
  const u=cos(j*PI*.5),v=sin(j*PI*.5)
  const f=F(-57.08-4.072*v,-22.986+4.072*u,u,v)
  const {block,panel}=f
  for(const y of [6.061,9.551,13.217,16.525,17.014,20.001,24.488,24.932,25.335,31.61,37.905,40.476,41.724,42.43,43.49,53.97,55.086,56.838])
   block(0,y,.158,8.352,.181,.43,red)
  for(const y of [40.54,42.754,43.129,53.971,57.121])block(0,y,.252,8.878,.359,.66,shadow)
  for(const side of [-1,1]){
   block(side*3.922,3.1,.146,.27,54.49,.356,red)
   for(let k=0;k<16;k++)block(side*3.895,5.4+k*3.077,.336,.49,.197,.14,buff)
   for(const y of [18.5,35.6])arch(f,side*.648,y,y+2.279,.392,{d:.384,edge:.208,rim:cedar,outer:red,pointed:true,kind:'slats',posts:false})
  }
  for(let i=-1;i<=1;i++){
   arch(f,i*2.077,44.612,51.233,.759,{...archkit,edge:.294,d:.49,depth:.332,double:true,kind:'vault'})
   arch(f,i*1.295,10.93,13.965,.396,{...archkit,edge:.171,d:.325})
  }
  for(let i=0;i<4;i++)column(f,-3.118+i*2.08,.441,44.371,6.965,.146,brown,cream)
  for(let i=-5;i<=5;i++){
   const x=i*.733
   block(x,41.089,.344,.279,1.63,.326,red)
   panel(x,55.561,.242,.493,.781,brown)
   art.relief(f,x,55.697,.261,.455,.472)
  }
  panel(0,27.278,.241,.198,1.417,shadow)
  f.beam([-4.068,57.479,0],[-.027,67.293,-4.03],.084,copper)
  f.lathe(-3.984,.072,[[.495,56.801],[.493,57.546],[.122,58.785],[.156,58.979],[.044,59.756]],0x5c6b62,4)
 }
 cross(tower,0,67.186,0,1.564)
 // Slender copper lantern and curved ribs above the crossing.
 const lantern=F(-32.986,-32.969)
 const shell=[]
 for(let j=0;j<=10;j++)shell.push([3.32*cos(j*PI/20),30.175+4.666*sin(j*PI/20)])
 lantern.lathe(0,0,[[3.33,28.689],[3.541,29.201],[3.593,29.831],[3.329,30.176],...shell.slice(1)],0x659487,24)
 for(let i=0;i<12;i++){
  const u=cos(i*PI/6),v=sin(i*PI/6)
  for(let j=1;j<shell.length;j++){
   const [a,y]=shell[j-1],[b,h]=shell[j]
   lantern.beam([a*u,y+.035,a*v],[b*u,h+.035,b*v],.053,0x355b57,4)
  }
  if(i%3===0)lantern.lathe(3.16*u,3.16*v,[[.159,29.033],[.172,31.263],[.012,32.573]],copper,6)
 }
 cross(lantern,0,34.824,0,1.2)
 function gable(f){
  const {panel,block}=f
  for(const y of [4.027,7.67,8.15,9.665,10.101,10.632,16.304])block(0,y,.118,18.44,.155,.325,red)
  for(const x of [-5.784,0,5.784]){
   arch(f,x,4.024,6.73,.919,{...archkit,d:.481,depth:.293,edge:.447})
   art.relief(f,x,6.883,.371,1.193,1.091)
  }
  for(const x of [-8.619,8.619]){
   block(x,3.205,.255,.774,16.76,.556,buff,5)
   block(x,17.63,.31,.888,.21,.807,red)
   f.lathe(x,.297,[[.641,19.44],[.629,20.013],[.254,21.3],[.083,21.7],[.138,21.881],[.027,22.203]],0x866c5c,4)
   f.beam([x,19.27,.205],[0,25.126,.205],.127,brown,4)
   f.beam([x,19.619,.205],[0,25.456,.205],.092,rock,4)
  }
  for(let i=-2;i<=2;i++)arch(f,i*1.552,10.594,15.142,.572,{...archkit,d:.51,depth:.37,edge:.19,double:true})
  for(let j=-3;j<=3;j++){
   const x=j*1.549
   block(x,10.174,.29,1.021,.269,.573,granite)
   if(Math.abs(j)>2)column(f,x,.282,10.59,5.044,.172,sandstone,stone)
  }
  for(const i of [-1,1])f.block(i*4.18,10.63,.247,.291,4.837,.396,brown)
  curve(f,0,15.464,.418,4.21,.273,brown,{pointed:true,depth:.23,alt:pale,steps:24})
  curve(f,0,15.464,.349,4.512,.096,red,{pointed:true,steps:24})
  flower(f,0,18.777,.311,1.845)
  for(let i=0;i<10;i++){
   const a=2*i*PI/10
   art.relief(f,2.347*cos(a),18.665+2.347*sin(a),.353,.348,.334)
  }
  for(let i=-7;i<=7;i++)f.block(i*1.062,24.546-Math.abs(i)*.696,.144,.307,.286,.46,shadow)
  cross(f,0,25.252,.179,1.01)
 }
 gable(F(-32.827,-19.068))
 gable(F(-19.504,-32.34,0,-1))
 const wing=F(-47.28,-20.073)
 // Retain the physical gap of the recessed portico behind the stone screen.
 wing.block(0,2.812,-1.713,10.896,.755,4.421,0x928674)
 wing.block(0,9.032,-1.717,11.111,.472,4.72,buff)
 wing.block(0,9.379,-1.718,11.374,.247,4.92,red)
 for(let i=-1;i<=1;i++){
  const x=i*3.399
  const back=F(-47.28+x,-23.65)
  arch(back,0,3.505,6.604,1.314,{kind:'doors',pointed:true,edge:.273})
  arch(wing,x,3.477,6.595,1.445,{...archkit,d:.572,depth:.493,edge:.307,kind:null,double:true})
  const pt=(a,top)=>wing.p(x+1.448*cos(a*PI/20),top?9.117:6.595+1.444*Math.sqrt(Math.max(0,2.7225-(.65+Math.abs(cos(a*PI/20)))**2)),.127)
  for(let j=0;j<20;j++)B.poly([pt(j,0),pt(j,1),pt(j+1,1),pt(j+1,0)],buff)
  wing.beam([x-1.43,6.58,.418],[x+1.43,6.58,.418],.033,iron)
  for(const d of [-1,1])for(let j=0;j<3;j++)ring(wing,x+d*(.135+.253*j),7.235-.18*j,.423,.163,.024,iron,10)
  arch(F(-47.28,-23.675),x,10.251,13.161,1.038,{...archkit,edge:.297})
 }
 for(let i=0;i<=3;i++){
  const x=(i-1.5)*3.399
  column(wing,x,.388,3.46,3.176,.25,granite,red)
  for(let j=0;j<4;j++)wing.lathe(x,.388,[[.256,3.811+j*.666],[.256,4.114+j*.666]],red,10)
 }
 for(let i=0;i<3;i++)wing.block(0,3.004,.744+i*.235,10.971,.394-i*.115,.371,granite)
 const south=F(-65.705,-19.879)
 arch(south,0,3.567,7.04,1.641,{...archkit,d:.654,depth:.455,edge:.545,double:true,kind:'doors'})
 flower(south,0,10.311,.468,.979)
 for(let j=-1;j<=1;j++)arch(south,j*2.214,13.143,15.601,.689,{...archkit,d:.429,edge:.197})
 for(const y of [3.701,11.767,12.163,17.984])south.block(0,y,.384,10.936,.233,.338,red)
 const corner=F(-21.8,-18.321)
 arch(corner,0,3.271,6.415,1.502,{...archkit,d:.665,depth:.412,edge:.399,kind:'doors',double:true})
 crest(corner,0,8.431,.49,4.594,3.134,buff,red)
 flower(corner,0,9.357,.561,.546)
 cross(corner,0,11.478,.487,.786)
 const plaque=art.textures.plate('old-south',498,268,(c,w,h)=>{
  rect(c,0,0,w,h,'#e6d8b9');rect(c,6,6,w-12,h-12,'#233031')
  ink(c,'OLD SOUTH',249,69,0,446,'#f1eada','bold 62px Georgia')
  ink(c,'CHURCH IN BOSTON',249,133,0,429,'#e6dac0','bold 37px Georgia')
  rect(c,50,169,398,2,'#ae9167');ink(c,'1669     •     ALL ARE WELCOME',249,208,0,425,'#eeeecc','24px Georgia')
 })
 const sign=F(-39.16,-16.5)
 for(const x of [-.947,.947])sign.block(x,3.133,0,.092,2.101,.092,iron)
 plaque(sign,0,4.02,.069,2.232,1.201)
 for(let i=0;i<117;i++){
  const x=-8.764+i*.151
  if(Math.abs(x+6)<1.41)continue
  const f=F(-32.76,-16.832)
  f.panel(x,3.35,0,.029,1.096+(i%4===0?.178:0),iron)
 }
 const fence=F(-32.76,-16.854)
 for(const y of [3.516,4.287])fence.block(0,y,0,17.854,.042,.071,iron)
}
