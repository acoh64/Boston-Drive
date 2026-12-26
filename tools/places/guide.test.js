import assert from 'node:assert/strict'
import {guidebook,selectStops,distanceAway} from '../../places/guide.js'
import {venues} from '../../places/index.js'
const book=guidebook(venues)
const find=(search,options={})=>selectStops(book,{...options,search}).map(r=>r.q.id)
assert.equal(book.length,29)
assert.equal(new Set(book.map(q=>q.q.id)).size,29)
for(const term of ['Brothers','Brother Market','Kendall Square','1 Broadway','groceries','supermarket']){
 assert.deepEqual(find(term,{city:'Cambridge'}),['brothers'])
}
for(const term of ['Brattle','9 West Street','rare books','book lot','downtown crossing bookstore'])assert.deepEqual(find(term),['brattle'])
for(const {q,city,caption} of book){
 assert(caption)
 assert(find(q.address,{city}).includes(q.id),q.id)
 assert.equal(find('',{nearest:true,start:q.entrance})[0],q.id)
 assert(!find('',{seen:{[q.id]:2},unvisited:true}).includes(q.id))
}
for(const k of ['546 Mass Ave','five spice','dry pot','Sichuan'])assert.deepEqual(find(k),['spice'])
assert.deepEqual(find('billiards'),['tasty','jfk'])
assert.deepEqual(find('pool harvard'),['jfk'])
assert.deepEqual(find('dunkin'),['central','dunkin','pru','dot'])
assert.deepEqual(find('Dunkin’ Pru'),['pru'])
assert.deepEqual(find('darts'),['pub'])
for(const term of ['Bates Hall','BPL','lost volumes'])assert.deepEqual(find(term),['library'])
for(const term of ['penguins','Myrtle','NEAQ'])assert.deepEqual(find(term),['aquarium'])
assert.deepEqual(find('darts',{city:'Cambridge'}),[])
for(const k of ['club tennis','singles','tiebreak','rally','duPont','racket'])assert.deepEqual(find(k),['tennis'])
assert.deepEqual(find('77 Mass Ave'),['infinite'])
assert.deepEqual(find('music',{city:'Somerville'}),['burren'])
assert.deepEqual(find('red sox'),['fenway'])
assert.deepEqual(find('regina\'s'),['regina'])
assert.deepEqual(find('karaoke'),['kong','pub'])
for(const term of ["Man Ray","darkwave","Dominion Lounge","40 Prospect"])assert.deepEqual(find(term),['manray'])
for(const term of ["sojuba","1265 Boylston","tower pour"])assert.deepEqual(find(term),['sojuba'])
for(const term of ["phoenix landing","512 Mass Ave","penalties"])assert.deepEqual(find(term),['phoenix'])
assert.equal(distanceAway(0),'Here')
assert.equal(distanceAway(1609.34),'1.0 mi')
console.log('Places · '+book.length+' destinations with address, activity, city and proximity filters')
