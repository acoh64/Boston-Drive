# From a station or bus stop to a door

Press **L** in free drive. A picture takes you straight inside. **Drive** gives the Highlander a route. **Transit** opens the rail planner at a nearby station. A **Bus** button starts a short ride at an earlier stop on the selected line. The list covers 29 Places and also offers separate train destinations for Fenway Gate A and Ross Way.

| Example | URL fragment |
| --- | --- |
| Take the Red Line from Central to Brothers Marketplace | `#transit=brothers/cntsq` |
| Walk from Kendall/MIT to the market | `#walkto=brothers` |
| Take the Red Line from Kendall/MIT to ManRay | `#transit=manray/knncl` |
| Take the Red Line to the Brattle Book Shop via Downtown Crossing | `#transit=brattle/harsq` |
| Head from Davis Square to BerryLine | `#transit=berry/davis` |
| Travel from Central Square to SOJUba | `#transit=sojuba/cntsq` |
| Walk from Central to The Phoenix Landing | `#walkto=phoenix` |
| Ride the 1 to ManRay or the 47 to The Phoenix Landing | `#busto=manray/1` or `#busto=phoenix/47` |
| Take the 8 or the 17 to the Dorchester Dunkin’ | `#busto=dot/8` or `#busto=dot/17` |
| Start on the sidewalk at Boston Street | `#buswalk=dot/17` |

## During the trip

- **Train** · Choose the route and ride. Follow each transfer prompt. At the destination choose **Walk** to surface at the appropriate entrance.
- **Bus** · The bus picks you up, requests your stop and lets you out automatically. **C** changes seats or follows the bus. **J** boards now or advances one stop. **E** cancels the wait, changes the request or gets you off when the doors are open. You can still start an ordinary bus ride from a stop without a destination.
- **Walk** · Hold **Space** to follow the teal arrows. Add **Shift** to run. Gold marks a crossing. At the curb, release **Space**, look for traffic and press it again when clear. Use **WASD** to walk freely and drag to look. At the entrance press **E**. The small close button ends guidance. **R** returns you to the car.

The [walk survey](../footways/README.md) lists the exits, bus stops, clearance checks and remaining approximations. These are game routes. The Dorchester location uses a bus because the nearest rail approaches would require walking across an unresolved highway level.

## Tests

Run `node rapid/outing/outing.test.js` for planner handoffs and curb pauses at different frame rates. Run `node rapid/outing/bus.test.js` for full rides in traffic, rapid stop advances, shared flags, early exits, route links and walking prompts. The simulation steps traffic lights alongside vehicles so buses obey the signal cycles in the game.
