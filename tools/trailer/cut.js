// Edit decision list in seconds. Every source frame belongs to a 30 fps take.
// name, in-point on the master, first source frame (or illustration ID).
export const fps=30, runtime=91
export const shortRuntime=52
export const dissolveFrames=28
const rows=[
 ['harbor',0,'harbor'],
 ['party',2.93,'tea'],
 ['chests',5.77,'tea'],
 ['warning',8.8,0],
 ['crossing',11.8,'map'],
 ['lexington',15,'lexington'],
 ['concord',17,'concord'],
 ['declaration',19.03,'declaration'],
 ['lamp',20.8,0],
 ['signal',24+10/fps,dissolveFrames],
 ['reaction',24.8,0],
 ['blink',29,60],
 ['magazine',30.2,7],
 ['dome',33.9,21],
 ['regatta',35+13/fps,13],
 ['green',38.2,11],
 ['commute',40.7,12],
 ['cab',43.2,22],
 ['rising',45.7,11],
 ['oldstate',47.7,34],
 ['trinity',49.7,19],
 ['bates',51.7,22],
 ['dash',53.7,15],
 ['prospect',55.2,50],
 ['basket',56.7,34],
 ['billiard',57.7,22],
 ['thacher',59.2,42],
 ['hanover',60.7,28],
 ['fenway',61.7,1],
 ['monster',63.7,12],
 ['bat',65.7,5],
 ['dance',67.7,9],
 ['snow',69.7,18],
 ['sting',71.7,19],
 ['slide',73.7,33],
 ['rain',76.7,53],
 ['storrow',78.2,14],
 ['crunch',79.2,44],
 ['cable',81.2,32],
 ['chase',83.2,15],
 ['river',85.7,0]
]
const shortRows=[
 ['harbor',0,'harbor'],
 ['chests',2.63,'tea'],
 ['warning',6.6,13],
 ['lexington',8.03,'lexington'],
 ['concord',9.37,'concord'],
 ['lamp',10.8,0],
 ['signal',14+10/fps,dissolveFrames],
 ['reaction',14.8,0],
 ['blink',19,60],
 ['magazine',20.2,30],
 ['dome',22.2,32],
 ['regatta',23+13/fps,13],
 ['green',26.2,35],
 ['commute',27.7,12],
 ['rising',29.2,13],
 ['trinity',30.7,16],
 ['prospect',32.2,61],
 ['basket',33.2,34],
 ['billiard',34.2,26],
 ['thacher',35.2,44],
 ['hanover',36.2,25],
 ['monster',37.2,32],
 ['bat',38.2,9],
 ['dance',39.7,10],
 ['slide',40.7,33],
 ['crunch',43.7,44],
 ['cable',45.2,38],
 ['chase',46.45,25],
 ['river',47.7,9]
]
export const frame=t=>Math.round(fps*t)
const timeline=(list,duration)=>list.map(([id,t,source],i)=>{
 const start=frame(t),end=frame(list[i+1]?.[1]??duration)
 return {id,start,end,source,shot:({warning:'beacon',blink:'signal'})[id]||id}
})
export const cuts=timeline(rows,runtime)
export const shortCuts=timeline(shortRows,shortRuntime)
export const plates={
 harbor:'art/harbor.png',tea:'art/tea.png',map:'art/environs.png',
 lexington:'archive/lexington-1903.jpg',concord:'archive/concord.jpg',declaration:'archive/broadside.jpg'
}
export function picture(i,cut,vertical=false){
 if(typeof cut.source==='string')return plates[cut.source]
 // Let the closing view settle under the mark.
 const j=cut.source+Math.min(i-cut.start,cut.id==='river'?143:cut.id==='lamp'?95:Infinity)
 return (vertical?'portrait/':'shots/')+cut.shot+'/'+String(j).padStart(4,'0')+'.png'
}
export function frameInfo(i,cover=false,vertical=false){
 if(cover){
  if(!Number.isInteger(i)||i<0||i>=57)throw Error('Unknown cover frame '+i)
  return {id:'cover',i,start:0,end:57,t:38,u:i/56,file:picture(i,{source:0,start:0,shot:'cover'})}
 }
 const cut=(vertical?shortCuts:cuts).find(c=>i>=c.start&&i<c.end)
 if(!cut)throw Error('Outside runtime '+i)
 const info={...cut,i,vertical,t:i/fps,u:(i-cut.start)/(cut.end-cut.start-1),file:picture(i,cut,vertical)}
 // Freeze the settled lanterns for the final ten frames of the fade,
 // keeping the incoming headlights in motion throughout the overlap.
 if(cut.id==='lamp'&&i>=cut.end-dissolveFrames){
  const j=i-cut.end+dissolveFrames
  info.incoming=picture(j,{shot:'signal',source:0,start:0},vertical)
  info.cross=(j+1)/(dissolveFrames+1)
 }
 return info
}
