# Boston landmarks

## Charles Street Jail and the Liberty Hotel

[Valet entrance](https://acoh64.github.io/Boston-Drive/?season=summer&time=18.5#366.7727,-854.8575,0.56,-0.5237,0.013,57,4,375.972,-866.7818) ·
[Lantern](https://acoh64.github.io/Boston-Drive/?season=summer&time=17.6#317.0244,-849.5554,-1.2,-1.1388,-0.153,33,48) ·
[Charles Street](https://acoh64.github.io/Boston-Drive/?season=summer&time=17.6#339.4572,-894.1909,-1.2,-1.833,0.333,83)

On desktop, press Q at the valet entrance to return to the Highlander and turn left to follow the planted island back to Charles Street. The public exterior includes the drop-off apron and the street door. The guest rooms and hanging lamps are a parallax effect seen through the windows.

The municipal model puts the hotel, former jail and part of the hospital in the same record. The cut in `liberty/plan.js` removes 499 triangles while retaining the original footprint and 903 adjacent triangles. The render uses one local frame at the Charles Street door, Z out toward the road. Grade falls under the brick flanks. The window openings remove stone from the arch to the sill, with steel grilles, divided lights and recessed frames independent of the glass.

The wings, ridge lines, eight sides of the lantern and flues follow Boston's measured shell. The massing and upper setbacks have survey control. Voids, ironwork, paving, planting, stonework, colors, sign lettering and window interiors are visual interpretations. No hotel photos, map tiles or panorama imagery ship with the game.

References

- [Library of Congress, Historic American Buildings Survey, Charles Street Jail](https://tile.loc.gov/storage-services/master/pnp/habshaer/ma/ma1600/ma1642/data/ma1642data.pdf#page=22) for the coursing, plan and openings.
- [Hotel history](https://libertyhotel.com/hotel/history/), [Annum Architects](https://www.annumarchitects.com/projects/the-liberty-hotel/) and [roof view](https://hello-renovation.jp/topics/detail/1361) for the conversion, lantern and glass corner.
- [Scampo](https://www.scampoboston.com/location), [Alibi](https://www.alibiboston.com/location) and [hotel dining](https://libertyhotel.com/restaurants-bars/scampo/) for the public directory.
- Street View at the [west door](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3620279%2C-71.0708214&heading=85&pitch=16&fov=90), [courtyard](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3617279%2C-71.0705031&heading=6&pitch=3&fov=88) and [river approach](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3615436%2C-71.0715871&heading=55&pitch=15&fov=48).
- The street course uses the public street edge survey and OpenStreetMap service ways 220073575, 825494453, 1430848792 and 1430848793. See the map attribution for the broader datasets.

`node tools/landmarks/liberty.test.js` checks the cut, mesh attributes, directory, parking, route clearance and Highlander dynamics at two entry speeds. The desktop-only check avoids cutting the existing city when the landmark is unavailable.

## Mass Eye and Ear, Charles Street and Fruit Street

[Charles Street](https://acoh64.github.io/Boston-Drive/?season=summer&time=15#358.1078,-969.7704,-1.2,-1.3125,0.078,68,3.8) · [Front door](https://acoh64.github.io/Boston-Drive/?season=summer&time=15#381.9853,-938.2428,-1.2,-0.4744,0.174,71,2.36) · [River skyline](https://acoh64.github.io/Boston-Drive/?season=summer&time=15#321.8375,-1007.8486,-1.2,-2.094,0.537,61,2.851)

The [hospital at 243 Charles Street](https://www.massgeneralbrigham.org/en/locations/boston-ma/mass-eye-and-ear-loc0000247014) is an exterior landmark. The Charles and Fruit Street elevations and the receiving yard on the north side occupy 51 facets of a much larger city model. The rest of that mesh stays in place. A separate glass treatment follows the adjoining [tower on the skyline](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3629128%2C-71.0713123&heading=92.3&pitch=22&fov=64). At long range the original massing fills the openings of this and the Liberty Hotel model.

The seven wide bays, mitered precast reveals, tall glazing, pale curtains, sign relief and the masonry wing behind the piers follow the river view. The [older brick wing](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3631962%2C-71.0703336&heading=172&pitch=1&fov=91), [lower openings](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.362874%2C-71.070487&heading=97.5&pitch=10&fov=90), [scaffolded street wall](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3634738%2C-71.0701797&heading=129&pitch=23&fov=72) and [Fruit Street entry](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3624592%2C-71.0703326&heading=13.85&pitch=-2&fov=86) informed the short views. Individual finishes, trees, parking, wall depths and visitors are visual estimates. No medical interior or access simulation. The figures are original game characters.

Run `node tools/landmarks/eye.test.js` to test close and distant views, the old and new wings, camera rays through the openings, clearance and the moving entrance.

## Charles at Blossom Street

Start on [Beacon Hill](https://boston-drive.aecohen.chatgpt.site/#charles) or [facing north](https://boston-drive.aecohen.chatgpt.site/#charles=north). The northbound route goes past the Liberty Hotel, both hospital entrances and the West End. [Warren](https://boston-drive.aecohen.chatgpt.site/?season=summer&time=15#406.0345,-1082.6036,-1.2,-2.0719,0.179,69,2.918), [Blossom](https://boston-drive.aecohen.chatgpt.site/?season=summer&time=15#434.9376,-1157.2267,-1.2,-2.0752,0.134,64,3.766) and the [West End at night](https://boston-drive.aecohen.chatgpt.site/?season=summer&night=1#399.2876,-1202.9551,-1.2,-1.9693,0.28,58,11) open in the aerial camera on desktop. Press Q to drive.

The [campus plan](https://globalhealth.massgeneral.org/wp-content/uploads/2025/04/mgh-campus-map-expo.pdf) identifies the separate Warren and Cox entrances. Street View shows the [ramp at 275](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3636595%2C-71.0700865&heading=80&pitch=14&fov=79), [window rhythms](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3641273%2C-71.0701665&heading=116&pitch=17&fov=79), [projecting wing](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3642359%2C-71.0699523&heading=149&pitch=12&fov=79), [corner of Blossom](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3643182%2C-71.0697473&heading=121&pitch=16&fov=79) and [canopy at 100 Blossom](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3641685%2C-71.0691874&heading=173&pitch=8&fov=79). The model preserves the other hospital wings, terraces and rooftop mechanical volumes. The walkable Warren ramps lead to an exterior landing. The hospital interiors are window effects.

The [West End buildings](https://warrenre.com/developments/the-west-end-apartments) include [Vesta next to the footbridge](https://mapcarta.com/W118994757). The [view from the river](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3644721%2C-71.0701691&heading=68&pitch=19&fov=79) and the [planted bank](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3649066%2C-71.0694273&heading=96&pitch=15&fov=79) informed the balcony runs, bay widths and treeline. The glass, lettering, window interiors, lights, vehicles, people, trees and signs are interpretations. All are generated by the game. The data credits for the underlying buildings are in the [survey notes](../tools/metro/README.md).

Run `node tools/landmarks/blossom.test.js` for the four parcel cuts, window layout, long-range silhouettes, crowds, sightline clearances, two emergency vehicles, both slopes, the two starts and three driving checks.
