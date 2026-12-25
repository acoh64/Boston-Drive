// One evening at the Mass Ave curb, drawn in the guide's tiny scale.
export function phoenixPrint({box,poly,ring,glass,words,beam,haze}){
 const night='#152336',red='#ad2823',ruby='#ed5640',amber='#ffc34e',leaf='#ffdda0',cream='#fff3cb',deep='#212f57'
 box(22,14,120,85,night)
 box(24,16,116,27,haze(17,24,'#5a87a4','#b9d6cf'))
 box(22,13,120,2,'#0f1c2a')
 ring(82,29,12,deep);ring(82,29,11,amber);ring(82,29,10,deep)
 for(let x=24;x<138;x+=6){
  poly(red,x,44,x+3,40-x%5,x+5,42,x+6,34+x%7,x+6,44)
  poly(amber,x+2,44,x+5,37+x%5,x+6,44)
 }
 for(const s of [-1,1]){
  for(let j=0;j<5;j++){
   const tip=82+s*(43-5*j),y=17+4.9*j
   poly(deep,82,31+j,tip,y,tip-s*12,y+9,82,33+j)
   poly(j%2?'#b09c7a':'#ead6ab',82,32+j,tip-s*4,y+2.5,tip-s*11,y+7)
  }
  ring(82+s*11,26,3.2,deep);ring(82+s*11,26,2,cream)
 }
 poly(cream,82,41,77,28,79,18,84,19,88,23,83,22,87,30)
 ring(84,20,.8,night)
 box(23,43,118,55,red)
 box(20,42,124,3,night)
 box(22,45,120,15,cream)
 words('THE PHOENIX LANDING',82,53,115,13,deep,'bold','Georgia')
 box(22,60,120,2,night)
 for(let j=0;j<3;j++){
  const x=28+j*24
  box(x,63,22,5,amber);box(x+.9,64,20.2,3,red)
  glass(x,71,21,17,1,true)
  box(x,72,21,4,'#180e0c84');box(x-.5,89,22.5,1,leaf)
  box(x+1,92,19,4,ruby)
 }
 ring(118,76,14,leaf);ring(118,76,12.6,night)
 box(105,76,26,21,night)
 for(let j=0;j<2;j++){
  const x=107+j*12
  box(x,73,10.5,23,red);glass(x+1,74,8.5,14,1,true)
 }
 words('512',118,69,12,4.1,leaf)
 box(104,96,28,2,leaf)
 for(const x of [25,101,136]){box(x-2,65,4,10,night);box(x-1,67,2,6,cream);beam(x,70,11,13)}
 box(120,21,24,1.5,night);box(134,22,1,4,night)
 box(126,25,18,17,amber);box(127,26,16,15,deep)
 words('★',135,33.5,14,14,cream)
 for(const x of [45,76]){
  box(x-6,88,12,1.5,night);box(x-.6,89,1.4,9,night)
  for(const s of [-1,1])box(x+9*s-.8,86,1.6,13,night)
 }
}
