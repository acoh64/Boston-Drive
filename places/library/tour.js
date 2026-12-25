import {actionBar} from '../actions.js'
import {lens} from '../space.js'

const views={
 bates:[
  ['Bates Hall','The reading room spans 218 feet along Dartmouth Street. Its original oak tables still serve readers.',[-23.8,8.86,7.73],[3,12.89,7.73],59],
  ['Barrel vault','Look for rosettes in alternating panels. The crown rises 50 feet above the floor.',[3,8.86,7.73],[-7,22,7.73],77],
  ['Green lamps','The lamps were restored to recall the reading room as it looked in 1895.',[.355,8.863,12.928],[-10.6,11.21,7.4],71]
 ],
 lions:[
  ['Marble lions','Louis Saint-Gaudens carved two memorials to Massachusetts regiments. Veterans asked to leave the stone unpolished.',[1,5.716,18.091],[3.223,6.407,19.424],62],
  ['Grand Staircase','The marble grows paler as you climb. Library lore says rubbing a lion’s tail brings good luck.',[0,5.36,24.39],[0,7.933,13.32],78],
  ['Puvis gallery','Pierre Puvis de Chavannes painted the muses above the entrance to Bates Hall.',[0,8.6,22.1],[0,11.49,14.67],73]
 ],
 clock:[
  ['Oak clock screens','Clocks and globe lights joined the bookcase partitions in 1900. Both clocks follow the city’s time.',[20.03,8.86,7.73],[26.42,10.115,7.73],56],
  ['North apse','The curved end of the hall sits under a half-dome. Look back through the arch to see the whole reading room.',[30.284,8.984,7.73],[24,10.2,7.73],66]
 ],
 mosaic:[
  ['Zodiac floor','Brass signs of the zodiac came from the New York State building at Chicago’s 1893 world’s fair.',[0,3.428,7.31],[0,0,7.38],77],
  ['Guastavino vaults','Rafael Guastavino used interlocking ceramic tiles. The lobby’s mosaic follows a vine-covered trellis.',[0,1.74,4.996],[0,5.198,9.985],72]
 ]
}
export function tour(v,id){
 const shots=views[id]
 if(!shots)return
 let i=0
 function update(){
  const [title,detail]=shots[i]
  ui.setTitle(title,detail,'McKim Building  ·  '+(i+1)+' of '+shots.length)
 }
 function change(dir){i=(i+dir+shots.length)%shots.length;update()}
 const ui=actionBar(v,[['Next view',()=>change(1)],['Keep walking',v.done],['Lost Volumes',()=>v.walk('hunt')]],{
  pose(cam){
   const [,,eye,target,fov]=shots[i]
   lens(cam,v.plan,eye,target,Math.min(119,Math.max(fov,2*Math.atan(.796/cam.aspect)*180/Math.PI)))
  },
  hotkey(code,repeat){
   if(repeat)return
   if(code==='ArrowLeft'||code==='ArrowRight'){change(code==='ArrowLeft'?-1:1);return true}
  }})
 ui.title.setAttribute('aria-live','polite')
 update()
 return ui
}
