# Walk-in Boston

Press **L** in free drive to choose a destination. Pick the main card to go inside, or Drive to set a route. Park and press **E**, walk to the door and press **E** again. WASD walks. Drag to look. **C** changes the walking camera. The numbered activities walk you to their real positions. **Esc** leaves an activity, the named street button walks out the door and **R** returns to the Highlander. **F** controls game audio. Visit and completion stamps stay in this browser.

[Browse all 29 places](../dist/index.html#places) by area, straight-line distance or what you have left to explore. Press **/** for search. Try an address, activity, or neighborhood. **Enter** goes inside the first match, **Shift+Enter** sets driving directions. At [Beacon Hill Pub](../dist/index.html#pub=walk) a round of darts, an arcade game or a song will stamp your visit.

## Brothers Marketplace

[Start at 1 Broadway](../dist/index.html#enter=brothers/street) in Kendall Square. Enter with **E**. Browse the produce tables, pick up coffee, follow the Cambridge mural to the self-checkouts and scan your basket at register 5. Take a seat by the windows, or head back outside. See the [market guide and references](brothers/README.md) for all eight stops.

## Brattle Book Shop

At [9 West Street](../dist/index.html?season=fall&time=15.4#enter=brattle/street), the hanging book and pencil point to the [main floor](../dist/index.html#enter=brattle) and the [outdoor sale lot](../dist/index.html#enter=brattle/yard). You can also [ride the Red Line from Harvard](../dist/index.html#transit=brattle/harsq) and walk from Downtown Crossing. This location uses the full desktop map.

Browse with **E**. Flip between two books with **Left** and **Right**. **Space** opens one. **T** shows the ticket you need next and offers a walk to the right section. While at the carts, **1**, **3** and **5** select the prices. There are three more tickets inside, one on each floor. At Maps & prints, press **M** to unfold a map of Boston and see where your stories take place. Collect all six tickets to save an illustrated postcard and a fully stamped city map.

See the [storefront](brattle/front/README.md), [sale lot](brattle/lot/README.md) and [interior](brattle/room/README.md) notes for photo references and layout choices. The stories and the game are fictional. The sale lot stays open in the game regardless of the weather and time.

## Central Square

[Enter Tasty Burger](../dist/index.html#enter=tasty) at 23 Prospect Street or go straight to the [counter](../dist/index.html#enter=tasty/order) or [table](../dist/index.html#enter=tasty/pool).

- Click the menu, or use 1–4 for a burger, left and right for a side, up and down for a shake, then Enter. The kitchen keeps going during other activities. The green dot marks where to go next. You can collect your tray and sit by the window. Use 1–3 to eat or drink.
- At the pool table, play Dom, take turns on one device or practice. Click on the cloth to aim, fine tune with the arrow keys and Shift, set power with up and down, then press Space. H cycles suggested lines. C sights along the cue and you can drag sideways to aim from there. Drag the cue-ball icon for spin and press X to center. Hold Shift during a shot to speed up the roll.
- House rules keep the table open after the break. The first legal object ball after that decides solids and stripes. Make a legal pot to shoot again. First hit your group and either sink a ball or reach a cushion after contact. A foul gives ball in hand. Click to place or use WASD and Enter. M lets you reposition before the shot. Clear yours and then sink the eight cleanly. An early eight loses, except on the break where it returns to the spot. You can take a break for food and resume while the room stays loaded.
- Switch among four original sports feeds or put on a track at the jukebox. The four songs were written for the game. The people and broadcasts are fictional.

The public side of the space is reconstructed from the supplied room photographs, including the chalk mural, high chairs, pressed tin ceiling, rear tables, exposed ducts, white wainscoting and black-framed glass. The kitchen, staff, dimensions and areas outside the photos are interpreted. No private pictures, identifying details about the photographer, portraits or recordings from the photos are included.

The [restaurant directory](https://www.tastyburger.com/find-a-location/), [Central Square hours](https://www.tastyburger.com/location/central-square/), [menu](https://www.tastyburger.com/menu/) and [flavor notes](https://order.tastyburger.com/order/tasty-burger-fenway/item-green-monster_e6ffced7-68df-4296-b619-4bf17f84a935) informed the setting and choices. The [front door](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.366128%2C-71.103363&heading=277.5&pitch=0&fov=79) and [window line](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.366056%2C-71.1034&heading=298.1&pitch=0&fov=79) were compared visually in Street View. Signs, menu illustrations, doors, walls, seating, chalkboard, food, games and glass are independently drawn geometry or generated artwork.

## Other places to try

From **L**, pick **Transit** for a train and a walk or a numbered bus for a shorter ride. The [route guide](../rapid/outing/README.md) lists the controls and shortcuts. You can also arrive outside with `#enter=manray/street` or drive to the club with `#enter=manray/car`.

| Place | What to try |
| --- | --- |
| [ManRay](manray/README.md) | Match the lights, mix a track and try the dance floor. Press **2** in the club, **H** for the long set and **Space** to play. |
| [The Phoenix Landing](phoenix/README.md) | Save penalties on the projector. Use **Q W E** high, **A D** midway and **Z X C** low. |
| [SOJUba](sojuba/README.md) | Pour three drinks, order food at the window or take a group photo. |
| [Boston Public Library](library/README.md) | Hunt for the lost volumes in Bates Hall. |
| [New England Aquarium](aquarium/README.md) | Photograph the reef as the animals come into view. |

The indoor layouts, menus, activities and fictional visitors are interpretations for the game. A detailed storefront elsewhere on the map does not imply a walkable interior.

## Implementation

`space.js` defines the shared floor plan, sight lines and collision boundaries. `index.js` creates nearby interiors on demand and releases them and their reflection probes on departure. The same geometry is visible through the Prospect Street glass from the sidewalk. In `pool/`, physics, aim and computer shots use the same cushion profiles and radii in metres. The 560 Hz time accumulator isolates break results from display refresh. `tools/places/` checks routes, doorways, finite geometry, menu variants, fouls, spin, complete games, ball placement and repeatable breaks.
## Arrow Street

[Walk into BerryLine](../dist/index.html#enter=berry) or [start a shift](../dist/index.html#enter=berry/shift). You can build a sundae, change the topping and take it to the window. In a shift you have 60 seconds to serve ten cups. Press **1–4** twice per ticket, once for the flavor and once for the topping. A missed choice costs three seconds. Each correct order moves the line outside.

The [main bay](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.371175%2C-71.114701&heading=47.3&pitch=0&fov=79), [corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.371122%2C-71.114605&heading=330&pitch=0&fov=79) and [Mass Ave elevation](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.371335%2C-71.114475&heading=227&pitch=0&fov=79) informed the clapboard, roof profile, trim, lamps, patio and placement of the neighboring shop windows. The [store menu](https://berryline.square.site/) informed the selection. The group of 32 customers, timed shift, staff and exact service area layout are fictional. The counter, lettering, artwork, cups, food, faces and audio were created for the game.

## Harvard Square

Visit [40 JFK](../dist/index.html#enter=jfk) or [the lower bar](../dist/index.html#enter=jfk/pool). The store in the [Tasty Burger directory](https://www.tastyburger.com/location/harvard-square/) occupies two faces of the old Garage building. [JFK](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.372668%2C-71.12006&heading=122.1&pitch=0&fov=79), [the corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.372552%2C-71.120109&heading=68&pitch=0&fov=79), [Mount Auburn](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.372507%2C-71.119939&heading=45.9&pitch=0&fov=79) and [the arcade](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.37239%2C-71.119696&heading=25.5&pitch=0&fov=79) informed the arrangement of the piers, signs, entrance, gym lettering and terrace. [Tenoch](https://www.tenochmexican.com/) gets the next shop bay. [Eater's visit](https://boston.eater.com/2015/4/17/8285645/tasty-burger-cambridge-photo-gallery) and [the dining room photos](https://tinyurbankitchen.com/tasty-burger-harvard-square/) informed the stools and lower level with bar, booths and pool. The exact fixtures, room dimensions and mounted TVs are interpretations. The lower floor opens from the stair railing. It has a real lowered shot plane, with a separate lighting probe and the same full 8-ball rules as Central Square.

## Dartmouth Street

[Enter Back Bay](../dist/index.html#enter=backbay). The [station history](https://www.backbaystationrenovations.com/station-history) and [the restaurant](https://www.tastyburger.com/location/back-bay/) establish the setting. The [takeout counter](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.34718%2C-71.075826&heading=72.7&pitch=0&fov=79), [terrace](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.346992%2C-71.075736&heading=28.1&pitch=0&fov=79) and [station entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.347378%2C-71.075914&heading=73.3&pitch=0&fov=79) use the surveyed building and modeled recesses, half-round panels, banded brick piers, timber ribs and glass-block walls. [A description of the dining rooms](https://wheretowheel.us/listing_details/2263) informed the step up to the bar. Fixtures and tables are estimates. The game depicts the concourse without temporary fencing. The station banners and televised sports are original game artwork.

## Fenway, Van Ness and Ross Way

[Enter on Van Ness](../dist/index.html#enter=van) or use the [Ross Way takeout door](../dist/index.html#enter=ross). They count together. [The move](https://www.tastyburger.com/vanness/) put the restaurant around the corner from the original gas station. [M&M's project gallery](https://mandmconstructionservices.com/project/tasty-burger-boston-ma/) informed the dining-room plan, lighting, bar, takeout area and materials. The side lettering, raised window, projecting shades and picnic tables follow [the corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.345154%2C-71.099272&heading=197.4&pitch=0&fov=79), [86 Van Ness](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.345093%2C-71.099423&heading=158.4&pitch=0&fov=79) and [Ross Way](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.345003%2C-71.099147&heading=306.7&pitch=0&fov=79). The side street is named for Richard B. Ross. [The next storefronts](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.345047%2C-71.099615&heading=159.3&pitch=0&fov=79) include [Orangetheory](https://thefenway.com/locations/orangetheory-fitness/), [Van Leeuwen](https://thefenway.com/locations/van-leeuwen/) and [Bostonian Barber Shop](https://thefenway.com/locations/bostonian-barber-shop/), in that order. The game uses the numbers listed by the neighborhood directory, which lists the same number for two businesses.

## Fenway Park

[Enter Gate A](../dist/index.html#enter=fenway), [pick a view](../dist/index.html#enter=fenway/view), [try batting practice](../dist/index.html#enter=fenway/bat) or [order on Jersey Street](../dist/index.html#enter=jersey/order). Move in the concourse or use the numbered quick routes. The seats, field and two inside counters are separate stops. The connecting stairs and service areas are condensed. Arrow keys pan from a seat. Press Space to start a pitch, then Space again at the middle of the green band. Early sends it to left, late to right. Use the arrows to bias direction and lift. Hit three over the wall in eight tries. R restarts.

The [1912 entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.346479%2C-71.09877&heading=68.6&pitch=0&fov=79), [Gate A](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.346308%2C-71.098672&heading=68&pitch=0&fov=79), [El Tiante](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.346119%2C-71.098599&heading=69.3&pitch=0&fov=79), [Taste of Boston](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.345912%2C-71.09849&heading=68&pitch=0&fov=79) and [Fish Shack](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.345759%2C-71.098369&heading=69.2&pitch=0&fov=79) follow Jersey Street, using the city survey for the footprint and the [National Register record](https://npgallery.nps.gov/NRHP/GetAsset/NRHP/12000069_text) for the 11 segmented arches, ticket offices, structural bays and concessions. [MLB](https://www.mlb.com/amp/press-release/tasty-burger-returns-to-fenway-park-as-the-official-burger-of-the-boston-red-sox.html) calls the main stand Big Concourse. [The restaurant](https://www.tastyburger.com/find-a-location/) calls it Kids Concourse. The game uses the club's name. The in-game stands offer the expanded diner menu. Stand interiors and service differ from actual concessions.

The [field dimensions and Opening Day result](https://www.mlb.com/redsox/ballpark/facts-figures), [fence diagram and field photos](https://img.mlbstatic.com/mlb-images/image/upload/mlb/rjdknnfeyrmp46rvc1kd.pdf) and [ladder history](https://www.mlb.com/redsox/news/fenway-park-green-monster-ladder-history) informed the shape and details of the field. The same fence segments drive geometry and ball impacts. Flight integrates drag, gravity and a simplified backspin force in 120 steps per second. Gameplay slows the pitch, magnifies the ball at distance and awards a homer if the ball clears the wall on the fly. Stands, towers and deck heights are fitted approximations. Sightlines are composed for the game. Scores, players and attendance are fictional. The repeating rows of spectators and chairs are instanced on the first look at the field.

The double-sided Kenmore sign uses the [city's technical description](https://www.boston.gov/sites/default/files/imce-uploads/2018-09/citgo_sign_subcommittee_final_draft.pdf) for the prism, truss, dimensions, 39 strips and 28-second sequence, with an approximate location adjusted for the [move over 660 Beacon](https://www.boston.gov/news/familiar-glow-returns-kenmore-square). The sign runs on the shared simulation clock.

## Pizzerias

In [Regina](../dist/index.html#enter=regina), order a pie, add pepper, take slices or box the rest. Watch the game or play a record. On [oven duty](../dist/index.html#enter=regina/oven) match three tickets with 1–4, then press Space in the green band. Watch for the crust to darken. Opting for the center of the band gives the best score. This interior follows the [North End dining room](https://www.visitingnewengland.com/Pizzeria-Regina-Pizza-North-End-Boston.html), [restaurant](https://www.reginapizza.com/north_end.html) and [menu](https://www.reginapizza.com/assets/files/reg-NE-menu-426.pdf). The oven faces the player for visibility.

At [Santarpio’s](../dist/index.html#enter=santarpios), work the [charcoal grill](../dist/index.html#enter=santarpios/grill). Press 1, 2 or 3 at 100% to turn the corresponding skewer, then repeat for the other side to remove it. The central strip cooks fastest. Answer the [pay phone](../dist/index.html#enter=santarpios/phone) to take three orders. Press 4 to replay a call. [The grill, dining rooms, divider and bar](https://diningwithfrankie.com/2021/07/31/santarpios-pizza-boston-6-12-21/) follow photo references. [The Food Lens](https://www.thefoodlens.com/boston/spots/santarpios-pizza/) and [takeout menu](https://order.toasttab.com/online/santarpiospizza) informed the food.

Both rooms fit the pre-existing storefronts. The kitchen positions, tables and wall arrangements are estimates. The staff, patrons, little framed illustrations, boxes, dialogue, recipes and activities were made for this game. Phone calls and orders stay in the game.

## Dunkin’

Visit the bakery at [715 Boylston](../dist/index.html#enter=dunkin), [256 Boston St](../dist/index.html#enter=dot) or upstairs in the [Prudential Center](../dist/index.html#enter=pru). Use 1–5 or the arrows to change an order. Press Enter to buy breakfast, take a bite, have a sip or bring your drink back to the Highlander. In free drive, stop and press J for a sip. The contents carry over from the table. [Morning rush](../dist/index.html#enter=pru/shift) gives you a hundred seconds to serve five people. Match all five green items before pressing Enter. The pickup counter can also send you on [Dunkin’ Run](../dist/index.html#play=coffee).

The [Dorchester glazing and tower](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.320907%2C-71.061317&heading=83.2&pitch=0&fov=79), [Copley storefront](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.349423%2C-71.07989&heading=339.9&pitch=0&fov=79) and [Chase and loading access](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.348716%2C-71.082449&heading=161&pitch=0&fov=79) follow 2026 Street View. At the Pru, follow the stairs inside. The [mall listing](https://www.prudentialcenter.com/eat/directory/dunkin-donuts/) and [directions](https://www.omvusa.org/st-francis-chapel/about-us/directions/) place the shop inside, so its directions marker goes to the center entrance. The game compresses the walk through the mall. The three indoor layouts, displays and the selection of food are interpretations based on the [Quincy concept store](https://news.dunkindonuts.com/blog/get-an-inside-look-at-our-next-generation-concept-store-in-quincy-ma). [161 Charles](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.360842%2C-71.070417&heading=143.3&pitch=0&fov=79) is a [Top Shelf](https://www.topshelfboston.com/) storefront with grocery and wine displays. An earlier version of the game placed a coffee counter there.

## The Hong Kong

Start [downstairs](../dist/index.html#enter=kong) and pick one of three sharing plates. Tear open a fortune cookie or walk upstairs for a bowl of the house fruit punch. On [bar duty](../dist/index.html#enter=kong/bar), pick a juice with 1–3 and stop each pour with Space before it overflows. The target narrows for each table. [Karaoke](../dist/index.html#enter=kong/karaoke) has three original songs, with the same tap or pitch controls as Beacon Hill Pub.

The [entrance on Mass Ave](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.372443%2C-71.115884&heading=227.4&pitch=0&fov=79) follows July 2026 Street View. The [menu](https://www.hongkongharvard.com/new-page-1) and [upstairs hours](https://www.hongkongharvard.com/) informed the two rooms. The wall art, stage, kitchen and seating arrangements are interpretations based on public photos and [descriptions of the dining room](https://www.thecrimson.com/topic/10-15-26/). The game serves a nonalcoholic punch.

## The Burren

Visit [247 Elm Street](../dist/index.html#enter=burren) to sit in on a front-room session. Watch from any of four seats, press F for sound, or [take the drum](../dist/index.html#enter=burren/drum). Wait four counts. Tap Space when each disk crosses the line. Score at least 22 out of 32 with a point off for each extra tap. The game also runs muted. Choose slow practice for more time. Head over to the bar for supper or a [five-question quiz](../dist/index.html#enter=burren/trivia). Walk through the rear passage to see the [Backroom set](../dist/index.html#enter=burren/back).

The two rooms follow the [music program](https://www.burren.com/music.html) and pictures of [the main bar](https://www.timeout.com/boston/bars/the-burren) and [the Backroom](https://www.mmone.org/the-burren/). The [August 2026 street view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.395343%2C-71.121867&heading=39.7&pitch=0&fov=79) guided the recessed doors, red windows and patio. The room sizes and furniture placements are estimates. The [kitchen](https://www.burren.com/more.html), [Somerville Arts Council](https://somervilleartscouncil.org/artsunion/fluff-festival/) and [Somerville Theatre](https://www.somervilletheatre.com/about/) informed the dishes and questions. All performances, characters and wall prints are original. The instruments synthesize the score at runtime and the musicians' hand targets move with the instruments.

## The Harp

Enter [85 Causeway](../dist/index.html#enter=harp) to see four games, meet Danny at the marble bar and play a [shootout](../dist/index.html#enter=harp/shoot) against Montréal. Aim with the mouse, WASD or arrows. Hold Space or the left mouse button to charge and let go in the green zone. Watch for the glove and don't hold so long that your stick shakes. You get three rounds plus sudden death if tied. Or try a [sports quiz](../dist/index.html#enter=harp/quiz). Downstairs you can [switch records](../dist/index.html#enter=harp/dj), trigger effects and watch the dance floor from three angles.

The [2025 room tour](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIABIhAA3ilW4hC_amfi1lYABh57&heading=144.1&pitch=0&fov=79), [Causeway entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.36473%2C-71.062428&heading=169&pitch=0&fov=79) and [Portland corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.364587%2C-71.062093&heading=237.5&pitch=0&fov=79) informed the island bar, finishes, signage and screen placements. The [two levels](https://www.theharp.com/private-events/) are estimated, particularly downstairs. All broadcasts, games and characters are original. The [Garden](https://www.tdgarden.com/home/30th-anniversary), [Beanpot](https://www.tdgarden.com/events/beanpot), [NBA](https://www.nba.com/news/history-nba-legend-bill-russell), [NHL](https://www.nhl.com/news/nhl-centennial-bobby-orr-s-flying-high-goal-guides-bruins-in-stanley-c-289357902) and [Red Sox](https://www.mlb.com/redsox/fans/mascots/about-wally) informed the quiz.

## North Station and TD Garden

Cross Causeway to enter [Legends Way](../dist/index.html#enter=north), watch the bronze overtime goal from three angles and [ride the two escalators](../dist/index.html#enter=north/steps) under the sports ticker. At the [departure board](../dist/index.html#enter=north/trains), try Watch next train to see a simulated departure. The eight services use an accelerated game clock, with illustrative times, tracks and train numbers. No live service information is displayed.

The [site plan](https://www.tdgarden.com/assets/doc/SitePlan-ENTRANCES-Jan2019-A-b35ddb443e.pdf), [atrium photo](https://commons.wikimedia.org/wiki/File:Hub_on_Causeway_Atrium,_August_2021.jpg), [train hall photos](https://commons.wikimedia.org/wiki/Category%3AInterior_of_North_Station), [Causeway views](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3653117%2C-71.0613972&heading=351.45&pitch=0&fov=79), [covered passage](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.365518%2C-71.061226&heading=324&pitch=0&fov=79), [east end](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3656283%2C-71.0608018&heading=307.52&pitch=0&fov=79) and [west end](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.36501%2C-71.062072&heading=353.1&pitch=0&fov=79) informed the geometry. Retail references include the [Hub directory](https://thehuboncauseway.com/shop/), [residences](https://www.hub50house.com/contact/), [cinema](https://www.amctheatres.com/movie-theatres/boston/amc-causeway-13), [food hall](https://www.hubhallboston.com/address-hours), [Banners](https://www.bannerskitchenandtap.com/address-hours/), [Star Market](https://local.starmarket.com/ma/boston/90-causeway-st.html), [Big Night Live](https://www.bignightlive.com/contact) and [Blank Street](https://www.blankstreet.com/en-GB/locations/boston/136-the-hub-on-causeway). The hall is compressed. You can reach the arena lobby and train hall, with the seating bowl and tracks beyond the barriers left outside the walking area.
The facing block follows August 2026 views of the [Portland corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3646758%2C-71.0621603&heading=112&pitch=0&fov=79), [arched brick storefronts](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3649601%2C-71.062058&heading=144.1&pitch=0&fov=79), [Friend Street bank](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3650497%2C-71.0618431&heading=143.8&pitch=0&fov=79), [O’Neill steps](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3647437%2C-71.0624659&heading=326&pitch=0&fov=79) and [high portico](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3645696%2C-71.0627526&heading=324.5&pitch=0&fov=79). Window displays are imagined. The central cycleway runs between the two traffic flows.

### The Sinclair and 50 Church Street

Use `#enter=sinclair`, climb thirteen steps and turn left by the merch table.
The main floor and mezzanine have separate walking plans. The side door on
the first landing leads to 52 Church. The roof deck connects to the upper
level around the side of the stage. `#enter=sinclair/mix` walks to the
front-of-house position. Match all four levels before starting the timed
cues. Use the arrows and Space, or drag and submit. The free mix keeps all
four instruments available even when the game or browser starts muted.

Geometry follows the [event spaces](https://www.sinclaircambridge.com/private-events), [venue sheet](https://aegwebprod.blob.core.windows.net/content/sinclair-cambridge/The%20Sinclair%20One%20Sheet%202024.pdf), [restaurant](https://www.sinclaircambridge.com/restaurant/hours-1),
[50 Church](https://trinityproperty.com/50-church-street/), [Workbar](https://www.workbar.com/locations/harvard-square) and [Church Street view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.374217%2C-71.120838&heading=150.2&pitch=0&fov=79).
Visual checks included Visiting Media's July 2023 Google Maps panoramas at
the stairs, in the hall, and on the patio. The stepped approach, U-shaped
gallery, relative positions of the bars, steelwork, tile and terrace furniture
inform the model. Backstage and service areas are omitted. Level heights and
interior distances are estimates. River Static, the set, merchandise, staff,
original music and live sound challenge are fictional. No tour imagery is
included in the game.

### MIT Infinite Corridor

Enter [77 Massachusetts Avenue](../dist/index.html#enter=infinite) between the
columns. Look up inside Lobby 7 and stop by the club fair. Follow the
numbered signs through Buildings 7, 3, 10, 4 and 8 on one continuous walk.
The stair to the left of the first-floor corridor leads to Level 3. When
selecting a distant destination, J skips the rest of the indoor walk.

Explore [the Solar System](../dist/index.html#enter=infinite/planets) or try
Find five. The eleven models are enlarged. Orbital distances use the [EAPS
exhibit](https://eaps.mit.edu/community/outreach/infinite-solar-system/) scale of 1 to 30 billion. The worlds, displays,
student posters and questions are original interpretations.

At [MIThenge](../dist/index.html#enter=infinite/henge), try the arrow keys
in free view or watch the whole sunset. Start Photo challenge, center the
tripod with A and D and hit Space as the lower dot reaches the middle.
The Z key changes lenses. A score of 70 earns a stamp. Save photo downloads
the scene as a PNG. The scene uses the [surveyed corridor bearing](https://web.mit.edu/planning/www/mithenge.html)
and a compressed sunset inspired by the late January and mid-November
alignments. It can be played at any time in any weather.

The façade and column approach follow the [Mass Ave view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3590617%2C-71.093554&heading=65.8&pitch=0&fov=79).
[The skylight](https://news.mit.edu/2002/lobby7-0109), [poster displays](https://studentlife.mit.edu/policies-and-resources/infinite-corridor-poster-display-program/),
[Memorial Lobby](https://calendar.mit.edu/memorial_lobby) and [campus spaces](https://studentlife.mit.edu/campus-communities/events/host-an-event/event-spaces/)
informed the galleries, coffered ceilings, doors and lighting. The stair,
elevations and room layout are estimates. The memorial uses relief at a
distance without invented names. Adjacent offices, the other floors and
most branches off the corridor are omitted.

## Quincy Market

In `#enter=quincy` the porticos facing Faneuil Hall and the Greenway and both side doors at the rotunda work. Walk with
WASD, hold Shift to run and turn toward a counter with the mouse. E orders.
The first station is a six-page directory. Left and right arrows turn the
page. Choose a stall and press J during a long walk to arrive early. Try
`#enter=quincy/food-fish` or `#enter=quincy/food-bakery` for lunch. Take the
tray to the balcony, look up or turn the tray with left and right arrows.

- `#enter=quincy/rotunda` offers five views of the dome, galleries and aisles.
- In `#enter=quincy/chowda`, hold Space and release inside the green band.
  Or click once to start, once to stop. The band moves between portions.
- In `#enter=quincy/lunch`, serve three lunches before the bus leaves.
  W runs forward and S backs up. Hold Shift to sprint. A and D pick up
  on the left or right. After each pickup you turn toward the dome.
  Run back to the guide and press E. Run buttons stop automatically by
  the counter. The clock adjusts for the selected stalls.

Geometry is based on [the city’s landmark study](https://www.boston.gov/sites/default/files/embed/q/quincy-market-study-report.pdf),
especially the roof sections, [portico](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3600702%2C-71.0560016&heading=82.9&pitch=0&fov=79),
[west counters](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3601694%2C-71.0552455&heading=85&pitch=0&fov=79),
[rotunda](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.360217%2C-71.0547886&heading=156&pitch=0&fov=79),
and [east counters](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3602486%2C-71.0543749&heading=85&pitch=0&fov=79).
A [leasing plan](https://graffito.com/wp-content/uploads/2026/04/FHM-Marketing-042726-1.pdf)
informed the stall order on the two sides of the aisle. The [food directory](https://faneuilhallmarketplace.com/dining/quincy-market-colonnade), [tenant list](https://faneuilhallmarketplace.com/about/tenants)
and [changes to the lineup](https://faneuilhallmarketplace.com/news/faneuil-hall-marketplace-announces-new-openings-and-property-enhancements)
informed the names. The layout combines different years. Individual bays,
openings, menus and sign lettering are approximate. The historical vendor
signs in the rotunda depict a different era from the operating stalls.
Only the main aisle, central stairs and balcony are playable indoors.

### Through the market blocks on foot

You can walk into the two shopping lanes from either end or use one of
six lit passages from Clinton Street or Chatham Street. Each has a pair
of bollards, one at each end. Keep left or right of the middle. Restaurants
at the west ends have display interiors. Use the porticos or the glass
vestibules to enter the playable food hall. Walk toward the band facing
the west steps and press E to request a tune. The four musicians play
three original arrangements. The audience and shoppers follow fifteen
routes through the plaza. The arrangement of the eighteen carts is
approximate. We used the [north walkway](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3604716%2C-71.0541931&heading=139&pitch=0&fov=79), [canopy structure](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3599979%2C-71.0549188&heading=300&pitch=0&fov=79) and [announcement of the beer garden](https://faneuilhallmarketplace.com/news/faneuil-hall-marketplace-announces-new-openings-and-property-enhancements) as references.

Faneuil Hall's four sides and open bell tower follow the
[Boston Landmarks Commission description](https://www.boston.gov/sites/default/files/embed/f/faneuil-hall-study-report.pdf),
the [east steps](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3600702%2C-71.0560016&heading=259&pitch=0&fov=79),
[west pediment](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3599225%2C-71.0568194&heading=76&pitch=0&fov=79),
[north bays](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3602242%2C-71.0564676&heading=145&pitch=0&fov=79)
and [a wider view of the belfry](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.360061%2C-71.0558403&heading=262&pitch=0&fov=79).
Reference points for North and South Market include the
[Greenway end](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3603315%2C-71.05372&heading=346&pitch=0&fov=79),
[glass canopies](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3603414%2C-71.0556258&heading=54&pitch=0&fov=79),
[west restaurants](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3601673%2C-71.0560164&heading=58&pitch=0&fov=79),
[Clinton fire escapes](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.360692%2C-71.0549974&heading=175&pitch=0&fov=79),
[east service doors](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3607652%2C-71.054138&heading=215&pitch=0&fov=79),
and [Chatham Street](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3596289%2C-71.0549927&heading=5&pitch=0&fov=79).

The [leasing plan](https://graffito.com/wp-content/uploads/2026/04/FHM-Marketing-042726-1.pdf) informed the
shop order and passage locations. We updated this where possible with
the [market directory](https://faneuilhallmarketplace.com/shopping) and
[September closures](https://www.nbcboston.com/boston-business-journal/downtown-boston-remaining-starbucks/4024092/). The directory places Newbury
Comics in North Market, while the [chain lists South Market](https://www.newburycomics.com/pages/locations).
This version uses South, consistent with the [newer surveyed position](https://www.openstreetmap.org/node/13391837496). Several newer leases, displays, canopies,
rear service doors, signs and roof heights are estimates.

The western approach follows the [pavilion design](https://nerej.com/elkus-manfredi-architects-designs-5-670-s-f-sephora-at-ashkenazy-acquisition-corporation-s-faneuil-hall) and
[June 2024 view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3601673%2C-71.0560164&heading=320&pitch=5&fov=79). Its glass projects two
simplified reflections in the court. The facing block uses the [One Faneuil
Hall Square brochure](https://www.districtadvisors.com/static/sitefiles/portfolio/OneFaneuilHallSquare_Brochure_07.2023.pdf) and [store listing](https://www.abercrombie.com/shop/us/clothing-stores/store/details/page/21685).
Compare the taproom to the [site plan](https://www.boston.gov/sites/default/files/imce-uploads/2019-02/60_state_street_noi_combined.pdf#page=106)
and [completed building](https://www.prnewswire.com/news-releases/samuel-adams-opens-newest-taproom-in-the-shadows-of-namesake-statue-at-bostons-faneuil-hall-300996458.html). These three shops have window
displays only. The furnishings and some sign positions are interpretations.

The fixed bronze on the Congress Street side follows the [base dimensions](https://www.celebrateboston.com/statue/samuel-adams-statue.htm),
[photographed silhouette](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3599417%2C-71.0568&heading=325&pitch=23&fov=79) and
[description of the original carving](https://www.aoc.gov/explore-capitol-campus/art/samuel-adams-statue). Figure scale,
lettering and cast detail are approximate. The roadway, seating and trees
around it use the earlier plaza layout.

## MIT Club Tennis

[Enter from Amherst Alley](../dist/index.html#enter=tennis). Walk between two banks of six courts. **1** plays a [singles tiebreak](../dist/index.html#enter=tennis/tiebreak) to seven, win by two. **2** starts [practice](../dist/index.html#enter=tennis/rally). Return ten consecutive shots. In free drive, press **B** then **5** on any challenge tab, select MIT Club Tennis in Places, or go straight to [Play MIT Tennis](../dist/index.html#play=tennis).

**Space** starts a point. Press it again on each incoming ball. Tap for a soft shot, or hold to build pace. Release to lock the shot or keep holding through contact. **A** and **D** aim left and right. **W** sends the ball deep, **S** plays it short. Combine them to hit a corner. The lime circle shows your target and white shows the incoming bounce.

Move with the arrow keys, including up toward the net to volley. Auto chase helps with footwork until you move. **H** switches it off for manual control. The blue marker helps you line up a return. **R** restarts. **Esc** returns to the courts.

**3** [watches the court](../dist/index.html#enter=tennis/watch). **4** [follows a player](../dist/index.html#enter=tennis/club). In either view use ← and → for courts, **C** for camera, **J** for slow motion and **X** to take a photo. You can take over the selected court by backing out and choosing practice or a match. Camera numbers run from west to east for this game. All twenty-four players have an original two-sided “MIT Club Tennis” shirt. The characters, uniforms, signage and schedule are fictional.

Sources include [MIT’s duPont courts and Carr bubble](https://mitathletics.com/sports/2021/4/20/information-facilities-tennisvenues.aspx), [Jack Barry Field](https://mitathletics.com/facilities/jack-barry-field/5), [court colors and net hardware](https://www.ussportscamps.com/media/images/tennis/nike/facilities/mit-tennis-courts.jpg), [entrance and light masts](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3566733%2C-71.0967706&heading=335&pitch=4&fov=88), [campus aerial](https://www.google.com/maps/@42.356863,-71.096851,175m/data=!3m1!1e3), [OSM court and fence outlines](https://www.openstreetmap.org/way/28531665) and [ITF court dimensions](https://www.itftennis.com/media/7221/2024-rules-of-tennis-english.pdf#page=5). All graphics are drawn in the game.

### West Campus

The buildings and playing fields behind the courts are scenery. W18 has the three separate brick halls, two arched canopies, spiral stair and a simplified folded sculpture on the north lawn. See the [architects’ gallery](https://www.perrydean.com/edward-and-joyce-linde-music-building), [MIT building description](https://capitalprojects.mit.edu/projects/music-building) and [Sanford Biggers’s Madrigal at MIT](https://listart.mit.edu/art-artists/madrigal-2024). Approach [from the north](../dist/index.html#-1715.177,-459.323,-1.2,3.138,.255,68) or [across Jack Barry Field](../dist/index.html#-1833.421,-368.513,-1.2,-1.195,.081,29).

Beside [the finish line](../dist/index.html#-1922.025,-460.759,-1.2,1.975,-.137,69), fourteen runners train on the eight-lane Morrison track. The [Vassar gate](../dist/index.html#-1845.864,-544.667,-1.2,3.525,-.093,76) sits between the red-banded pavilion and Johnson Athletics Center. The geometry uses [campus aerial views](https://www.google.com/maps/@42.357948,-71.097796,216m/data=!3m1!1e3), the [main gate](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3589082%2C-71.0974249&heading=155.7&pitch=0&fov=79), [service court](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3590227%2C-71.0971826&heading=164.7&pitch=0&fov=79) and [press box](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3585488%2C-71.0981553&heading=160.9&pitch=0&fov=79) from Vassar, the [athletics facility descriptions](https://mitathletics.com/sports/2021/4/21/information-facilities-New-Faciltites-Page-17-Steinbrenner.aspx), [track dimensions](https://scripts.mit.edu/~mtfxc/facilities.php) and the [announced diamond renovations](https://mitathletics.com/news/2026/1/12/baseball-mit-athletics-announces-turf-renovation-of-fran-o-brien-and-briggs-fields.aspx). The logo, team lettering, score, sports equipment, some plantings and field paint are original interpretations. Map data © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright).

## Jersey Street on game day

Open [Game day](../dist/index.html?season=summer&time=17.6#event=baseball) or press O, then 1. Park before the crossing, use E, follow a line through Gate D and walk toward Brookline Avenue. Near the band press E to enable sound or request another original tune. The alley under the shop is Arthur’s Way. The Sausage Guy has a sidewalk cart on Lansdowne. The street vendor is a short interaction. The team store and the Bullpen are exterior displays.

* The [ballpark guide](https://www.mlb.com/redsox/ballpark/information/guide) and [game-day guide](https://www.mlb.com/redsox/ballpark/game-day-at-fenway) informed the street closure, temporary gates and musicians. Park Street Brass, its members and its three tunes are original. Gate equipment, prices and personnel are illustrative.
* The [corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3466138%2C-71.0988416&heading=249&pitch=0&fov=79), [concessions](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3464435%2C-71.0987616&heading=248&pitch=0&fov=79), [alley and skybridge](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3462636%2C-71.098671&heading=248&pitch=0&fov=79), [Bullpen facade](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3461016%2C-71.0985891&heading=238&pitch=0&fov=79), [team store](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.345844%2C-71.0984617&heading=265&pitch=0&fov=79) and [annex](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3456675%2C-71.098376&heading=249&pitch=0&fov=79) draw on June 2026 Street View. The [team store](https://www.19jerseystreet.com/pages/frequently-asked-questions), [Bullpen](https://www.thebullpenboston.com/) and [sausage cart](https://thesausageguy.com/) also informed the details. All scenery, lettering and uniforms are original approximations. No photography is embedded.
* About 400 fans and staff are distributed across the entrances, bleachers approach, concessions and side streets. Four shirt colorways and twelve numbers share a small texture, applied directly to the animated shirts.

## Prospect Street at Massachusetts Avenue

[Stop for a coffee at Central](../dist/index.html#enter=central). Walk in at 655 Mass Ave. Order from the bakery case, work the morning shift or try Dunkin’ Run. The corner windows let you see into the same playable room from both streets. The Red Line mural and the café layout are original. The other four shops on the block are window displays.

The roof, service wing and lot are based on the [Cambridge city model](https://www.cambridgema.gov/gis/3d/3ddata). The masonry bank, stepped clapboard house, sash, entry recesses, salon, florist and polished diner frontage use [Massachusetts Avenue](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3655128%2C-71.1039832&heading=75&pitch=13&fov=79), [Prospect Street](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3658182%2C-71.1037975&heading=118&pitch=6&fov=79) and [a view across from the Tasty Burger block](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3658881%2C-71.1037182&heading=129&pitch=4&fov=79) as visual references. Shop details draw on [Eastern Bank](https://www.easternbank.com/locations/eastern-bank-cambridge-central-square), [Central Square Florist](https://www.centralsquareflorist.com/about/our-history/), [Nick’s Barber Shop](https://www.nicksbarbershopma.com/) and [Donut Villa](https://donutvilladiner.com/). Interior details and lettering are interpretations. No imagery is embedded.

### The tower and Temple Street

The [tower](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3655128%2C-71.1039832&heading=354&pitch=32&fov=79) at 675 Massachusetts Avenue has 11 floors of recessed office windows over the continuous second story and recessed stores. [Jersey Mike’s](https://www.jerseymikes.com/16056/cambridge-ma), the office lobby and [Leader Bank](https://www.leaderbank.com/Central-Square-Cambridge-Branch) occupy [their respective bays](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3657138%2C-71.1041687&heading=24&pitch=-5&fov=79), with the bank wrapping along [Prospect Street](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3658881%2C-71.1037182&heading=272&pitch=24&fov=79). Tasty Burger is in the same survey footprint. Only Tasty Burger is walkable here.

On either side of Temple Street, the elevations use [the historical commission’s photographs and description](https://www.cambridgema.gov/-/media/files/historicalcommission/pdf/chcmeetingfiles/l137_eval.pdf#page=3) and [the Gas Light Building’s existing conditions photographs](https://www.cambridgema.gov/-/media/files/cdd/zoningdevel/centraladvcomm/materials/csac_190912_727massave_projectproposalforcsac.pdf#page=20). The latter application also shows a hotel proposal. The scene keeps the older roofline visible in Street View. [Bank of America](https://locators.bankofamerica.com/ma/cambridge/financial-centers-cambridge-14416.html) occupies the right-hand bays. See the [entrance and sidewalk clock](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3658276%2C-71.1043602&heading=337&pitch=12&fov=79), the [current bank facade](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3659439%2C-71.104561&heading=66&pitch=11&fov=79), [grilles and lamps](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.366116%2C-71.104868&heading=45&pitch=4&fov=79) and the [former Convenience Plus display](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3661985%2C-71.10506&heading=35&pitch=6&fov=79). The clock follows the simulation on both sides. Relief sculpture and commercial interiors are approximations.

## Killian Court and the Great Dome

Pick MIT Great Dome on the map for the framed approach from Memorial Drive. [Start on the steps](../dist/index.html#enter=infinite/killian) and press **E** to enter Lobby 10. **8** walks back out facing the river on the ground level, then head down the ten steps. The Building 7 street entrance, stairs to the upper gallery and MIThenge camera still work.

On desktop, six old shells give way to a continuous Main Group around the lawn. The portico, corner pavilions, recesses, skylight, drum and stone lettering are modeled by hand. The 1,119 window openings use a common glass material with room and sash layouts, interior lights and reflections. At night a twelve-lobe wash picks out the dating tablet, dome and inscription over the Ionic columns. Walkers sample the same stepped datum as the player. Campus visitors take photos, sit on benches and cross the lawn. On clear days in the warmer seasons three students pass a flying disc. The classroom scenes, exact architectural dimensions, tree positions, nighttime distribution of light and activity on the grass are approximations. Only the two public corridor levels have explorable interiors.

- The [MIT building map](https://whereis.mit.edu/), [MIT capital projects](https://capitalprojects.mit.edu/node/25) and [Main Group restoration](https://www.sgh.com/project/massachusetts-institute-of-technology-main-group-buildings/) informed the building massing and materials. The [Institute Archives](https://web.archive.org/web/20100519104929/http://libraries.mit.edu/archives/exhibits/names/index.html) and [pavilion layout](https://devjoe.appspot.com/hunt25/Killian%20Court%20Names.html) identify the 10 large and 105 small names. [MIT News](https://news.mit.edu/2007/domelit-0612) documents the architectural lighting.
- Street View studies include [the date panel](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3579903%2C-71.0909389&heading=335.46&pitch=10.5&fov=18), [west pavilion](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3576794%2C-71.0918045&heading=330.46&pitch=15&fov=90), [east pavilion](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3581764%2C-71.0903767&heading=13.46&pitch=19&fov=82), [Mika’s Lavoisier view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3588365%2C-71.0909789&heading=48.46&pitch=14&fov=82), [DJ Vegh’s aerial](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3584378%2C-71.0920655&heading=353.78&pitch=-89.4&fov=63.6), [the leafless approach](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3589512%2C-71.0915821&heading=335.46&pitch=8&fov=86), [the portico](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.35922%2C-71.091693&heading=335.46&pitch=29&fov=86) and [the Pierce corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3578295%2C-71.0928876&heading=68.46&pitch=15&fov=82). These are reference links. All art in the game is independently drawn.
- Run `node tools/places/killian.test.js` for the terrain, streaming, both sightlines, lettering, lighting, crowd and handoff checks. The adjacent corridor and entrance tests exercise the interior and approach routes.

## 5 Spices House

[Walk in at 546 Mass Ave](../dist/index.html#enter=spice) or [order at the counter](../dist/index.html#enter=spice/drypot). **F** toggles sound. **2** from the dining room goes to the counter, where **3** tours the ten ingredient pans. **3** from the dining room takes the window seat. **4** goes to the large round table. Use the arrow keys to spin it.

- **1** orders mala dry pot. Pick a recipe, or press **4** and mark a custom sheet. Fran uses separate tongs to scoop from 33 pans into one bowl. Click once for a portion, twice for a double and a third time to remove both. The arrows and Space work too. Pick at least three scoops of vegetables and three of protein. **E** advances, then weighs the bowl after the last scoop. The three house recipes start at 1 lb. Custom scoops have different simulated weights. The scale subtracts the empty bowl and the price follows the menu in half-pound steps, prorated above the first pound. Choose the heat and optional sides. **5** sends the order to the kitchen. You eat at table four.
- Take a bite or drink water. The camera can lean into the bowl to see your ingredients. **C** requests the check whenever you're ready. Pick a tip, adjust it with + and −, then press **6** to pay. The server returns the bill. You can stick to your original tip. All totals are fictional. Esc gets up from the table. The order stays until you leave the restaurant.
- The [street facade](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3645016%2C-71.1022105&heading=216.02&pitch=3.32&fov=67), [restaurant listing](https://5spiceshouse.com/), [Central Square feature](https://www.centralsq.org/blog/5-spices-house), [customer photos](https://www.restaurantji.com/ma/cambridge/five-spices-house-/photos/) and [Cambridge menu](https://order.online/en-US/store/five-spices-house-cambridge-844370) guided the lettering, plan, river panorama, specials board, serving counter and ingredient selection. Room dimensions and some fixtures are estimates. Fran and Mick are fictional comedy characters with original, locally synthesized voices speaking Mandarin-influenced English. Their lines and behavior are invented for the game.
- `node tools/places/spice.test.js` exercises the choices, scoop order, net weight, totals, ingredient meshes, interrupted service, returned checks, repeat visit and alternative viewpoints.
