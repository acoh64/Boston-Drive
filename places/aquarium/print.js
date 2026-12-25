// A miniature cutaway looking through the Giant Ocean Tank's blue windows.
export function aquariumPrint({c,box,poly,ring,words,beam,haze}){
 const ink='#0a1830',blue='#143650',sun='#ffe8a6',mint='#8de4cf'
 const oval=(x,y,w,h,a,color)=>{
  c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 box(0,0,164,104,haze(0,100,'#093773','#18c7d3','#147c9e','#072846'))
 for(let i=0;i<5;i++){
  const x=i*35
  poly('#94f5fc33',x,8,x+15,8,x+62,97,x+26,97)
 }
 beam(93,37,73,62,'#4ceff1')
 for(let i=0;i<28;i++){
  const x=17+i*107%134,y=26+i*43%62
  ring(x,y,i%7===0?1.6:.75,'#87fdf7c3')
 }
 for(let i=0;i<12;i++){
  const x=(13*i+7)%164,y=86+i%4
  oval(x,94,19,10+Math.sin(i)*6,0,i%2?blue:ink)
  c.lineCap='round';c.lineWidth=2.35;c.strokeStyle=i%3?'#337e9f':'#ff8070'
  c.beginPath();c.moveTo(x,93);c.lineTo(x+1,y-6);c.lineTo(x-3,y-10)
  c.moveTo(x,88);c.lineTo(x+6,y-3);c.lineTo(x+6,y-7);c.stroke()
 }
 for(const [x,y]of [[31,44],[47,36],[137,62],[130,70],[27,58]]){
  oval(x,y,5,2.3,-.16,sun);poly(sun,x-4,y,x-8,y-2,x-7,y+4)
  ring(x+2,y-.4,.73,ink)
 }
 c.save();c.translate(81,55);c.rotate(-.2)
 // Flippers and patterned shell
 poly(blue,9,-7,28,-22,40,-20,32,-17,17,-1)
 poly(blue,-19,1,-39,0,-27,8,-9,8)
 oval(23,1,19,8,.14,ink);oval(30,0,12,6,.18,mint)
 ring(34,-1,2.2,ink);ring(35,-1,.75,sun)
 oval(-2,1,28,14,0,sun)
 oval(-2,-1,28,14,0,ink)
 for(const [x,y,r]of [[-3,-9,6],[-15,-6,5],[9,-7,5],[-23,0,4],[-11,4,5],[1,2,6],[14,2,6]]){
  poly(x<2?'#409289':'#70b887',x-r,y,x-r*.61,y-r*.74,x+r*.4,y-r*.82,x+r,y,x+r*.4,y+r*.75,x-r*.59,y+r*.6)
 }
 poly(blue,7,2,20,7,24,18,21,33,16,31,9,18,6,11)
 poly(mint,15,9,18,10,21,23,18,20)
 poly(blue,-20,3,-28,7,-38,18,-27,17,-15,10)
 c.restore()
 for(const x of [0,155]){
  box(x,21,9,78,ink);box(x+1,21,1,78,mint)
 }
 box(0,0,164,25,ink);box(0,24,164,1,mint)
 words('NEW ENGLAND AQUARIUM',82,13,147,14,'#e4fffa','normal')
 box(0,96,164,7,ink);box(0,97,164,1.5,'#7bbed2')
}
