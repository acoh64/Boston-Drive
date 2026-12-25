# ManRay at 40 Prospect Street

Open **Places → Cambridge → ManRay**, use [the club entrance](../../dist/index.html#enter=manray), or drive to Prospect Street across from Tasty Burger. On foot, **E** enters the club. The dance hall is straight ahead. The passage on the right leads to the Dominion Lounge.

| Key in the club | Activity | Direct start |
| --- | --- | --- |
| **1** | Mix the night’s music and lighting at the DJ booth | [DJ booth](../../dist/index.html#enter=manray/decks) |
| **2** | Dance as Sully or play a memory game | [Dance floor](../../dist/index.html#enter=manray/dance) |
| **3** | Order a house soda at the third bar | [Dominion Lounge](../../dist/index.html#enter=manray/lounge) |

**V** changes the view within each activity. **F** toggles the game's sound. **Esc** steps away. Buttons also work with the mouse. Both games can be completed with the sound off.

## Play a set

At the booth, use **1–4** to cycle drums, bass, keys and lights. Match the four requests and press **Space** to queue your mix for the next bar. For the opening set, try **2**, **3**, then **Space**. Match all three sets to earn the visit stamp. **M** toggles free mixing or starts another challenge. Your mix continues playing as you walk around the room, quieter in the lounge.

The original 120 BPM arrangement runs on the club clock. Three rhythm patterns, three bass lines, three synth parts and four lighting palettes give 108 mixes. Music uses the existing Web Audio bus. The trusses, mirror-ball reflections, video projections and guest poses use the same musical time. Color changes fade in. The lighting has no full-screen strobe.

## Try the dance floor and lounge

**A**, **S** and **D** lean left, spin and lean right. **Space** starts Mirror. Watch the dancer and highlighted pads, wait for *Your turn*, then copy the moves at your own pace. The left, down and right arrows also work. **R** repeats the demonstration. After a miss, **Space** retries the same pattern.

Clear ten rounds of 3 to 12 moves to earn the stamp. Starting in round four, watch for double steps at a quicker tempo. **Space** after the finale keeps the set going with encores of 13, 14 and eventually 32 moves. Each new pattern at the limit stays at 32. After clearing any round, **N** starts a new set. Step away and return in the same session to resume at the next uncleared round. The longest pattern you match on the first try without a replay or skip stays on this device.

For a tougher start, press **H** before playing or between rounds to switch to the [long set](../../dist/index.html?mirror=long#enter=manray/dance). Its ten rounds run from **10 to 19 moves**, with double steps from the outset. The first encore has 20 moves. Press **H** again to return to the regular set. Each set keeps its own next round while the game is open. Both share the same personal best.

At the lounge bar, **1–3** order black cherry, violet fizz or ginger spark. The selected drink stays on the bar after stepping away. The drinks, music, illustrated bills, projector graphics, activities and guests were created for Boston Drive.

## Reference and interpretation

* [ManRay’s own site](https://manrayclub.com/) identifies the current venue, music styles, theme nights and Dominion Lounge. This model represents the Prospect Street site that opened in 2023.
* [Cambridge License Commission minutes, application 132709](https://www.cambridgema.gov/-/media/files/licensecommission/meetingminutes/minutes2021/081721minutes.pdf#page=1) describe two public rooms, two bars in the performance space, one in the lounge, a stage and three screens. [Cambridge Day’s reopening account](https://www.cambridgeday.com/2023/01/16/manray-reopens-the-entire-evening-just-filled-my-black-heart-with-joy/) corroborates the separate lounge.
* Entrance photo references from [Boston.com](https://www.boston.com/culture/entertainment/2023/01/13/manray-cambridge-night-club-central-square/), [The Harvard Crimson](https://www.thecrimson.com/article/2023/1/30/manray-club-reopens/) and [The Huntington News](https://huntnewsnu.com/70624/lifestyle/historic-manray-reopens-brings-joy-to-bostons-queer-community-across-generations/) informed the glazed doors, dark framing, black-and-white marquee and address on the left leaf.
* [The Globe’s preview](https://www.bostonglobe.com/2023/01/13/metro/manray-legendary-cambridge-nightclub-that-closed-2005-will-reopen-saturday/) and [opening-night coverage](https://www.bostonglobe.com/2023/01/20/business/night-manray-18-years-later/) informed the dark walls, hardwood floor, mirror ball, red pendant lighting, stage and video effects.

The placement uses the existing Cambridge street survey and storefront for building 16674. The original shared shell, neighboring businesses and collision footprint remain in place. The main room ceiling clears the lower rear roof after terrain elevation is applied. Interior dimensions, the position of the bars and passage, furnishings, booth and exterior side bays are approximations. The public floor is explorable. Basement service rooms are omitted. The game includes nine original stereo stems created for the booth. Reference photographs stay outside the game.

## Verification

Run `node places/manray/memory.test.js` for the pattern generator and playable encores. Run `node places/manray/manray.test.js` from the Boston Drive root. It checks the Prospect Street approach, return to the pavement, adjacent tenants, survey roof clearance, 20 walking routes, furniture and scene sight lines, eight activity cameras, both games, all three drinks, muted play, re-entry and the audio clock after a pause. The shared fixtures are `node tools/places/doors.test.js` and `node tools/places/guide.test.js`.

The indoor model is built on first entry. The city host hides it on exit and releases it on streaming out. Per-camera culling keeps the visible guests in three distance batches and each visible bottle in a single shared draw call. Sully’s skinned avatar is built only when the dance activity starts.
