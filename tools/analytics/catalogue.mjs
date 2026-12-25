import {readFileSync} from 'node:fs'
import {guidebook} from '../../places/guide.js'
import {venues} from '../../places/index.js'
import {viewpoints} from '../../common/walks.js'

// Derive the allowlist from the public activity names. Do not ship any of the
// coordinates, street addresses or free-form lookup strings in the tag.
const source=readFileSync(new URL('../../arcade.js', import.meta.url),'utf8')
export const levels=Object.fromEntries([...source.matchAll(/^ \['([a-z]+)','([^']+)'/gm)].map(x=>[x[1],x[2]]))
const spots=guidebook(venues).map(({q})=>q)
export const places=Object.fromEntries([
  ...spots.map(q=>[q.id, spots.filter(p=>p.name===q.name).length>1 ?
    q.name+' · '+(q.id==='pru'?'Prudential':q.district) : q.name]),
  ...viewpoints.map(p=>['common-'+p.id,'Boston Common · '+p.name])
])
