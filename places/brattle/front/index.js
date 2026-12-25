import {workshop} from './materials.js'
import {shell} from './shell.js'
import {pencil,blade} from './signs.js'
import {entrance} from './door.js'
import {displays} from './displays.js'
import {hydrant} from './hydrant.js'
import {peabody} from './peabody.js'

// The supplied group is already on West Street, with local +Z pointing
// to the road. The visit host hides the proxy shelves when it brings the
// three storeys into view, and swings the leaf inward around its left pin.
export function buildFront(group){
 const V=workshop()
 shell(V)
 pencil(V)
 blade(V)
 const door=entrance(V,group)
 displays(V)
 hydrant(V)
 peabody(V)
 const backdrop=V.finish(group)
 return {door,backdrop}
}
