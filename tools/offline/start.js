// A small self-contained launch page. Reuse the venue paintings, challenge
// posters and line artwork that already appear inside Boston Drive.
import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {posters,regatta} from '../../posters.js'
import {lanternPrint} from '../../jobs/lantern/print.js'
import {schoolPrint} from '../../jobs/school/print.js'
import {valetPrint} from '../../jobs/valet/print.js'
import {redPostcard} from '../../rapid/postcard.js'

const [folder,drive,garage]=process.argv.slice(2)
const game=encodeURIComponent(drive)
const root=new URL('../../dist/',import.meta.url)
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const version=readFileSync(new URL('index.html',root),'utf8').match(/play\.js\?v=([0-9.]+)/)[1]
const url=(name,mime)=>'data:'+mime+';base64,'+readFileSync(new URL(name,root)).toString('base64')
const fonts=readFileSync(new URL('drive.css',root),'utf8').split('\n').filter(s=>s.startsWith('@font-face'))
 .map(s=>s.replace(/url\(([^)]+)\)/,(_,file)=>'url('+url(file,'font/woff2')+')')).join('\n')
const go='<span aria-hidden="true" class="arrow">→</span>'
// Actual in-game frames at these starts. Inline the thumbnails only in
// the launcher so the city and garage pay no extra loading cost.
const drives=[
 ['finish','Boylston Street','Copley Square','Cross the marathon finish line','?time=16.6&season=fall#-347,493,-1.22'],
 ['longfellow','Longfellow Bridge','Charles River','Race the Red Line at sunset','?season=fall&time=17.4#-124.031,-838.449,-1.6732'],
 ['takeout','Double parked','Newbury Street','Honk at the hazards with H','#pickups'],
 ['snow','Charles Street','Beacon Hill','Brake early on packed snow','?weather=snow&season=winter&camera=driver#charles'],
 ['fenway','Game day','Fenway Park','Find your way past the fans','?time=17.65&season=summer#event=baseball'],
 ['central','Outside ManRay','Central Square','Park and walk into the club','?night=1&weather=rain#enter=manray/car']
]
const onFoot=[
 ['pond','Frog Pond','Boston Common','Follow the path to the carousel','?season=summer&time=14.2#common=pond'],
 ['carousel','Carousel by night','Boston Common','Watch the horses under the lights','?season=fall&night=1#common=carousel'],
 ['stand','Parkman Bandstand','Tremont Street','Climb the curved steps to the stage','?season=summer&time=14.2#common=bandstand'],
 ['tadpole','Tadpole Playground','Boston Common','Walk under the frogs at the gate','?season=summer&time=14.2#common=playground'],
 ['brewer','Brewer Fountain','Liberty Mall','Follow the water down the bowls','?season=fall&night=1#common=brewer'],
 ['rink','Winter at Frog Pond','Boston Common','Watch the skaters at dusk','?season=winter&time=16.32#common=pond']
]
const stops=[
 ['santarpios','Santarpio’s Pizza','East Boston','Explore the wall of 29 sports prints. Use the arrows to read each story.','#enter=santarpios/gallery'],
 ['brattle','Brattle Book Shop','9 West Street','Browse the sale carts and three floors for six hidden trolley tickets.','?season=fall&time=15.4#enter=brattle/yard'],
 ['manray','ManRay','Central Square','Long set · 10–19 moves','?mirror=long#enter=manray/dance'],
 ['phoenix','The Phoenix Landing','Central Square','Defend eight shot zones','#enter=phoenix/penalties'],
 ['sojuba','SOJUba','Fenway','Pour three drinks','#enter=sojuba/pour'],
 ['tasty','Tasty Burger','Central Square','Play a game of pool','#enter=tasty/pool'],
 ['spice','5 Spices House','Central Square','Build a dry pot','#enter=spice/drypot'],
 ['tennis','MIT Club Tennis','Briggs Field','Play a tiebreak','#play=tennis']
]
const games=[
 [schoolPrint(),'Southie Skid School','Seaport','Brake and slalom on snow','#play=school'],
 [valetPrint(),'North End Valet','North End','Return three sets of keys','#play=valet'],
 [lanternPrint(),'Midnight Ride','Charlestown','Read the lantern signals','#play=lantern'],
 [posters[0](),'Red Line Operator','Kendall/MIT','Line up with the platforms','#play=operator'],
 [posters[2](),'September 1st','Mass Ave','Dodge 59 moving trucks','#play=move'],
 [regatta(true),'Tech Dinghy Cup','Charles River','Race from the MIT dock','#play=mit']
]
const trips=[
 ['R','Red Line','Kendall/MIT','Cross the Longfellow Bridge','#red=knncl/cab','#ef514b'],
 ['G','Green Line Operator','Science Park','Drive the E to Lechmere','#green=spmnl/e/drive','#39a76a'],
 ['O','Orange Line','Assembly','Head south to Ruggles','#orange=astao/cab','#f19134'],
 ['B','Blue Line','Bowdoin','Ride to Airport station','#blue=bomnl/east/cab','#4096eb'],
 ['pub','Beacon Hill Pub','Harvard → Charles/MGH','Ride and walk to Charles St','#transit=pub/harsq'],
 ['manray','ManRay','Kendall/MIT → Central','Ride and walk to the club','#transit=manray/knncl']
]
const tabs=[
 ['Drives',drives,'Copley at night','?night=1#-347,493,-1.22'],
 ['On foot',onFoot,'All 10 Common views','#common=walks'],
 ['Places',stops,'All 28 places','#places'],
 ['Challenges',games,'All 20 challenges','#challenges'],
 ['Ride the T',trips,'Stations & trip planner','#transit']
]
function choice([art,name,location,tip,target,color],scene){
 if(scene){
  const src=readFileSync(new URL('scenes/'+art+'.jpg',import.meta.url)).toString('base64')
  return `<a class="choice scene" href="${game+target.replaceAll('&','&amp;')}">
  <img alt="" width="768" height="480" src="data:image/jpeg;base64,${src}">
  <span class="desc"><small>${location}</small><strong>${name}</strong><span>${tip}</span></span>${go}</a>`
 }
 const face=color?`<span class="line" style="--color:${color}" aria-hidden="true">${art}</span>`:
  art.startsWith('<svg')?art:`<span class="print" data-venue="${art}"></span>`
 return `<a class="choice" href="${game+target.replaceAll('&','&amp;')}"${['brattle','santarpios'].includes(art)?' data-feature="'+art+'"':''}>
  <span class="art">${face}</span><span class="desc"><small>${location}</small>
  <strong>${name}</strong><span>${tip}</span></span>${go}</a>`
}
const style=fonts+'\n'+read('start.css')
const client=(await build({absWorkingDir:process.cwd(),entryPoints:['tools/offline/menu.js'],write:false,
 bundle:true,minify:true,platform:'browser'})).outputFiles[0].text
if(/<\/script/i.test(client)||/<\/style/i.test(style))throw Error('Unexpected end of inline asset')
const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Boston Drive · Offline edition</title>
<link rel="icon" href="${url('drive.svg','image/svg+xml')}">
<style>${style}</style></head>
<body><header>
 <div class="view">${redPostcard()}</div>
 <div class="wrap"><small>Boston &nbsp; / &nbsp; Cambridge &nbsp; / &nbsp; Somerville</small>
 <h1><img width="1000" height="725" alt="Boston Drive" src="${url('boston-drive.svg','image/svg+xml')}"></h1>
 <nav aria-label="Start the game"><a class="primary" href="${game}">Drive the Highlander ${go}</a>
 <a class="secondary" href="${encodeURIComponent(garage)}">Open garage</a></nav></div>
 <span class="version">Offline &nbsp; · &nbsp; ${version}</span></header>
<main class="wrap">
 <div class="keys" aria-label="Driving controls">
 ${[['WASD','Drive'],['E','Get out'],['C','Camera'],['F','Sound'],['T','Radio'],['N','Night'],['P','Pause']].map(([k,t])=>`<span><kbd>${k}</kbd>${t}</span>`).join('')}
 </div>
 <div class="tabs" role="tablist" aria-label="Quick starts">${tabs.map(([title],i)=>`<button type="button" role="tab" id="t${i}" aria-controls="p${i}" aria-selected="${!i}" tabindex="${i?-1:0}">${title}</button>`).join('')}</div>
 ${tabs.map(([,items,all,target],i)=>`<section id="p${i}" role="tabpanel" aria-labelledby="t${i}" ${i?'hidden':''}>
  <div class="list">${items.map(item=>choice(item,items===drives||items===onFoot)).join('')}</div>
  <a class="all" href="${game+target}">${all} ${go}</a></section>`).join('')}
 <footer><span>More ways to explore</span>
 <a href="${game}?camera=driver#charles">Driver’s seat</a>
 <a href="${game}?weather=snow#charles">Snow drive</a>
 <a href="${game}?night=1#i93=north">I-93 at night</a>
 <a href="${game}#bike">Bluebikes</a>
 <a href="${game}#busto=dot/8">Bus 8 to Dunkin’</a>
 <a href="${game}#enter=santarpios/gallery">Sports wall</a>
 <details><summary>How to play offline</summary>
 <p>Keep the files together in an unzipped folder. Use a desktop browser with WebGL 2 and a keyboard. Each shortcut opens the full city. Let the first load finish.</p>
 <p>On foot or in the Highlander, press <b>L</b> for places, <b>B</b> for challenges or <b>Shift + R</b> to plan a ride. Press <b>F</b> for sound. Some drivers swear.</p>
 <p>Press <b>P</b> for Local picks, sound and game controls. On the Common, choose a green dot on the map with <b>M</b>. Select Walk there, then hold Space to follow the path.</p>
 <p>The game runs locally. Share links point to the public edition and may open an earlier version. Read <a href="Quick%20Start.txt">Quick Start</a> or the <a href="Barlow%20License.txt">Barlow license</a>.</p></details></footer>
</main>
<script>${client}</script></body></html>`
writeFileSync(join(folder,'Start here.html'),html)
writeFileSync(join(folder,'Quick Start.txt'),read('instructions.txt').replaceAll('@version',version)
 .replaceAll('@drive',drive).replaceAll('@garage',garage))
writeFileSync(join(folder,'Barlow License.txt'),readFileSync(new URL('barlow-license.txt',root)))
