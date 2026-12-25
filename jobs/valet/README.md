# North End Valet

Three dinner rush returns. Four minutes on the clock. Aim for $60 in tips.

Drive the Highlander with the usual **WASD** or **arrow keys**. Take the turns on the ticket, slow to **10 mph** by the stands and read the numbers in curb order. Pull into the right-hand box matching your claim, face forward and hold **Space** to stop. Press **E** or tap the handoff prompt to exchange the keys for the guest’s stub. The clock pauses for the exchange. The next car is waiting on another block.

* **Hanover at Fleet** has two guests. Look for the first digit.
* **Lower Hanover** has three guests on the other side of Hanover. Watch the middle digit.
* **Battery Wharf** has four guests and the tightest spacing. Check the last digit.

Each successful return pays $5. Earn another $5 for the right ticket on the first try, $5 for a collision-free drive and smooth approach at 10 mph or less, and $5 for stopping squarely in the center. Hitting something costs three seconds. A wrong guest costs six seconds. Move along the row and try again.

**X** retries the current run for seven seconds after its first three seconds. When a stalled vehicle blocks you for six seconds, the **Gridlock?** prompt lets you use **X** to reload traffic at the same position without losing a tip or taking a penalty. **R** restarts the whole challenge and **B** opens the challenge menu.

## Setting

[Cantina Italiana](https://www.cantinaitaliana.com/location/cantina-italiana/) and [Carmelina’s](https://www.carmelinasboston.com/) describe valet arrangements on Hanover Street. [Bricco Suites](https://briccosuites.com/restaurants/) places other dinner stops along lower Hanover. [Battery Wharf Hotel](https://www.batterywharfhotelboston.com/faqs) offers valet service on the waterfront. These references informed the route and dinner setting. The guests, claim numbers and marked loading bays are fictional. The route uses Boston Drive’s street graph based on [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), licensed under ODbL 1.0. Use the city’s posted signs when driving in person.

The travel print, hand-painted ticket design, curb stencils, brass kiosks, striped parasols, guest outfits and animated exchange are drawn or modeled in the game. No external images or map requests are needed during play.

## Testing

Run `node jobs/valet/valet.test.js` from the game directory with the city assets in `dist/`. It checks all nine bays and sidewalk clearances against map geometry, 512 ticket sets, and four keyboard drives at 20, 30, 60 and 120 Hz. The test uses the game’s controller, suspension, directed routes and handoff animation. It also checks wrong claims, bad approaches, stopped traffic, retries, timeouts and scene removal. Other traffic is simulated separately in the blocked-lane test so the perfect-tip runs remain reproducible.
