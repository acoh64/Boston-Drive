# Boston Public Library

In Boston Drive on desktop, walk up the Dartmouth Street steps opposite Copley Square and press **E**. Or search Places for **BPL**. Inside, use the two side flights above the lions to reach Bates Hall. Choose a destination to walk there automatically. **J** skips a long walk.

| Key | Destination | Direct link fragment |
| --- | --- | --- |
| | Entrance hall | `#enter=library` |
| 1 | Bates Hall, barrel vault and lamps | `#enter=library/bates` |
| 2 | Lost Volumes | `#enter=library/hunt` |
| 3 | Lions, staircase and Puvis gallery | `#enter=library/lions` |
| 4 | The Midnight Book | `#enter=library/read` |
| 5 | Oak clock screens and north apse | `#enter=library/clock` |
| 6 | Brass zodiac and Guastavino vaults | `#enter=library/mosaic` |
| 7 | Exit to Dartmouth Street | |

Use **←** and **→** to change views or turn pages. Choose **Large text** to read the story in the onscreen caption. **Esc** leaves an activity.

## Lost Volumes

Match six clues to books or poems with New England connections at a reading desk. Choose a 60-second hunt or untimed practice. The first clue comes from a set of seven familiar titles. Each of the three positions holds the answer twice per round.

Click a cover or caption, press **1–3**, or use the arrow keys and **Enter**. **H** gives a hint. A wrong answer rules out that book and costs four seconds in the timed game. The clock stops while reading the answer. Press **E** to continue.

An unassisted first try earns 100 points plus 10 for each preceding success in an uninterrupted streak. After a miss or hint, the book earns 60 and the streak resets. Finishing on time earns three points per whole second left. Either mode awards the Places stamp. The two best scores are saved separately in browser storage when available.

On the results screen, **E** returns to the library, **R** starts another round, and **M** switches to the mode picker.

## Design and references

The [Boston Landmarks Commission study](https://www.boston.gov/sites/default/files/imce-uploads/2016-11/boston_public_library_central_branch_99.pdf#page=36) informed the floor plans, split stairs, reading room proportions, alternating rosettes, clock screens, door surrounds and frieze. See the McKim Building discussion on printed pages 13–20 and the historical floor plans. Bates Hall measures approximately 218 by 42½ feet, with a 50-foot crown. The game leaves a wider cross aisle with 32 numbered tables and 256 chairs. Secondary rooms, the courtyard and the upper stories are outside the walkable area.

The [library’s guide](https://www.bpl.org/central-library-points-of-interest/) informed the entrance hall, memorial lions, gallery and lighting. Visual references included the [library’s staircase photo](https://www.bpl.org/news/boston-public-library-launches-mckim-building-master-planning-project-with-first-community-meeting/), [Bates Hall](https://commons.wikimedia.org/wiki/File:Bates_Hall_-_Boston_Public_Library.jpg) and [reading room detail photographs](https://www.ullimueller.net/blog/boston-public-library-bates-hall). The art, sculptures, book covers, short story and in-game illustrations are original. The paintings, anonymous busts, inscriptions and floor inlays are interpretations. No photograph, book scan or web service is required at runtime.

The clues draw on the books and the following sources.

* Concord and Salem connections include [Alcott](https://www.sec.state.ma.us/divisions/commonwealth-museum/exhibits/online/suffragist/PDFs/9-Alcott.pdf), [Walden Pond](https://www.nps.gov/places/walden-pond-in-the-walden-pond-state-reservation.htm), [The Scarlet Letter](https://www.mass.gov/news/scarlet-letter) and [the House of the Seven Gables](https://7gables.org/wp-content/uploads/2020/03/Hawthorne-101-and-Photo-Hunt_worksheet_self-driven.pdf).
* Maritime stories include [Melville](https://www.nps.gov/nebe/learn/historyculture/hermanmelville.htm), [Kipling](https://www.kiplingsociety.co.uk/readers-guide/rg_courageous1.htm) and [Dana](https://academic.oup.com/edited-volume/61883/chapter-abstract/547779943).
* Poetry selections include [Longfellow](https://www.nps.gov/long/learn/historyculture/paul-reveres-ride.htm), [Poe](https://www.poetryfoundation.org/poems/48860/the-raven) and [Frost](https://www.poetryfoundation.org/poems/44266/mending-wall).
* [Brook Farm](https://www.nps.gov/articles/utopias-in-america.htm) and [The Bostonians](https://www.penguinrandomhouse.com/books/333015/the-bostonians-by-henry-james/) supply two clues about life around Boston.

## Verification

From the Boston Drive root run `node places/library/library.test.js`. It checks floor transitions, clearances against the actual meshes, short story pages, ten views, game states, replay, independent completion awards and reuse of the room. The shared `tools/places/doors.test.js` also checks the Dartmouth sidewalk and the `tools/places/guide.test.js` fixture checks search.

The scene is built on entry and hidden on exit. The venue host disposes it when it streams out. The desk and story release their editable canvases when closed. Instanced furniture, shared shaders and a single painted atlas keep the permanent room at eleven meshes.
