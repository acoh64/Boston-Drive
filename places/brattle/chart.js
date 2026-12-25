import {harborPrint} from './room/folio.js'
import {route} from './tickets.js'

// The map and key are one sheet. A player can save a partial collection
// or return after opening the last book and print all six stops.
export function unfolded(chart,album){
 const paper='#f5e7c4',ink='#303233',red='#a2392d'
 const sheet=document.createElement('canvas')
 sheet.width=1920;sheet.height=1440
 sheet.setAttribute('role','img')
 const found=route.filter(album.found)
 sheet.setAttribute('aria-label','Boston map with 9 West Street marked by a star. '+
   (found.length?'Bookmarks at '+found.map(s=>s.stop).join(', '):'No bookmarks yet.'))
 const c=sheet.getContext('2d')
 c.scale(3,3);harborPrint(c,chart,found)
 c.fillStyle=paper;c.fillRect(0,416,640,64)
 c.textBaseline='middle'
 c.fillStyle=red;c.font='bold 11px Georgia,serif'
 c.fillText('The six tickets',16,430)
 c.fillStyle=ink;c.font='italic 9.5px Georgia,serif'
 c.fillText('9 West Street',16,448)
 for(const q of route){
  const left=127+160*(q.i%3),y=q.i<3?429:448,known=album.found(q)
  c.fillStyle=known?red:'#a39679'
  c.beginPath();c.arc(left,y,7.7,0,Math.PI*2);c.fill()
  c.textAlign='center';c.font='bold 7.75px Georgia,serif';c.fillStyle=paper
  c.fillText('0'+(q.i+1),left,y)
  c.textAlign='left';c.font='bold 10px Georgia,serif'
  c.fillStyle=known?ink:'#817459'
  c.fillText(known?q.stop:'Not yet found',left+14,y+.32)
 }
 c.fillStyle='#937450';c.fillRect(15,460,610,.61)
 c.textAlign='center';c.font='bold 7.1px Georgia,serif';c.fillStyle=ink
 c.fillText('BOSTON DRIVE    /    © OpenStreetMap contributors    •    openstreetmap.org/copyright    •    OpenFreeMap    •    © OpenMapTiles',320,469)
 return sheet
}
