# Local favorites

Choose **Tour local favorites** in the pause menu or open the game at `#favorites`. Each of the 15 stops has a hand-picked camera and a separate road start. Use the arrows or bracket keys to move between stops. **Drive here** puts the Highlander in the street. At all stops except Beacon Hill Pub, **Street View** opens the corresponding Google Maps panorama in a separate tab. The game does not fetch photographs or map tiles.

## Pizza tour

The two pizza stops have three outdoor views apiece. The camera changes without moving the parked car. Both restaurants are exterior studies with hand-drawn window graphics and signs. The game includes no photographic textures from these references.

- [Regina’s original location](https://www.reginapizzeria.com/north_end.html), a [Thacher Street view](https://bdc2020.o0bc.com/wp-content/uploads/2023/01/Regina-Pizzeria-63d28e359cc47-768x432.jpeg) and a [daylight view](https://www.visitingnewengland.com/PageMill_Resources/pizzeria-regina-north-end-boston-massachusetts.jpg) informed the red scalloped awning, projecting sign, recessed steps, fire escape and three painted window panels. Use `#favorites=regina`, `#favorites=regina-1` or `#favorites=regina-2`.
- [Santarpio’s](https://www.santarpiospizza.com/), the [Chelsea Street frontage](https://media.timeout.com/images/102524799/750/562/image.jpg) and [takeout entrance](https://onthegrid.city/boston/east-boston/santarpios) guided the paired projecting bays, siding, chef sign, brick base and side pickup door. Use `#favorites=santarpios`, `#favorites=santarpios-1` or `#favorites=santarpios-2`.

## Beacon Hill Pub

At this historical stop, select a fixed position and drag to pan. Choose **Walk in** from the street or **Explore** from any interior view to switch to walking. **Drive here** starts the Highlander on Charles Street.

| Button | Direct link fragment |
| --- | --- |
| Street | `#pub` or `#favorites=pub` |
| Bar | `#pub=bar` |
| Mirror | `#pub=mirror` |
| Games | `#pub=games` |

Open `#pub=outside` to start on foot beside the car or `#pub=walk` to enter the pub. Inside, press **E** at a game, use **1–6** to walk to an activity or **7** to walk back outside. The [pub guide](beaconHillPub.md) explains the five arcade games and karaoke.

For a separate visit on foot, `#memorial` opens at the Faneuil Hall approach to the [New England Holocaust Memorial](memorial.md) in Carmen Park.

## Visual references

Street-level photos guided the order of shops, door and window proportions, lettering, awnings and sidewalk furnishings. Google satellite views provided a second angle on roof shapes, corners, setbacks and the relationship between adjoining buildings. The existing game footprints and elevation data still define the map.

| Block | Tour links | Reference notes |
| --- | --- | --- |
| [Harvard Square from above](https://www.google.com/maps/@42.37245,-71.11624,20z/data=!3m1!1e3) | `#favorites=harvard`, `#favorites=bartleys`, `#favorites=grolier` | [Bookshops, diner, upper stories and double-globe lamps](bookrow.md) |
| [Main and Columbia from above](https://www.google.com/maps/@42.36351,-71.099536,20z/data=!3m1!1e3) | `#favorites=althea`, `#favorites=tosci` | [Main Street panorama](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.363384%2C-71.09932&heading=346&pitch=1&fov=70) and [east end](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.36337%2C-71.099244&heading=317&pitch=5&fov=86) |
| [Beacon and Brimmer from above](https://www.google.com/maps/@42.35595,-71.07125,20z/data=!3m1!1e3) | `#favorites=cheers` | [Front elevation](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.35579%2C-71.071155&heading=342&pitch=11&fov=89) and [Brimmer approach](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.355745%2C-71.07132&heading=24&pitch=20&fov=85) |
| 147–149 Charles Street, circa 2020 | `#favorites=pub` | [Beacon Hill Pub exterior, interior and neighboring storefronts](beaconHillPub.md) |
| [Union Street from above](https://www.google.com/maps/@42.36136,-71.05694,20z/data=!3m1!1e3) | `#favorites=oyster`, `#favorites=bell` | [Oyster House, Bell in Hand and adjoining terrace](oyster.md) |
| [Hanover Street from above](https://www.google.com/maps/@42.36402,-71.05442,19.6z/data=!3m1!1e3) | `#favorites=modern`, `#favorites=vittoria`, `#favorites=mikes`, `#favorites=giacomos` | [Modern, Vittoria, Stanza, Mike’s and Giacomo’s](hanover.md) |

### 907 Main

The [hotel exterior](https://media.cntraveler.com/photos/5faebb9d127cb0af541a0270/16%3A9/w_2560%2Cc_limit/Exterior%25201%2520V2.jpg) informed the brick street wall, dormers, zinc roof level, projecting green bays and vertical numerals. [Toscanini’s locations](https://tosci.com/about-us/locations-2/) and the [storefront photo](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/25/76/4e/57/exterior.jpg?h=1400&s=1&w=1400) informed the east counter and entrance. The model puts a restaurant, hotel entrance, and ice cream counter behind a shared glazed facade, with separate tables, pendants, brass rails, cups and flavor boards. The east wall carries an original abstract design.

### Hampshire House

A [close-up of Cheers](https://upload.wikimedia.org/wikipedia/commons/d/d3/Cheersbostonclose.jpg) and [entrance photograph](https://filmoblivion.com/wp-content/uploads/2018/01/cheers1.jpg) informed the double-sided pub sign, flanking menus, railings, flags, canopy supports and arched stone base. The floor mesh stays continuous over the basement stairwell, with a darkened stair inset behind the fence.

## Scope and checks

Most interiors are street-facing vignettes. Beacon Hill Pub includes two walkable rooms and three fixed interior views. Dimensions, rear walls, reflections, lighting, window art, business occupancy and movable fixtures are interpretations across different photo dates. Local wear, repairs and iron covers are generated deterministically along the streets. Their positions do not describe actual utility infrastructure.

The tour data lives in [favorites.js](../../favorites.js). The storefronts remain visible in free drive and map searches. Run `node tools/shops/squares.js` to check geometry, route starts, sightlines, storefront placement and the tour. After changing the survey or the street props, also inspect the tour at desktop and phone dimensions. The ray tests cannot flag all poles, pedestrians, glass or typography issues.
