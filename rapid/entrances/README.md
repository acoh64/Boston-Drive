# Red Line street entrances

On desktop, look for the T discs and the maps with a yellow station marker. Approach an entrance on foot and follow the **E** prompt. The game handles the transfer to the platform at street level. The visible stairs, fare lobbies, lifts and escalators show where that connection leads. The covered busway at Andrew is scenery.

There are 63 usable door locations at 11 stations, plus the separate Charles/MGH and JFK/UMass models. Davis, Harvard and Central retain the square landmarks. Park Street shares its two main doors with the Green Line. **E** returns to your line and **Enter** selects the other platform. Both buttons work with a mouse. Arrival boards use the simulation’s train times, including the train at the platform. The clocks on the department store, South Station and Andrew tower follow the city’s time of day. The diagrams show the playable stretch and indicate the southern branches beyond JFK/UMass.

## Street layout

[Gate data](../gates.js) uses [MBTA GTFS stops and pathways](https://www.mbta.com/developers/gtfs). The city survey in the desktop map supplied the building outlines and roof sections. Each entry in [layout.js](layout.js) has a local coordinate frame in metres. The origin is the centre of the threshold, positive X goes right when facing the doors and positive Z goes out to the street. Thresholds were adjusted to fit the mapped walls, sidewalks and travel lanes. The largest shift from the corresponding stop point is about 10 m at the South Station bus terminal.

The station models are interpretations. Features such as canopy ribs, shop signs, public art and street furniture reflect references from different dates. The meshes, textures, lettering, clocks and maps are drawn in the game. No reference photos or remote assets are loaded during play.

## Architectural references

* **Alewife** preserves the garage around the new entry lantern and smaller weather lobbies. See [Alewife Station and Garage](https://sah-archipedia.org/buildings/MA-01-NC5) and the [Russell Field entrance](https://milesintransit.com/2013/01/31/alewife/).
* **Davis** has doors on College and Holland, with the community path behind the plaza. [Somerville’s Davis Square presentation](https://s3.amazonaws.com/somervillema-live/s3fs-public/2022-10/Design%20Presentation_MBTA%20Davis%20Sq._Oct_11_2022.pdf#page=6) shows both sides.
* **Porter** has folded glass roofs and exposed trusses. [Cambridge’s Massachusetts Avenue plan](https://www.cambridgema.gov/-/media/files/cdd/planning/studies/portertocommon/lma_draft_report_20121213.pdf#page=8) and [Gift of the Wind restoration project](https://www.cambridgema.gov/-/media/files/cpa/projectsrecommendations/fy27projectrequestsbook.pdf#page=26) informed the plaza and moving sculpture.
* **Harvard** keeps the plaza pavilion. The [entrance photographs](https://commons.wikimedia.org/wiki/Category%3AHeadhouses_of_Harvard_station) and [elevator coverage](https://www.thecrimson.com/article/2012/1/26/mbta-harvard-square-elevator/) informed the side stairs and glass lift.
* **Central** has directional boards at the existing Massachusetts Avenue entrances. See the [Central Station architectural survey](https://sah-archipedia.org/buildings/MA-02-017-0001).
* **Kendall/MIT** has a tapered [composite canopy](https://www.lymanmorse.com/lyman-morse-technologies/) with [sequential lighting](https://standardvision.com/mbta-kendall-mit). Across Main Street, the [outbound station plans](https://www.cambridgema.gov/-/media/files/cdd/transportation/transitcommittee/2023/12dec/20231207_tac_a_kendall.pdf?la=en) and [completed work](https://www.mass.gov/news/healey-driscoll-administration-celebrates-major-upgrades-at-kendallmit-station) informed the glass pavilion and terrace.
* **Park Street** uses [the Tremont and Winter Street entrances](https://milesintransit.com/2017/10/31/park-stree/) for the shared pavilions, lifts and side stairs.
* **Downtown Crossing** uses a [street-by-street entrance survey](https://milesintransit.com/2017/11/27/downtown-crossing/) and [Boston’s Filene’s study](https://www.cityofboston.gov/images_documents/Filene%27s%20Complex%20Study%20Report%2C%20as%20amended_tcm3-12655.pdf#page=10) for the projecting clocks and Summer and Washington Street frontages.
* **South Station** pairs the [curved granite terminal](https://www.mass.gov/files/documents/2018/08/01/SSX_Updated_Historic_Tech_Report-March%202016%20UPDATE_Final_20170320%20FINAL.pdf#page=26) and [eagle clock](https://www.boston.com/news/local-news/2020/02/24/south-station-winding-eagle-clock/) with [Machado Silvetti’s louvered glass entrances](https://www.machado-silvetti.com/dewey-square-mbta-head-houses).
* **Broadway** uses [the two station buildings](https://milesintransit.com/2015/02/07/broadway/) for the pressed glass, red signage and covered seating. The coffee shop reflects an earlier storefront.
* **Andrew** follows the [clock tower and busway](https://milesintransit.com/2015/10/23/andrew/) and the [Andrew Square streetscape](https://www.bostonplans.org/getattachment/82f90781-1fb1-43a4-ae42-263962bf3b40#page=17).

## Integration and checks

1. Call `prepareKiosks(data,blocks)` before `graph(data)`. It replaces selected survey rows, retains the original indices and supplies collision polygons.
2. Call `reserveKiosks(g,detail)` after `reserveStation` and before paving and terrain. It reserves space for the 26 new stair openings and keeps trees and fixtures out of the approaches.
3. Call `buildKiosks(scene,g,mat)` after loading the desktop Red Line. It attaches the street meshes and signs, and sets the door positions and preferred camera angles. Fine detail and dynamic displays update near each station. Larger silhouettes remain visible from farther away.
4. With the desktop map built, run `node rapid/entrances/entrances.test.js` from the game directory. It checks the survey replacements, street clearance, stair depths, all door targets, the 21 station and direction combinations, Park Street transfers, camera views, geometry, distance culling, signs and clock updates.
