import {profile} from '../../decks.js'

// Distances in redPath metres. The Dorchester Avenue roof clears the
// portal, then the line rises into the open at Columbia Junction.
export const jfkGrade=[
 [13465,-5.65,.018],[13604,-2.51,.032],[13717,2.039,.036],
 [13798,3.64],[14083,3.64],[14234,3.4],[14576,3.4]
]
// Maintain the offset through the entire six-car stop. The rails pinch
// together beyond both ends of the island.
export const jfkGauge=[
 [13594,2.137],[13653,2.82],[13717,4.967],[13828,6.729],[13872,6.72],
 [13993,4.03],[14069,3.68],[14144,2.5],[14209,3.11],
 [14243,4.877],[14256,5.484],[14399,5.484],[14490,2.49],[14592,2.09]
]
// Only the inbound Ashmont line rises. The outbound South Shore line
// changes sides under the girder span at d = 13929.
const flyover=[[13752,0],[13820,2.34,.042],[13891,5.96],[13968,5.96],[14066,2.37,-.04],[14163,0]]
export const jfkLift=d=>d>13752&&d<14163?profile(flyover,d):0
// Duck below the road bridge, footbridges and the fare lobby when the
// camera itself is over the tracks. Ease down before reaching the roof.
export const jfkFollow=d=>profile([[14143,6.85],[14204,3.835],[14431,3.835],[14494,6.85]],d)
