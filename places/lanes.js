
import {marketAxis} from '../shops/marketRow.js'

export const kiosks=[
 [-1,44.53,'A Hat For Every Head','cap',0x804233],
 [-1,50.99,'Boston Logos','sports',0x20447f],
 [-1,58.141,'Musically Yours','record',0x6a3923],
 [-1,65.36,'Illusions','print',0x633e82],
 [-1,98.823,'Uniqueye Iris Photography','iris',0x175b57],
 [-1,105.401,'Star Jewelry','jewelry',0x222023],
 [-1,112.68,'Repair It','print',0x92443a],
 [-1,119.785,'Forever Leaf','jewelry',0x33583a],
 [1,43.412,'New England Sportswear','sports',0x244589],
 [1,49.235,'Boston Art Gallery','print',0x50332b],
 [1,55.379,'Happy Hang Ups','print',0x236465],
 [1,61.263,'Lucky Decor','jewelry',0xa13331],
 [1,67.019,'Boston Kids','cap',0x283e7d],
 [1,97.513,'Real Flower Jewelry','jewelry',0x625378],
 [1,102.869,'Revolutionary Spaces','print',0x285140],
 [1,108.445,'Boston Campus Gear','sports',0x932b33],
 [1,114.326,'Destination Boston','cap',0x922c32],
 [1,120.07,'Sea Boston USA','sports',0x245183]
]
export const westBay=[18.543,39.22],eastBay=[124.479,145.548]
export const counters=[[-1,29.5,'The Salty Dog',18.64,'restaurant'],[1,29.3,'Tree House Brewing Company',15.87,'pub'],
 [1,151.13,'Ned Devine’s Irish Pub',15.662,'pub']]
export function arcadeLots(data){
 const [X,Z,a]=marketAxis,c=Math.cos(a),s=Math.sin(a)
 const q=data.buildings[58414]
 if(!q||q.retired)return
 const p=(x,d)=>[X+x*(-s)+d*c,Z+x*c+d*s]
 function box(l,r,d,D){return [p(l,d),p(r,d),p(r,D),p(l,D)]}
 // The roof footprints cover public walkways under the two glass
 // canopies. Use separate footprints at street level.
 q.footprints=[
  box(-8.11,8.11,0,164.083),box(-8.632,8.632,70.31,93.734),box(-15.654,15.654,80.411,83.672),
  box(-18.626,-7.592,...westBay),box(7.595,15.867,...westBay),
  box(-19.001,-7.59,...eastBay),box(7.579,17.982,...eastBay),
  box(8.09,10.473,12.012,13.75),box(8.094,11.031,148.343,153.712)
 ]
 for(const [k,d]of kiosks)q.footprints.push(box(k*11.625,k*14.71,d-2.118,d+2.118))
}
export function arcadeList(stores,plan){
 for(const [s,d,name,x,kind]of counters.concat(kiosks.map(([k,d,n])=>[k,d,n,14.66,'gift']))){
  const a=plan.world(s*x,d-s*1.864),b=plan.world(s*x,d+s*1.864)
  stores.rows.push([name,kind,'',58414,a.x,a.z,b.x,b.z,0,s<0?'North Market Street':'South Market Street','custom'])
 }
}
