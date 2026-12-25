# Beacon Hill Pub at 149 Charles Street

This stop recreates the pub before it closed. It combines the existing storefront surveyed in 2020 with details from photos taken across the 2010s and early 2020s. It does not describe the current tenant.

## Visit

Open the game at `#pub`, search for **Beacon Hill Pub** and choose **Start here**, or find it between Cheers and Union Oyster House in **Tour local favorites**. Use **Street**, **Bar**, **Mirror** and **Games** to change vantage point. Drag to look around. **Drive here** starts the Highlander on Charles Street. The [tour guide](favorites.md) lists direct links to the interior views.

To explore on foot, choose **Walk in** from the street or **Explore** inside. You can also open `#pub=outside` to step out of the Highlander and approach the doors yourself. Press **E** at the black double doors under the red awning. Opening `#pub=walk` takes you straight inside.

Walk with WASD. Drag to look and press **C** to switch between first and third person. In this recreation, the bar is to the left of the entrance and the games room is to the right. The [floor plan and historical accounts](pubInside.md) also describe a rear bar beyond the modeled area. Walk up to an activity and press **E**, or select its button or number to walk over automatically. Walking manually cancels the automatic route. Choose **Exit to Charles St** or press **7** to leave. Press **E** beside the Highlander to get in or **R** to return directly.

## Games room

| Key | Game | Keyboard controls |
| --- | --- | --- |
| 1 | Nine darts | Aim with the arrows. Press Space to throw as the sight sways. You have three rounds of three darts. |
| 2 | Hoop shoot | Aim with ← and →. Hold Space to charge and release in the green zone. Take ten shots. |
| 3 | Charles River Golf | Aim with ← and →. Adjust power with ↑ and ↓. Press Space to putt. You get five strokes per hole. |
| 4 | Foosball | Press Space to serve. Use ↑ and ↓ to slide the red team. Defend the left goal. First to three wins. |
| 5 | Punch test | Press Space when the needle reaches the gold zone. You have three swings. |
| 6 | Karaoke | Pick a song, then choose rhythm or pitch scoring. |

Each game shows pointer controls and offers a replay. Choose **Back to pub** or press **Esc** to return to the room. Arcade scores stay in the browser when local storage is available.

## Karaoke

The stage sits beyond the basketball game in the right-hand room. Open `#pub=karaoke` to walk straight there. Pick **Last Train to Alewife**, **That Spot’s Mine** or **Iced All Winter**. The band counts in four beats. The top lyric line highlights each syllable and the line underneath previews what comes next.

- **Sing & tap** works without a microphone. Press Space or tap when each note meets the gold line. Your timing earns the points.
- **Sing with mic** asks the browser for permission to listen. Match the melody in any octave. The cyan dot follows your pitch. Headphones help keep the backing track out of the mic. The game processes audio on the device and never saves or sends it. If mic access is unavailable, choose **Sing & tap**.

Select **Songbook** to switch songs or **Esc** to leave the stage. The microphone stops when the song ends, when you return to the songbook or leave the stage, and when you switch away from the tab. The game keeps karaoke best scores for the current session.

## Street references

- The [Beacon Hill Civic Association presentation for 147–149 Charles Street](https://www.bhcivic.org/uploads/5/4/1/9/54197411/147-149_charles_street_-_updated_powerpoint_11.2.20.pdf#page=6) shows the old street wall on page 6, the two adjoining lots on page 8 and the existing first floor on page 13. Page 16 helps place the upper windows and cornices. The pub spans two 20-foot frontages. Its black shopfront runs between separate residential entrances.
- [Eater Boston’s 2018 street photograph](https://boston.eater.com/2018/10/1/17922942/beacon-hill-pub-closed) and the [2019 Boston.com close-up](https://www.boston.com/culture/restaurants/2019/01/25/the-beacon-hill-pub-is-back-in-business/) informed the red canvas awning, gold plaque, narrow entry and divided black windows. A [later view of the entrance](https://pinkslipblog.blogspot.com/2022/03/yet-another-dive-bar-takes-dive.html) shows the window boxes, blinds, metal door plates and single narrow pane.
- The existing street photograph also shows Beacon Hill Cleaners and King & I. The [145–147 Charles Street listing](https://www.loopnet.com/Listing/145-147-Charles-St-Boston-MA/29384356/) and [141–143 Charles Street photographs](https://www.redfin.com/MA/Boston/141-143-Charles-St-02114/home/196138295) help establish the run of shops to the south. Displays and details farther along the block are approximate.
- The [interior references](pubInside.md) cover the curved bar, five wall tables, lettering, lights and games. The model covers roughly the front 12 metres of both rooms. The rear passage, fixtures and small lettering are interpretations. The stage placement follows a recollection of karaoke in the games room. Its exact location and appearance remain uncertain.

## Implementation

[beaconHillPub.js](../../beaconHillPub.js) attaches the pub to footprint 13072. [pubNextDoor.js](../../pubNextDoor.js) finishes the adjoining facades on this footprint and the cleaners at 4889. The street and the driving start use the game's existing road, elevation and collision data. No reference photographs are bundled.

[pubInside.js](../../pubInside.js) batches the two rooms together. A single reflected view of this geometry is rendered when the player selects Bar or Mirror. It stays valid while panning because the camera position stays fixed. While walking, the reflection updates as the camera moves. The interior is hidden away from this block.

[walking.js](../../walking.js) handles the driver, pedestrian controls and interactions. [walkSpace.js](../../walkSpace.js) checks both walking paths and camera clearance. The five [pub games](../../pubGames.js) and the [karaoke songbook](../../pubSing.js) run locally.

Run `npm run build && npm test` to check the storefronts, route starts and camera sightlines. The individual tests `node tools/walkSpace.test.js`, `node tools/pubGames.test.js` and `node tools/pubSing.test.js` cover walking routes, game rules and karaoke. Verify the awning, window reflections, mirror lettering and room controls visually on a wide and a narrow display.
