// The games room on an open-mic night. Dimensions are game metres, with
// negative depth running away from Charles Street. See tools/shops/pubInside.md.
export function stageArt(c,tile,box,disc,text){
 tile('stage',0,1024,1536,368,(w,h)=>{
  const cx=w/2,cy=h/2
  const fade=c.createRadialGradient(cx,cy,4,cx,cy,825)
  fade.addColorStop(0,'#391129');fade.addColorStop(1,'#130f20')
  box(0,0,w,h,fade)
  c.strokeStyle='#e5a868';c.lineWidth=5
  c.beginPath();c.roundRect(14,14,w-28,h-28,35);c.stroke()
  c.lineWidth=2;c.strokeStyle='#a3533a'
  c.beginPath();c.roundRect(28,28,w-56,h-56,27);c.stroke()
  for(const x of [133,w-133]){
   c.fillStyle='#ffc771'
   c.beginPath()
   for(let k=0;k<10;k++){
    const a=k*Math.PI/5-Math.PI/2,r=k%2?26:62
    c.lineTo(x+Math.cos(a)*r,212+Math.sin(a)*r)
   }
   c.fill()
   for(const k of [-1,1])disc(x+77*k,212,6,'#f6b070')
  }
  for(const x of [115,1061])for(const y of [78,90])box(x,y,360,3,'#af6947')
  text('B E A C O N   H I L L   P U B',cx,87,54,555,'#ffcf96','bold Georgia')
  c.shadowColor='#ff194e'
  for(const [blur,col] of [[52,'#ff1859'],[19,'#ff527b'],[5,'#ffe0ca']]){
   c.shadowBlur=blur
   text('K A R A O K E',cx,225,212,1032,col,'bold Georgia')
  }
 })
 tile('speaker',1536,1024,372,372,()=>{
  box(0,0,372,372,'#150f18')
  for(const [r,color] of [[171,'#41313c'],[168,'#131122'],[154,'#5a4352'],[148,'#16111b'],[135,'#2f2431'],[121,'#201726'],[59,'#16111b'],[50,'#44313e']])disc(186,186,r,color)
  for(let x=8;x<370;x+=12)for(let y=8;y<370;y+=12)disc(x,y,3,'#0f0a14')
 })
}
export function pubStage(M,A,sign,deck){
 const {p,beam,lathe,block,panel}=A,mid=8.575,brass=0xbd914a,iron=0x201421
 // Oiled board riser, a shallow step, edge trim, footlights.
 block(mid,.111,-10.58,4.33,.265,2.65,0x6b291f)
 for(let j=0;j<15;j++)deck(mid,-9.365-j*.176,.382,4.3,.172,j%3?0xaa5333:0x913f29)
 block(mid,.321,-9.238,4.306,.042,.05,brass)
 block(mid,.114,-9.102,1.575,.125,.344,0x8b412a)
 block(mid,.213,-8.942,1.575,.023,.035,brass)
 // Deep curtain folds, scalloped valance and brass hangers.
 for(let j=0;j<96;j++){
  function fold(k,y,band){
   const x=(k-48)/48
   const wave=Math.sin(k*Math.PI/3)
   return p(mid+x*2.176,y-.09*band*Math.cos(x*Math.PI*3),-11.568+.041*wave+.13*Math.pow(x,6)+.142*band)
  }
  for(const band of [0,1]){
   const y=band?2.935:.38
   M.poly([fold(j,y,band),fold(j+1,y,band),fold(j+1,3.048,band),fold(j,3.048,band)],
    band?0xb42734:0x981a37,0,null,.71+.27*Math.cos((j+.5)*Math.PI/3))
  }
 }
 beam([6.49,2.96,-9.79],[10.65,2.96,-9.79],.041,iron,8)
 for(const side of [-1,1]){
  const x=mid+side*1.796
  block(x,.382,-10.275,.558,1.385,.562,iron)
  for(const y of [.49,1.093])sign(A,'speaker',x,y,-9.986,.5,.5)
  panel(x,1.633,-9.978,.111,.038,brass)
  for(let i=0;i<3;i++){
   const a=x-side*(i*.333+.09)
   lathe(a,-9.79,[[.107,2.669],[.108,2.9],[.06,2.947]],iron,8)
   deck(a,-9.79,2.667,.151,.151,[0xff618b,0xffda8b,0x5bcfff][i],11)
  }
  for(let i=0;i<12;i++){
   const a=mid+side*(.104+i*.174)
   panel(a,.277,-9.198,.044,.036,0xfee1a6,11)
   panel(a,2.801,-11.159,.042,.037,i%2?0xff8d68:0xffe6aa,11)
  }
 }
 block(mid,2.053,-11.335,3.284,.822,.195,iron)
 sign(A,'stage',mid,2.066,-11.229,3.25,.79)
 // Spare mic, stand, mic cable and monitor on the left.
 const x=mid-.886
 lathe(x,-9.897,[[.205,.382],[.182,.426],[.037,.451],[.022,1.37],[.029,1.409,brass],[.018,1.86]],iron,10)
 beam([x-.075,1.805,-9.897],[x+.193,1.948,-9.967],.036,iron,8)
 beam([x+.175,1.939,-9.967],[x+.277,1.993,-9.982],.056,0xe2d4c9,8)
 beam([x-.073,1.806,-9.898],[x-.188,.58,-9.864],.009,iron)
 beam([x-.188,.58,-9.864],[x-.475,.394,-9.706],.009,iron)
 block(mid+1.133,.385,-9.655,.639,.245,.429,iron)
 for(let k=0;k<11;k++)panel(mid+.876+k*.051,.4,-9.436,.022,.201,0x534150)
}
