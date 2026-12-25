# The Phoenix Landing

## Visit

Start the desktop game at `#enter=phoenix`, or walk through the recessed red arch at the right end of 512 Massachusetts Avenue in Central Square. The venue menu and the four stops inside lead to the same activities.

| Stop | Direct start | Try it |
| --- | --- | --- |
| Save penalties | `#enter=phoenix/penalties` | **Space** kicks off a five-shot round. Wait for yellow. Tap an arrow for a straight dive or two arrows together for a corner. You can also use one letter per target. Saving three wins. |
| Reds wall | `#enter=phoenix/wall` | **1** moves between the shirts, ribbons and cup. **2** takes you to the projector. |
| Pub kitchen | `#enter=phoenix/kitchen` | Choose a Cork breakfast, Irish stew or ham toastie with **1–3**. When your plate arrives, **1** takes a bite and **2** goes back to the menu. |
| Club night | `#enter=phoenix/late` | **F** toggles the game's audio. **1** switches between soccer and the DJ. **2** cycles through the floor, decks and bar. Step back to roam while the set keeps playing. |

At kickoff and after each round, **1** plays regular, **2** plays fast and **3** starts untimed practice. Practice gives you all eight shots once and holds each ball on the yellow cue until you choose. Each turn also announces the direction, controls and result in a live text region. You can click the eight buttons in the same layout as the goal. A premature keypress warns you and leaves the save available. Held keys cannot carry into another shot.

| Height | Left | Center | Right |
| --- | --- | --- | --- |
| High | **Q** ↖ | **W** ↑ | **E** ↗ |
| Middle | **A** ← | | **D** → |
| Low | **Z** ↙ | **X** ↓ or **S** | **C** ↘ |

You can also use the numeric keypad. Arrow or WASD corners accept either order within 110 ms. Both presses must be in time. Match the height and side to make the save.

Regular reaction windows shrink from 680 to 500 ms. Fast windows shrink from 445 to 345 ms. Correct dives earn 1,000 points and up to 200 for speed. Each difficulty keeps a new browser-local record for eight targets. The previous three-lane scores stay intact. Practice skips points, records and completion stamps.

## Visual and historical references

- The [venue homepage](https://www.thephoenixlanding.com/) and [photo gallery](https://www.thephoenixlanding.com/about) informed the flame and bird mural, painted fascia, gold trim, projecting sign, awning-free arch, patio chairs, dark timber bar and rear DJ position. The gallery gives 1995 as the opening year. A [side street photo](https://backsideofamerica.blogspot.com/2020/06/?m=0) helped with the alley.
- The red scarves, match crowds and angled TVs draw on [LFC Boston's gallery](https://www.lfcboston.com/matchday) and a [Boston Globe photo feature](https://www.bostonglobe.com/2020/06/23/sports/bars-prepare-return-soccer-fans/). [Liverpool FC's account of a visit](https://www.liverpoolfc.com/news/first-team/95666-blog-four-days-in-boston) places two signed shirts near the entrance. [UEFA's 2005 match report](https://www.uefa.com/newsfiles/UCL/2004/1086988_FR.pdf#page=1) informed the cup story.
- The three plates use the [pub's all-day menu](https://www.thephoenixlanding.com/menu/food) as a guide. The changeover to a DJ set draws on the [venue calendar](https://www.thephoenixlanding.com/events) and a [listing for elements](https://ra.co/events/2344019).

## Interpretation and implementation

The front edge comes from the existing city's 7.824 m lot frontage. Dimensions above street level and the interior layout are estimates from photos. The number and locations of screens, people, tables, trophies and lights are staging choices. The two invented shirt designs use 9 and 5 for the pub's opening year. The match is simulated. The game renders the artwork, people, dishes, lighting and game animation locally. Club night plays an original stereo drum and bass instrumental at 170 BPM. The game uses no reference photos or external feeds.

The original map footprint remains solid to traffic. The hand-built desktop lot replaces its generic frontage, leaving address search and directions intact. A small street model behind the windows swaps out for the full room on entry. The twelve screens share one texture. The high-resolution shootout appears on demand. The club uses a second portion of the existing crowd mesh and soft, moving shafts of light. Leaving the pub restores the window view and ends the set.

From the game root with the city built, run `node places/phoenix/targets.test.js` and `node places/phoenix/phoenix.test.js`. It checks the Massachusetts Avenue approach, fixtures, all walking routes, visibility through nine projector rays, kitchen and camera controls, score isolation, practice holds, timing over a range of frame rates, audio muting and re-entry.
