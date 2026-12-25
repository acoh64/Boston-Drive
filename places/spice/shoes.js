import {ink,rect} from '../../panels.js'
import {dice} from '../../architectural.js'

// The burgundy glass strip continues above the separate doorway at 550.
// Leave a glimpse of the window displays behind the metal grille.
export function shoes(V){
 const {art,f,glass}=V
 const chrome=0xbcb6a8,black=0x272526,ruby=0x542731,wood=0x946246
 function stamp(c,x,y,r,col){
  rect(c,x-r,y-r*1.33,r*2,r*2.63,col,r*.883)
  rect(c,x-r,y-r*1.37,r*2,r,col)
  for(let j=0;j<5;j++){
   c.beginPath();c.arc(x-r*.823+j*.404*r,y-r*(1.57+j*.048),(.119+j*.013)*r,0,2*Math.PI)
   c.fillStyle=col;c.fill()
  }
 }
 f.block(6.595,2.74,-.058,6.59,1.221,.254,0x50242c)
 for(let j=0;j<9;j++){
  f.panel(3.663+j*.724,2.803,.073,.703,1.107,j===0?0x773640:ruby,4)
  glass.panel(3.666+j*.724,2.803,.091,.712,1.114,0x412731)
 }
 const title=art.plate('Dance shoes',697,121,(c,w,h)=>{
  ink(c,'Teddy Shoes',350,59,92,541,'#dddcd2')
  for(const x of [47,649])stamp(c,x,61,29,'#e8e1d6')
 })
 title(f,5.961,3.197,.118,4.613,.81)
 f.block(4.245,3.163,.127,.489,.767,.033,0x392c2f)
 f.block(4.491,3.218,.129,.028,.617,.063,ruby)
 for(const y of [3.96,4.026])f.block(6.59,y,.067,6.599,.057,.2,0x564337,4)
 f.block(6.578,2.408,.097,5.45,.434,.396,chrome,4)
 f.block(6.59,2.809,.181,6.476,.147,.467,0x5c3826)
 f.block(7.087,2.917,.258,5.678,.307,.596,0xe0dbcb)
 for(let i=0;i<3;i++)f.block(7.084,2.934+.097*i,.561,5.679,.024,.017,0x9e9991)
 for(let i=0;i<10;i++)f.block(4.026+i*.521,2.694,.301,.512,.106,.007,i%4?0x918171:0xa17459,4)
 const tile=art.plate('Teddy',249,123,(c,w,h)=>{
  rect(c,0,0,w,h,'#e3e2db')
  for(const x of [29,220])stamp(c,x,66,20,'#143580')
  for(const [i,s]of ['Teddy','Shoes'].entries())ink(c,s,124,35+i*54,49,135,'#912c2b')
 })
 f.block(5.797,2.307,.385,1.375,.717,.161,chrome)
 tile(f,5.797,2.313,.476,1.357,.694)
 // Rusted, double-sided projecting blade.
 const r=dice(548)
 const blade=art.plate('Battered blade',355,226,(c,w,h)=>{
  rect(c,0,0,w,h,'#261b21')
  ink(c,'Teddy Shoes',178,74,108,319,'#fff5de','bold 112px Georgia')
  rect(c,71,139,218,52,'#eee6d1',21);ink(c,'DANCEWEAR',179,166,31,176,'#1f1a20')
  for(let i=0;i<96;i++){
   const x=r()*w,y=r()*h
   rect(c,x,y,3+25*r(),r()*5,'#9f654677')
   if(y<57)rect(c,x,0,r()*11,r()*25,'#ac6e3c')
  }
 })
 f.block(6.83,5.549,1.131,.227,1.253,1.846,0x623b27,4)
 for(const s of [-1,1]){
  const F=V.frame(6.83+s*.121,1.131,0,-s).f
  blade(F,0,5.598,.003,1.816,1.167)
  for(const y of [5.579,6.746])F.block(0,y,.018,1.841,.028,.022,0x855033)
 }
 for(const y of [5.72,6.547])f.block(6.83,y,.111,.123,.086,.491,black)
 f.block(6.59,-.331,-1.176,6.593,3,.162,0x2a2425)
 f.block(6.21,-.148,-.569,5.128,.204,1.32,0xac9d8c,4)
 for(const [x,w]of [[3.535,.44],[6.931,.12],[8.452,.132],[9.69,.307]]){
  f.block(x,-.238,-.196,w,2.932,.482,0xcec8b7,4)
  f.block(x,-.268,-.183,w+.012,.69,.484,0xa79d90,4)
 }
 for(const [x,w]of [[4.298,1.084],[7.629,1.217]]){
  f.block(x,-.161,.022,w,.324,.123,chrome)
  f.block(x,1.81,-.02,w,.113,.099,chrome)
  f.block(x,2.292,-.037,w,.067,.092,chrome)
  glass.panel(x,.131,-.039,w,2.131,0x55555a)
  for(const y of [.521,.938,1.36]){
   f.block(x,y,-.432,w,.027,.603,0x877363)
   for(let j=-1;j<=1;j++){
    const a=x+.336*j
    const c=[0x3e2228,0x5b4839,0xcc9d68,0x979389,0xb89b8a][Math.floor(r()*5)]
    f.lathe(a,-.299,[[.042,y+.023],[.071,y+.103],[.064,y+.169],[.043,y+.166],[.042,y+.111,black]],c,10)
    f.block(a+.062,y+.028,-.299,.185,.066,.131,c)
    f.block(a+.062,y+.02,-.299,.191,.023,.141,black)
   }
  }
 }
 f.panel(5.647,.084,-.964,.996,2.138,0x6e6c69,11)
 for(const x of [4.923,5.162,6.13,6.727])f.block(x,.062,-.896,.062,2.214,.099,chrome)
 f.block(5.627,2.159,-.896,1.241,.111,.134,chrome)
 f.block(5.224,.757,-.807,.034,.441,.025,chrome)
 // Open-weave security curtain in two sections.
 for(const [x,w]of [[5.294,3.161],[7.704,1.389]]){
  for(let j=0;j<29;j++)f.block(x,.154+j*.078,.091,w,.01,.009,0x868381)
  for(let j=0;j<w/.178;j++)f.block(x-w*.48+j*.178,.09,.1,.011,2.294,.008,0x7a7773)
 }
 f.block(9.157,1.97,-.034,1.357,.934,.199,wood,4)
 for(let j=0;j<11;j++)f.block(8.553+j*.118,1.992,.069,.116,.876,.023,[0x6d4a3a,0x925f42,0xa27b55,0x604537][j%4],1)
 f.panel(8.996,.071,-.277,1.012,1.883,0x515d67,11)
 for(const x of [8.528,9.457])f.block(x,.028,-.248,.058,1.947,.126,chrome)
 f.block(8.993,1.938,-.131,1.018,.075,.381,chrome)
 f.beam([8.639,.766,-.109],[8.639,1.092,-.109],.016,chrome)
 for(const y of [.766,1.092])f.beam([8.639,y,-.193],[8.639,y,-.109],.016,chrome)
 art.plate('550',119,64,(c,w,h)=>{
  rect(c,0,0,w,h,'#efefec');ink(c,'550',60,37,53,108,'#413a35')
 })(f,9.678,1.698,.074,.269,.13)
}
