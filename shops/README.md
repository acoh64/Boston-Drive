# Boston at sidewalk scale

The numbered frontages use the same projected ground as the [city survey](../tools/metro/README.md).
Measure along the street axis in metres, then use the perpendicular setback to
place the shop. Positive and negative offsets face each other across the road.
The wall cuts use the host's actual triangles. The roof and other shop walls
stay intact. Hand-built buildings without a survey wall get shallow displays.
Far cells use inexpensive shutters. Full rooms stream into view at 196 metres,
with window displays, fences and outdoor furniture at 98 metres.

## What the model represents

Sources for business placement include [City of Boston food establishment
licenses](https://data.boston.gov/dataset/active-food-establishment-licenses),
[OpenStreetMap](https://www.openstreetmap.org/copyright) and the references below.
They disagree in places or show different dates. Plans provide scale and visual
references, including existing conditions for proposed changes. A licensed name
can cover multiple restaurants and several addresses can share an entrance.
There is no live business feed. Interiors behind glass, furnishings, small type
and some uncertain shop widths are artistic reconstructions. The signs, displays,
architecture and material patterns are drawn in code. No photography is embedded.

## Boylston Street

The [finish location](https://mapcarta.com/N7644779165) opposite 665 retains
its eastbound station. [RoadSafe](https://www.roadsafetraffic.com/roadsafe-paints-boston-marathon-start-and-finish-lines/)
describes the year-round paint. The [2025 coverage](https://www.bostonglobe.com/2025/04/18/sports/boston-marathon-2025-how-to-watch-stream/)
informed the blue, white and yellow lettering. The stencil, date and laurel
are original interpretations. The painted span follows the game’s road
section and leaves the protected lane clear.

At Exeter, [Bergmeyer’s renovation photos](https://www.bergmeyer.com/work/699-boylston-street)
and [more views](https://architizer.com/projects/699-boylston-street/) inform the
two-floor glass base, projecting bays, silver canopy, revolving door, lit
marble and walnut reception. The 699 Boylston entrance sits between the bank
and [Boston Conservatory at Berklee](https://bostonconservatory.berklee.edu/news/boston-conservatory-announces-three-new-dance-studios-at-699-boylston-street).
The study of its [studio fittings](https://bostonconservatory.berklee.edu/academics/conservatory-facilities)
and [AT&T](https://www.att.com/stores/massachusetts/boston/115828) represents
the view through the glass. The room layouts, sign dimensions and lit
displays are estimates. The retail levels and studios are exterior scenes.

- [Café Landwer](https://landwercafe.com/catering-boston-back-bay/) lists its
  entrance at **653**. Its [opening photos](https://www.boston.com/food/restaurants/2022/01/26/cafe-landwer-back-bay-boston/)
  and [restaurant gallery](https://www.opentable.com/r/cafe-landwer-back-bay-boston)
  informed the angled glass, dark window frames, white masonry, red seating,
  gold letters and café terrace.
- For [Sakabayashi’s street front](https://www.opentable.com/r/sakabayashi-sushi-tavern-boston),
  the [opening announcement](https://prtimes.jp/main/html/rd/p/000000515.000049164.html)
  and [665 Boylston filing](https://www.boston.gov/sites/default/files/file/2024/05/665boylstonstreetproposeddesignelements.pdf)
  informed the blue canvas, lantern and teak dining furniture. The mural is an original illustration.
- `node tools/metro/copley.test.js` checks the placement of the paint,
  the street wall, the map entries, the shop geometry and the space left
  for trees, streetlights, station entrances and the memorials.

- Copley and the finish line use the city's [569](https://www.boston.gov/sites/default/files/imce-uploads/2019-04/bbac_569_boylston_street.pdf),
  [581](https://www.boston.gov/sites/default/files/file/2023/04/581%20Boylston%20Street%20Presentation_2.pdf) and [669](https://www.boston.gov/sites/default/files/imce-uploads/2017-12/2017-11-29_bbac_presentation_cava_669_boylston.pdf) Back Bay submissions,
  [the Marathon Place photographs](https://www.elevatedboston.com/property/671-673-boylston-street-boston-ma-02116/3051713/)
  and [Marathon Sports Boston](https://www.marathonsports.com/locations/boston).
  The shop clock estimates the days to Patriots’ Day when you arrive. See the
  [B.A.A. calendar](https://www.baa.org/races/boston-marathon/) for actual race times.
- [Charlesmark](https://www.charlesmarkhotel.com/), [Sakabayashi](https://sakabayashi.com/)
  and [the former bank](https://bankerandtradesman.com/santander-opens-new-boston-branch/)
  helped reconcile conflicting map labels.
- Exeter to Fairfield follows the photo elevations for [745](https://www.boston.gov/sites/default/files/file/2022/08/745boylstonstreet_presentation.pdf),
  [755](https://www.boston.gov/sites/default/files/file/2021/06/755%20Boylston%20St.pdf) and [761–793](https://www.boston.gov/sites/default/files/file/2021/09/FINAL%20761-793%20Boylston%20Street.pdf). The twin-arched frontage now has
  [First Watch](https://firstwatch.com/locations/boylston-street) and Swingers.
  Other updates include [PNC](https://linearretail.com/property/729-boylston-street/)
  and the [Lenox restaurants](https://www.lenoxhotel.com/boston-hotel-restaurants/).
- The [855 Boylston submission](https://www.boston.gov/sites/default/files/imce-uploads/2018-02/180201_855_boylston_bbac_submission_updated.pdf) shows the massing, grid, stone
  bands and nearby storefronts. The [Apple Store engineers](https://www.eocengineers.com/projects/apple-boylston-street-156/)
  describe the glass stair and [Bergmeyer](https://www.bergmeyer.com/work/dicks-house-of-sport-boston)
  shows the new House of Sport. The cutaways approximate the visible display
  space. The rooms in these two stores are for viewing through the glass.
- The [Prudential directory](https://www.prudentialcenter.com/map/),
  [Mikyoung Kim Studio](https://myk.studio/the-prudential-exchange/) plaza design and
  [Perkins&Will](https://perkinswill.com/news/reimagining-the-observation-deck/)
  informed the entrance, wind-responsive sculpture garden and tower.
  [La Maison du Chocolat](https://www.lamaisonduchocolat.com/en_us/stores/usa/boston/boylston-street),
  [Frette](https://www.frette.com/en-us/stores), [Sweeney’s](https://sweeneysboston.com/),
  [Sir Speedy](https://www.sirspeedy.com/BostonMA140),
  [Tesla](https://www.tesla.com/findus/location/store/bostonboylstonstreet)
  and [T-Mobile](https://www.t-mobile.com/stores/bd/t-mobile-boston-ma-02116-3slx)
  provide supplemental storefront information.
- Between Gloucester and Hereford, [the Hynes study](https://www.mass.gov/doc/chapter-3-hynes-convention-center/download)
  shows the profile of the glazed vault, the circular skylight and the slope
  of the copper roof. [899](https://www.boston.gov/sites/default/files/embed/file/2016-12/899_boylston.pdf), [Dani’s](https://www.danisqueerbar.com/),
  [Boston Fire Historical Society](https://bostonfirehistory.org/firehouses/active-firehouses/engine-33ladder-15-941-boylston-st-back-bay/)
  and [Dillon’s](https://www.boston.gov/sites/default/files/imce-uploads/2017-06/dillons_-_bbac_hearing_materials.pdf) helped with storefronts, the two apparatus
  bays and the brick courtyard. The truck positions show a particular moment.
- The two [Hynes headhouses](https://commons.wikimedia.org/wiki/Category:Hynes_Convention_Center_station)
  use different materials, sizes and door styles. The gated entrance faces
  Boylston. [130 Mass Ave](https://commons.wikimedia.org/wiki/Category:130_Massachusetts_Avenue),
  [Berklee Performance Center](https://commons.wikimedia.org/wiki/Category:Berklee_Performance_Center)
  and [1140 Boylston](https://commons.wikimedia.org/wiki/File%3A1140_Boylston_Street_-_Berklee_College_of_Music_%2854954547675%29.jpg)
  show the corner colonnade, the three arches and the round end near Ipswich.
  Other references include [Berklee Bookstore](https://www.berklee.edu/academics/facilities/berklee-bookstore)
  and [the Bebop](https://www.thebebopboston.com/contact).
- The bronze and stone frontage at [Lyrik](https://www.samuelsre.com/properties/lyrik-back-bay/)
  follows the measured property outline. [Lyrik’s directory](https://lyrikbackbay.com/eat-shop/),
  [Avra](https://theavragroup.com/avra-boston) and [Rivian](https://rivian.com/spaces/boston)
  establish the tenants. The split of the outdoor plaza between them is approximate.
- [The site plan and elevations for 500](https://www.districtadvisors.com/static/sitefiles/portfolio/060424_500_boylston_SUITEA.pdf) identify the Boylston,
  Berkeley and Clarendon wings. The [design team’s photos](https://www.klopfermartin.com/news/thin-to-thick-urban-plazas)
  show the rebuilt forecourt. The footprint now runs behind the plaza.
  See [Bergmeyer’s Cactus Club project](https://www.bergmeyer.com/work/cactus-club-cafe-boston-back-bay)
  for the rounded facade.
- Across the street, [501](https://501boylston.com/), [Daily Provisions](https://www.dailyprovisions.co/location/back-bay/)
  and this [photograph of the portico](https://hoodline.com/2026/05/daily-provisions-targets-back-bay-with-501-boylston-cafe-takeover/)
  show the Clarendon corner, granite steps and fluted piers, with
  [RH](https://rh.com/us/en/boston) in the historic museum at the other end.
- Farther east, [431](https://www.boston.gov/sites/default/files/imce-uploads/2018-10/2018-08-20_life-alive_boylston_bbac_2.pdf), [the 399 street elevation](https://content.boston.gov/sites/default/files/embed/file/2017-01/399bs_retail_cbt_signage_guidelines_submitted_to_bbac_-_final_1-6-17.pdf),
  [the Berkeley Building](https://awperry.com/420-boylston-street-back-bay-boston-ma/)
  and [416](https://awperry.com/wp-content/uploads/2023/04/416BoylstonStreetBrochure.pdf) are the basis for the recessed glass,
  copper-colored frames and store positioning. The former
  [Beatnic unit](https://bostonrestaurants.blogspot.com/2025/02/beatnic-in-bostons-back-bay-has-closed.html)
  has a shutter. The ground floor at [350](https://350-boylston.com/main.cfm?pid=aboutprop&sid=introduction)
  draws on [retail concept art](https://www.loopnet.com/Listing/350-Boylston-St-Boston-MA/34097461/).
- [Arlington Street Church](https://www.ascboston.org/about/building.html) describes
  its brownstone, Tiffany windows and 190-foot spire. The game’s glass is an original
  interpretation. Four working clock faces follow simulation time.

## Along the Garden and Common

- [The Heritage directory](https://www.theheritageonthegarden.com/), [Legal Sea Foods](https://www.legalseafoods.com/legal-sea-foods-returns-to-park-square-in-all-new-location/),
  [Mario Russo](https://mariorusso.com/pages/contact), [Bistro du Midi](https://maps.apple.com/place?_provider=9902&address=272+Boylston+St%2C+Boston%2C+MA++02116%2C+United+States&coordinate=42.3518889%2C-71.0693801&name=Bistro+du+Midi&place-id=IA88DDDF18EEA88A6) and
  [Four Seasons](https://press.fourseasons.com/boston/hotel-facts/) informed the placement of shops on both sides of the
  Heritage block, the bistro awnings and the hotel entrance. The porte-cochère
  is visual scenery. The collision boundary still follows the street wall.
- The [Piano Row overview](https://aknextphase.com/piano-row-buildings-part-2/) and [Steinert Hall article](https://aknextphase.com/buildings-piano-row-steinert-hall/)
  describe the historic façades and their ornament. The marquee shape and doors
  take cues from [the Colonial Theatre plans](https://www.boston.gov/sites/default/files/imce-uploads/2017-11/colonial_theatre_presentation_0.pdf).
  The playbills and the show on the marquee are fictional.
- [Emerson Tatte](https://tattebakery.com/locations/ma/boston/80-boylston-s/), [the Grand Lodge](https://massfreemasonry.org/boston-masonic-building/) and
  [Chinatown Library](https://www.bpl.org/locations/chinatown/) help anchor the downtown end. At
  [Liberty Tree Plaza](https://www.boston.gov/news/color-flows-honors-history-liberty-tree-plaza) the paving includes an original color study.
- [Boston Common master plan](https://www.boston.gov/sites/default/files/file/2023/05/BCMP_chapter2.pdf), especially pp. 99–100,
  [UnCommon Stage](https://uncommoncorner.org/visit-us/) and [the Public Garden](https://friendsofthepublicgarden.org/our-parks/the-garden/)
  inform the baselines for planting, fixtures, the Green Line entrances and the
  south walk. The concert setup and outdoor seating represent a warm-weather
  evening. [Poe](https://www.tripadvisor.co.uk/Attraction_Review-g60745-d15121630-Reviews-Edgar_Allan_Poe_Statue-Boston_Massachusetts.html) and the Garden monuments use simplified casting
  shapes and original ornament. They are fixed in place.

### West of the Fens

- [Boston's Boylston Street project](https://content.boston.gov/sites/default/files/file/2021/08/Web%20presentation%20Boylston%20Street%20Project.pdf), the [Van Ness retail plan](https://www.thevanness.com/retail/),
  [Fenway Triangle](https://www.boylstonproperties.com/properties/fenway-triangle-trilogy/), [Harlo](https://www.skanska.com/us/en/media/press-releases/2017/skanskas-second-multi-family-tower-in-boston-the-harlo-opens-in-the-fenway), [Viridian](https://www.theviridian.com/map/) and [the Bon](https://bymorro.com/boston/the-bon/)
  anchor the modern retail blocks. Smaller addresses include
  [CB2](https://www.cb2.com/stores/fenway/str67), [Star Market](https://local.starmarket.com/ma/boston/33-kilmarnock-st.html), [Handle Bar](https://www.thehandlebarstudios.com/ourstudios/fenway),
  [Pavement](https://pavementcoffeehouse.com/pages/fenway), [Blackbird](https://www.blackbirddoughnuts.com/contact), [Van Leeuwen](https://thefenway.com/locations/van-leeuwen/),
  [bartaco](https://bartaco.com/location/fenway/), [Saloniki](https://www.salonikigreek.com/locations), [Chase](https://www.chase.com/locator/banking/us/ma/boston/1260-boylston-st),
  [Halal Guys](https://thehalalguys.com/locations/locations-list/countries/us/ma/boston/), [Guitar Center](https://stores.guitarcenter.com/ma/boston/550) and [Sunoco](https://www.sunoco.com/locations/city/boston-ma).
  The two closed [Fenway Triangle dining rooms](https://www.nbcboston.com/entertainment/food-drink-nightlife/sweet-cheeks-q-and-fools-errand-in-bostons-fenway-have-closed/4054304/) retain their glass and awnings.
- The [Verb gallery](https://www.theverbhotel.com/gallery) and [hotel redevelopment photos](https://www.samuelsre.com/properties/verb-hotel/)
  show the wood battens, canopy and illuminated panels. The standing
  [Cisco beer garden](https://www.ciscobrewersfenway.com/location) replaces the original burger stand.
  [Tasty Burger](https://www.tastyburger.com/vanness/) faces Van Ness with a second sign around
  the corner. The service bay at Ipswich follows the map inventory. Its
  branding is less certain, and any price displays are fictional.
- [Street views of the stone arch](https://www.apartments.com/1163-1191-boylston-st-boston-ma/2j45ddc/) and [paired columns](https://www.apartments.com/1185-boylston-st-boston-ma-unit-22/nrpye0p/)
  distinguish the entrances. The row uses repeated architectural modules.
  The [Fenway Garden Society plan](https://fenwayvictorygardens.org/s/FGS-Garden-Map-Logo.pdf)
  and [park history](https://www.emeraldnecklace.org/poi/boylston-street-bridge) inform the garden rows,
  principal walks and granite parapets. Individual crops are imagined.
  This keeps the surface crossing playable during the [Bowker work](https://www.mass.gov/info-details/about-the-bowker-overpass-replacement-and-widening-over-i-90-mbta-ipswich-street).

## Charles Street, Beacon Hill

The two axes meet at the bend. We fitted the shop partitions to the actual
street walls, including the level change at the bookshop, the shortened
brick corner on the plaza and the clock above the Meeting House. The
playable Beacon Hill Pub and its period neighbors stay. Elsewhere the
street combines architecture and tenants from different dates. A few
unnamed bays represent unresolved or changing leases. The signs, window
displays and rooms are interpretive.

- [Beacon Hill Civic Association](https://www.bhcivic.org/directory.html) and [merchant list](https://www.bhcivic.org/merchant-loyalty-program.html),
  [Boston neighborhood guide](https://www.boston.gov/departments/small-business-development/neighborhood-business-guide) and local business listings.
- [Beacon Hill Hotel and nearby storefront elevations](https://www.boston.gov/sites/default/files/embed/file/2019-06/bhac_25charles.pdf),
  [National Park Service record](https://npgallery.nps.gov/AssetDetail/7572049b-74c7-4f57-a1e9-a12479b046dd),
  [70 Charles Street elevations](https://www.districtadvisors.com/static/sitefiles/portfolio/70CharlesStreetBrochure_R.pdf), [Tatte](https://tattebakery.com/locations/ma/boston/70-charles-street/),
  [Beacon Hill Books & Cafe](https://www.bhbooks.com/pages/cafe/), [A Sanctuary Cafe](https://www.asanctuarycafe.com/),
  [The Sevens](https://commons.wikimedia.org/wiki/File%3AThe_Sevens%2C_Beacon_Hill.jpg) and [Beacon Hill Chocolates](https://beaconhillchocolates.com/).
- [The Paramount](https://www.paramountboston.com/location/the-paramount-beacon-hill-ma/), [DeLuca’s](https://www.delucasmarket.com/contact/),
  [Gary Drug](https://www.garydrug.com/location), [E.R. Butler](https://www.erbutler.com/contact), [Scrappie’s](https://scrappiespizzeria.com/),
  [Willie’s](https://www.williesboston.com/location/williesboston/), [Kured](https://kured.co/) and [Nuts Factory](https://www.nutsfactory.com/pages/nuts-factory-beacon-hill).
- At Charles Circle, use the **existing** views on pp. 4–5 of the
  [155–159 Charles Street submission](https://www.boston.gov/sites/default/files/file/2026/02/155%20Charles%20St_Presentation%20%281%29.pdf) and
  [The Whitney Hotel](https://www.whitneyhotelboston.com/). The low pharmacy stays in the scene.
  The [redevelopment approval](https://beaconhilltimes.com/2026/05/29/bhac-gives-final-approval-for-ambitious-project-proposed-for-charles-and-cambridge-streets/) concerns a future building.
- [Paws on Charles](https://www.pawsoncharles.com/), [UPS](https://locations.theupsstore.com/ma/boston/139-charles-st), [J.P. Licks](https://jplicks.com/locations),
  [Brick Street Bagels](https://www.nbcboston.com/entertainment/food-drink-nightlife/one-of-bostons-top-rated-bagel-shops-opens-new-location-in-beacon-hill/4058764/), [Rugg Road’s move](https://beaconhilltimes.com/2026/02/13/rugg-road-paper-co-settles-into-new-home-at-130-charles-st/),
  [89 Charles](https://www.89charles.com/location/89-charles/), [December Thieves](https://decemberthieves.com/pages/our-story),
  [East Coast Ivy](https://beaconhilltimes.com/2025/09/25/east-coast-ivy-boutique-on-the-move/) and [candy store signage](https://beaconhilltimes.com/2026/08/28/bhac-approves-sign-for-new-charles-street-candy-store/).

## Park Plaza and Charles Street South

Street-level checks are linked here for comparison. The game ships original
geometry, lettering and room drawings, with no imagery or Street View data
embedded. The panoramas available at a given location may change.

- [Poe Square](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.352435%2C-71.067449&heading=143.2&pitch=0&fov=79),
  [L.J. Peretti](https://ljperetti.com/directions-contact/) and [Old Town Trolley](https://www.trolleytours.com/boston/map).
- [The restaurant arcade](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.35207%2C-71.067325&heading=73.3&pitch=0&fov=79),
  [CityPlace](https://www.boylstonproperties.com/properties/cityplace/), [the horse statues](https://gargoylesandgrotesques.wordpress.com/tag/p-f-changs-charles-street-boston-ma/),
  [Chipotle](https://locations.chipotle.com/ma/boston/8-park-plz) and the [garage entrance](https://www.pilgrimparking.com/boston-parking-garages/cityplace-garage).
  The ramp and lobby are visual details. The garage has closed gates.
- [One Charles](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.351194%2C-71.066948&heading=226.2&pitch=0&fov=79),
  [Ostra](https://ostraboston.com/fact-sheet/), [the Stuart side](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.35091%2C-71.067125&heading=359.1&pitch=0&fov=79) and
  [CVS](https://www.cvs.com/store-locator/cvs-pharmacy-locations/Massachusetts/Boston).
- [Across Stuart](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.350727%2C-71.066787&heading=250.3&pitch=0&fov=79),
  [Rebel’s Guild](https://rebelsguild.com/contact/), [New England Law](https://www.nesl.edu/contact),
  [Found Hotel](https://www.oyster.com/boston/hotels/found-hotel-boston-common/) and the [later hotel exterior](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.350044%2C-71.066632&heading=80.2&pitch=0&fov=79).
- [City park plan, p. 6](https://www.boston.gov/sites/default/files/file/2024/08/bayvillagepark_presentation.pdf), [church](https://www.bccsg.org/about.html),
  [Charles Street Dental](https://charlesstdental.com/), [Bella Florist](https://bellafloristboston.com/about-us/),
  [the last block](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.349234%2C-71.066471&heading=255.5&pitch=0&fov=79) and
  [corner at 135](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3489%2C-71.066537&heading=281.5&pitch=0&fov=79). The [skate shop’s
  page](https://ckinchla.wixsite.com/beaconhillskate) says it’s closed. This scene uses the Corner Store
  shopfront visible in June 2026.

### Boston Street, Andrew Square to Edward Everett Square

Five local frames follow the bends of this segment. A Street View study of [the fork](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.328919%2C-71.057419&heading=113.8&pitch=0&fov=79), [St John Paul II](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.327965%2C-71.05796&heading=118&pitch=0&fov=79), [the bridge](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.327145%2C-71.058325&heading=267.6&pitch=0&fov=79), [the service yard](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.325692%2C-71.058971&heading=288.2&pitch=0&fov=79) and [the market](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.325513%2C-71.059051&heading=108.2&pitch=0&fov=79) informed the blue and yellow siding, stairs and pickets, brick piers and cabinet signs. Cross-checks include [Andrew Square branch](https://www.rocklandtrust.com/about-us/locations/south-boston-andrew-square-ma-branch), [Andrew Square Liquors](https://www.loc8nearme.com/massachusetts/boston/andrew-square-liquors/3731033/), [Gentle Movers](https://www.gentlemovers.com/contactus), [The Fortress](https://www.thefortress.com/contact/), [Falvey Finishing](https://nextdoor.com/pages/falvey-finishing-co-dorchester-ma/) and [DJ’s Market](https://djsmarketanddeli.com/). The first two businesses on the east flank have addresses on Dorchester Avenue.

The bend further south passes [the William Clapp House](https://www.dorchesterhistoricalsociety.org/william-clapp-house), [Mass Motors](https://www.massmotorsinc.com/about-us.html), [224 Boston](https://www.224boston.com/contact) and the Mayhew Street campus of [Boston Collegiate](https://www.bostoncollegiate.org/contact/). Compare [the historical society](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.323168%2C-71.060568&heading=298.2&pitch=0&fov=79), [the workshops](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.322697%2C-71.06089&heading=284.4&pitch=0&fov=79), [the restaurant](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.322332%2C-71.061017&heading=104.4&pitch=0&fov=79), [the school](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.321695%2C-71.061238&heading=99.3&pitch=0&fov=79) and [Dunkin’](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.320907%2C-71.061317&heading=83.2&pitch=0&fov=79). The raised brick plaza and bronze pear are an interpretation of [Laura Baring-Gould’s Clapp Pear](https://www.edwardeverettsquare.org/slideshow3/slide01.html) in [Edward Everett Square](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.320316%2C-71.061633&heading=119.5&pitch=0&fov=79). The gardens, seating, signs and parking occupancy are illustrative. Twenty-six spaces are set individually in yards and forecourts, with the usual collision and vehicle physics.
