// A shelf of works with a New England connection. Clues and hints are
// written for the game. No part of an edition is needed at runtime.
export const volumes=[
 ['Little Women','Louisa May Alcott','quill','#824339',
  'Jo wants to write. Her sisters Meg, Beth and Amy have dreams of their own.',
  'Look for a quill. Alcott wrote about the March sisters in Concord.'],
 ['Walden','Henry David Thoreau','pine','#214e43',
  'A writer builds a cabin beside a pond in Concord and keeps track of every cent.',
  'Look for the trees. Thoreau spent more than two years at the pond.'],
 ['Moby-Dick','Herman Melville','tail','#193f60',
  'Ishmael stops in New Bedford before sailing with a captain obsessed with a white whale.',
  'The ship is the Pequod. A whale’s tail marks the cover.'],
 ['The Scarlet Letter','Nathaniel Hawthorne','letter','#812637',
  'Hester Prynne must wear a single embroidered initial in Puritan Boston.',
  'Find the capital A sewn in red.'],
 ['The House of the Seven Gables','Nathaniel Hawthorne','gable','#5f4024',
  'A mansion inspired by a Salem landmark holds the secrets of the Pyncheon family.',
  'Look for the steep rooftops on this Hawthorne novel.'],
 ['The Raven','Edgar Allan Poe','wing','#35314c',
  'At midnight a visitor perches above a door. The bird knows only one word.',
  'The poet was born near Boston Common. Look for a black feather.'],
 ['Paul Revere’s Ride','Henry Wadsworth Longfellow','lantern','#265168',
  'Lanterns in the Old North Church steeple signal which way the troops have gone.',
  'Look for the lantern on a poem by Longfellow.'],
 ['Captains Courageous','Rudyard Kipling','fish','#245b61',
  'A spoiled boy falls overboard and learns to work aboard a Gloucester fishing schooner.',
  'Harvey joins the crew of the We’re Here. A fish marks this adventure.'],
 ['North of Boston','Robert Frost','wall','#4f5842',
  'This poetry collection includes a poem about two neighbors repairing a stone wall each spring.',
  'Look for the stone fence. Frost called the poem “Mending Wall.”'],
 ['The Blithedale Romance','Nathaniel Hawthorne','wheat','#8c4824',
  'An experiment in communal farming in West Roxbury inspires a tale of idealists.',
  'Hawthorne lived at Brook Farm. Look for the wheat.'],
 ['The Bostonians','Henry James','dome','#6b3141',
  'Olive Chancellor takes a promising young public speaker under her wing in this city.',
  'Henry James named his novel for the people of Boston.'],
 ['Two Years Before the Mast','Richard Henry Dana Jr.','ship','#1f3a51',
  'A Harvard student joins the brig Pilgrim in Boston and sails around Cape Horn to California.',
  'Look for a sailing ship on Dana’s account of his time at sea.']
].map(([title,author,symbol,cover,clue,hint])=>({title,author,symbol,cover,clue,hint}))

function shuffle(items,random){
 const out=[...items]
 for(let i=out.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1))
  ;[out[i],out[j]]=[out[j],out[i]]
 }
 return out
}
export const size=6,duration=60
export function deal(random=Math.random){
 // Start with a familiar title. See six different answers per game and
 // each correct button twice. No two copies of a title share a desk.
 const familiar=shuffle(volumes.slice(0,7),random).slice(0,3)
 const picks=[...familiar,...shuffle(volumes.slice(7),random).slice(0,3)]
 const answers=[picks[0],...shuffle(picks.slice(1),random)]
 const slots=shuffle([0,1,2,0,1,2],random)
 return answers.map((answer,i)=>{
  const books=shuffle(volumes.filter(b=>b!==answer),random).slice(0,2)
  books.splice(slots[i],0,answer)
  return {answer,books}
 })
}

export function challenge(timed,random=Math.random){
 const slips=deal(random)
 const run={timed,left:duration,points:0,found:0,misses:0,streak:0,phase:'question',
  hinted:false,ruledOut:new Set(),slip:slips[0]}
 function tick(dt){
  if(!timed||run.phase!=='question')return
  run.left=Math.max(0,run.left-dt)
  if(!run.left)run.phase='expired'
 }
 function hint(){if(run.phase==='question')run.hinted=true}
 function pick(i){
  const {answer,books}=run.slip
  if(run.phase!=='question'||!books[i]||run.ruledOut.has(i))return
  if(books[i]!==answer){
   run.misses++
   run.streak=0
   run.ruledOut.add(i)
   tick(4)
   return false
  }
  const clean=!run.hinted&&!run.ruledOut.size
  run.streak=clean?run.streak+1:0
  run.points+=clean?100+10*(run.streak-1):60
  run.phase=++run.found===size?'complete':'found'
  if(timed&&run.phase==='complete')run.points+=Math.floor(run.left)*3
  return true
 }
 function next(){
  if(run.phase!=='found')return
  run.slip=slips[run.found]
  run.ruledOut.clear()
  run.hinted=false
  run.phase='question'
 }
 return Object.assign(run,{tick,hint,pick,next})
}
