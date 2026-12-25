// The Dartmouth Street elevation in the same dusk light as the other stops.
export function libraryPrint({box,poly,ring,glass,words,beam,haze}){
 const stone='#dcb17a',edge='#ffe3ac',shade='#815351',ink='#192331',bronze='#493837'
 box(4,32,156,65,shade)
 box(3,30,158,3,edge)
 box(4,27,156,4,'#565049')
 for(let i=0;i<43;i++)box(5+i*3.6,33,1.95,2,stone)
 box(5,36,154,30,stone)
 box(5,66,154,31,haze(66,32,'#9e6c57','#d69c64'))
 box(5,37,154,4,shade)
 words('B O S T O N   P U B L I C   L I B R A R Y',82,39.5,137,4.9,edge,'bold','Georgia')
 for(let i=-6;i<=6;i++){
  const x=82+i*11.65
  ring(x,49,5.32,shade)
  ring(x,49,4.16,edge)
  ring(x,49,3.46,ink)
  box(x-3.48,49,6.96,9,ink)
  glass(x-2.73,49,5.48,7.96,2,i%3!==1)
  box(x-4.66,58,9.32,1.3,shade)
  if(Math.abs(i)>1){
   for(let j=0;j<3;j++)box(x-2.76,61+j*1.5,5.5,.51,shade)
   glass(x-2.14,75,4.28,9,1)
   box(x-3.2,85,6.4,1,stone)
  }else{
   ring(x,62,2.59,shade)
   ring(x,61.4,1.95,edge)
   ring(x,79,5.61,edge)
   ring(x,79,4.6,ink)
   box(x-4.6,79,9.2,15,ink)
   glass(x-3.85,80,7.7,10,2,true)
  }
 }
 box(4,67,156,2,edge);box(4,69,156,1.4,shade)
 for(let i=0;i<5;i++)box(53-i*2,90+i*2.1,58+4*i,2,haze(90+i*2.1,2,edge,shade))
 for(const s of [-1,1]){
  const x=82+s*24
  box(x-4.5,88,9,9,stone);box(x-5.5,87,11,2,edge)
  ring(x,78,2.3,bronze);poly(bronze,x-2,80,x+2,80,x+4,87,x-4,87)
  const a=82+s*36
  box(a-1,78,2,21,ink)
  for(const j of [-1,1]){
   const b=a+j*2.4
   box(b-.6,74,1.2,5,ink);ring(b,74,1.64,edge);beam(b,74,7,8)
  }
 }
 for(const x of [70,82,94]){
  box(x-.5,48,1,15,ink)
  poly('#a22936',x,48,x+8,50,x+6,58,x,55)
  for(let j=1;j<=3;j++)poly(edge,x,48+j*2,x+8-.3*j,50+j*2,x+8-.3*j,50.6+j*2,x,48.6+j*2)
  box(x,48,4,4,'#233b56')
 }
}
