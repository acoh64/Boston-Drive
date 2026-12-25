# Ride the T trip planner

**Shift + R → Plan trip** opens the planner in the station menu. It starts at the chosen station or the last stop on the current Green train. Select **From** or **To**, type part of a station name and use the arrow keys and Enter. The switch between the fields reverses the trip. Try “Logan”, “Central Sq”, “MFA”, “Kendall” or “Green E”.

**Map** plots the trip on the game's own track geometry. **Steps** shows the train to board, its direction, intermediate stops and every change. For heavy rail, the last playable stop and the full train sign can differ. For instance, an Orange train marked Forest Hills goes as far as Ruggles in this game.

**Ride train** boards immediately. **Start on platform** puts you on the correct side first. Follow the stop count in the ride bar. At your interchange, choose **Change to…** to board the connecting train. Using the regular transfer control at that platform also chooses the planned direction. Leaving transit, continuing past a stop, switching off the route or using the small close button ends guidance.

The **Places** list adds a walk from the last station to a specific door. On the final platform, choose **Walk** and follow the directions. See [rides to venues](../outing/README.md) for the keyboard controls, guided buses and example trips.

## How routes work

- `routeBook(net, rail)` reads the live Red, Orange and Blue train tables and the four through Green services. A service links every boarding station to all stops ahead on that train. For the Green Line, only the station-local direction flips north of the viaduct. Scheduled visits stay in vehicle order across portals, including the turnbacks at Union Square and Medford/Tufts.
- The default trip minimizes changes first and elapsed time second. The alternate appears when another route saves more than a minute. Times come from the game's platform arrival clocks, include station dwell and allow a minute per change. Skipping ahead or lingering on a platform changes the actual experience. This is a game estimate.
- `tripPlanner(net,rail,{launch,visitRail,getView})` adds the button and panel to the existing dialog. Call `reset(id)` when choosing a station, `step(view)` after the railway steps, and delegate the ordinary transfer control to `change(id,from)` if `target(id,from)` returns a leg. The client uses `planner.css` in its stylesheet.
- After building the city, run `node rapid/planner/planner.test.js`. It checks the 4,032 distinct station pairs, 166 boarding directions and parking spots, end-to-end vehicle arrivals, six heavy-rail interchanges, Green branch changes, marker placement, and the search and boarding controls.
