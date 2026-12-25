import {readFileSync} from 'node:fs'
import {redPostcard} from '../../rapid/postcard.js'

// Old game trees predate the skyline, so embed the shelf's own marks.
const art=name=>'data:image/svg+xml;base64,'+readFileSync(new URL('../../dist/'+name,import.meta.url),'base64')
const brand=art('boston-drive-hud.svg'),icon=art('drive.svg')
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const stops={
 'drive-15-launch':['Boston Drive · First public release','Explore Boston Common','?season=summer&time=14.2#common=walks']
}
function card(v,fresh){
 const [title,link,route]=stops[v.id]||[v.subject]
 const id=v.id,base='/'+id+'/'
 return `<article><section>
 <small>${fresh?'<b>Newest</b>':''}${escape(id)} <em>·</em> ${v.date} <em>·</em> ${v.sha.slice(0,7)}</small>
 <h3>${escape(title)}</h3>
 ${v.subject===title?'':'<p>'+escape(v.subject)+'</p>'}
 </section>
 <nav>${link?'<a class="extra" href="'+base+route+'">'+link+'</a>':''}
 <a class="play" href="${base}" aria-label="Play ${escape(title)}">Play <span>↗</span></a></nav></article>`
}
export function shelf(list){
 const latest=list[0]?.id
 const local=list.filter(v=>!v.release),merged=list.filter(v=>v.release)
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Boston Drive · Saved versions</title><link rel="icon" href="${icon}">
 <style>
 @font-face{font-family:Body;src:url('/${latest}/barlow-latin-500-normal.woff2');font-weight:500}
 @font-face{font-family:Body;src:url('/${latest}/barlow-latin-700-normal.woff2');font-weight:700}
 *{box-sizing:border-box}body{margin:0;color:#f8faff;background:#091422;font:500 17px/1.42 Body,system-ui,sans-serif}
 header,main,footer{width:min(1060px,91vw);margin:auto}header{border-radius:18px;overflow:hidden;margin:30px auto 34px;position:relative;display:grid;background:#283651}
 header svg,header div{grid-area:1/1}header svg{position:absolute;inset:0;object-fit:cover}
 header div{position:relative;padding:32px 36px;background:linear-gradient(90deg,#071327eb,#0d1a32b5 34%,transparent 75%)}
 h1,h2,h3,p{margin:0}h1 img{display:block;width:min(440px,100%);height:auto}
 header p{font-weight:700;color:#ffe5a6;margin-top:13px;letter-spacing:.13em;font-size:14px;text-transform:uppercase}
 h2{font-size:27px;margin:28px 0 6px}h3{font-size:21px;line-height:1.2;margin:7px 0 3px}p,footer{color:#b5c8d9}
 article{padding:19px 2px;display:flex;align-items:center;gap:16px;justify-content:space-between;border-bottom:1px solid #29384b}
 article p{font-size:16px}small{color:#a9bece;font:13px/1.6 ui-monospace,monospace}em{opacity:.55}
 b{display:inline-block;font:700 12px/1.2 Body,sans-serif;text-transform:uppercase;letter-spacing:.1em;margin-right:14px;padding:4px 7px;color:#77eed2;background:#144043;border-radius:4px}
 nav{display:flex;align-items:center;gap:20px}a{color:#ffd37d;text-decoration:none;font-weight:700;white-space:nowrap}
 .play{color:#142233;background:#ffd16a;padding:10px 18px;border-radius:10px}.play span{margin-left:7px}
 .play:hover{background:#ffe3a3}.extra:hover{text-decoration:underline}a:focus-visible{outline:3px solid #8cd8ff;outline-offset:4px}
 footer{font-size:15px;padding:24px 0 60px}
 @media(max-width:750px){article{display:block}nav{margin-top:16px;justify-content:space-between;flex-direction:row-reverse}nav a:only-child{margin-right:auto}header div{padding:32px 18px}header p{font-size:12px}small{font-size:11px}header{margin-top:15px}b{display:table;margin-bottom:4px}}
 </style></head><body><header>${redPostcard()}<div><h1><img width="1424" height="224" src="${brand}" alt="Boston Drive"></h1><p>Saved versions &nbsp; / &nbsp; On this computer</p></div></header>
 <main><h2>Local checkpoints</h2>
 <p>Play an earlier build and return here with your browser’s Back button. Your project files stay exactly as they are.</p>
 ${local.map((v,i)=>card(v,i===0)).join('')||'<p>Make a local release tag to see it here.</p>'}
 ${merged.length?'<h2>Public releases</h2>'+merged.map(v=>card(v,false)).join(''):''}
 </main><footer>Each game loads directly from its saved commit. Versions on this port share browser settings and high scores.</footer></body></html>`
}
