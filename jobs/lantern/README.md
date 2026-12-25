# Midnight Ride

A modern Highlander, three waterfront lookouts and a midnight deadline. These landmarks also appear in free drive on desktop. The illustrated signs, hull, masonry, lights, rigging and poster are original game art. No imagery loads over the network.

## How to play

Choose **Midnight Ride** under the desktop challenges or append `#play=lantern` to the game URL. You have five minutes for the 2.54 km route from Hull Street to Constitution Road and Monument Square.

1. Stop in the blue bay. Press **E** or click **Raise the spyglass**.
2. Use **WASD** or the **arrow keys** to center the lights. You can also drag the view or click a lamp. The ring turns green when the image is steady.
3. Press **1** for one lantern by land or **2** for two by sea. The on-screen choices also work. Press **E** to lower the glass without answering.

A wrong call costs ten seconds. A bump costs four. Quick reads and spare time earn extra points. The Highlander stays intact.

## History and geography

On April 18, 1775 two lanterns at Old North warned observers in Charlestown that troops would cross the Charles by boat. Paul Revere arranged the signal as a backup before his own crossing. The game uses the historical signal at Old North. The other two beacons, their code, and the route across today's bridge are fictional. The frigate launched in 1797 and the Bunker Hill Monument dates from the nineteenth century.

- [National Park Service on the signal at Old North](https://www.nps.gov/places/old-north-church.htm) and [the events of April 18 and 19](https://www.nps.gov/mima/learn/historyculture/april-19-1775.htm).
- [Boston Landmarks Commission study, exterior and elevations](https://www.boston.gov/sites/default/files/file/2025/05/265.19%20Old%20North%20Church%20study%20report%20corrected.pdf#page=42) and [Old North’s bell chamber](https://oldnorth.com/steeple-bell-chamber/). The modeled steeple measures 58.22 metres. I abbreviated the tablet lettering for legibility from Hull Street.
- [USS Constitution Museum dimensions](https://ussconstitutionmuseum.org/uss-constitution-facts/), [spars and rigging plan](https://ussconstitutionmuseum.org/wp-content/uploads/dlm_uploads/2020/01/21227-SparRigging.pdf#page=1), [restoration finishes](https://ussconstitutionmuseum.org/2017/07/07/finishing-touches/) and [stern decoration history](https://ussconstitutionmuseum.org/wp-content/uploads/dlm_uploads/2020/01/closeup_martin.pdf#page=8). The three masts, curved hull and gallery are simplified for the road camera. The stern art draws on both [current and historic references](https://sah-archipedia.org/buildings/MA-01-CH16).
- [National Park Service on the Bunker Hill Monument](https://www.nps.gov/articles/000/bhm-by-the-numbers.htm). The model has 78 courses of stone with six more in the pyramidion and a recessed opening on each face.
- [Boston survey integration](../../tools/metro/README.md) and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) inform placement, including [Old North](https://www.openstreetmap.org/way/29650592), [USS Constitution](https://www.openstreetmap.org/way/166151194), [Pier 1](https://www.openstreetmap.org/way/605950516), [the floating pier](https://www.openstreetmap.org/way/226524670) and [the monument](https://www.openstreetmap.org/way/212124093).

## Developer checks

Run `node jobs/lantern/landmarks.test.js` from the game directory with its generated map files present. It checks survey replacement, triangle limits, near and distant detail, the church steps, street and water access, tree cover and all 27 viewing rays against the terrain, buildings and new geometry.

Run `node jobs/lantern/lantern.test.js` for a continuous drive using the Highlander physics and generated route. It also covers the scene and texture cleanup, keyboard and pointer gestures, reduced motion, incorrect guesses, timeout and all three combinations of relay lights. This deterministic drive excludes live traffic.
