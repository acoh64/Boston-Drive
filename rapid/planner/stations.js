// Common short names in the city map, plus a few names on the trains.
const aliases={
 aport:'logan airport east boston',astao:'assembly row',bbsta:'back bay station',
 brico:'packards corner',buest:'bu east',bucen:'bu central',chmnl:'charles circle mass general hospital',
 cntsq:'central square mass ave',dwnxg:'dtx downtown xing washington summer',
 gover:'govt center city hall',harsq:'harvard square',hymnl:'hynes',jfk:'umass boston columbia',
 knncl:'kendall square mit cambridge center',masta:'mass ave',mdftf:'tufts university',
 mfa:'mfa',north:'td garden',nuniv:'northeastern',pktrm:'park street boston common',
 portr:'porter square',prmnl:'pru',spmnl:'science park museum of science',state:'state street',
 tumnl:'tufts medical',unsqu:'union square somerville'
}
const words=s=>s.toLowerCase().replace(/['’\.]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
 .replace(/^st (mary|paul)/,'saint $1').replace(/\bsq\b/g,'square').replace(/\bst\b/g,'street')
export function search(stations,value){
 const text=words(value)
 const q=/^(?:north|south) station$/.test(text)?text:text.replace(/(?: t)? station$/,'')
 if(!q)return stations
 const line=/^(red|orange|blue|green)(?: line)?(?: ([bcde]))?$/.exec(q)
 if(line)return stations.filter(s=>s.lines.includes(line[1])&&(!line[2]||s.branches.includes(line[2].toUpperCase())))
 const found=[],tokens=q.split(' ')
 for(const stop of stations){
  const name=words(stop.name)
  const services=[...stop.lines,...stop.branches.map(k=>'green '+k.toLowerCase())].join(' ')
  const terms=name+' '+(aliases[stop.id]||'')+' '+services+' line'
  const rank=name===q?0:name.startsWith(q)?1:name.includes(q)?2:
   terms.includes(q)?3:tokens.every(s=>terms.includes(s))?4:5
  if(rank<5)found.push({stop,rank})
 }
 return found.sort((a,b)=>a.rank-b.rank).map(o=>o.stop)
}

export const title=key=>key[0].toUpperCase()+key.slice(1)+' Line'
export const count=(n,thing)=>n+' '+thing+(n===1?'':'s')
export function lineNames(station){
 return station.lines.map(key=>key==='green'?'Green '+station.branches.join(', '):title(key)).join(' and ')
}
