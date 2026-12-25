# Boston Drive · Signals VI

The 91-second widescreen trailer and the 52-second portrait edit use the local desktop game, its Highlander model and its audio. Both versions open with historical illustrations and dissolve from two lanterns to two headlights before the driver in the next car shouts. The [historical notes](history.md) identify the six original prints and documents.

The public release includes both finished films in [dist/trailer](../../dist/trailer) and their [source credits](history.md). Run `npm run test:trailer` to check the animation, timing, and player without the production archive. The full bitrate masters, raw recordings, and intermediate renders are kept separately.

The [West Street tour](west/README.md) uses its own pair of in-game camera takes. Its local preview links to both cuts of Signals VI.

## Production notes

The original film render used Chrome with WebGL 2, FFmpeg, Node, and separate input material. The instructions below describe the production pipeline for maintainers with those inputs. A normal game build uses the finished videos.

The input archive is a private local production file. It contains the six prepared images, ten audio sources, the [driver source data](reaction/README.md), a source manifest and file checksums. The harbor and tea prints were converted from TIFF to PNG. The 3,600 × 2,900 map detail starts at x 1,170 and y 1,620 in the original 11,291 × 6,522 scan. The game supplies the reusable train and announcement samples. The two lines in `score/southie.wav` are an edit of two performances by the same fictional motorist. The mix uses the new narration up to the game title, which retains the distinct final consonant from the previous session. The counter bell and pool break use a dedicated effects take. The animation in `reaction/` uses the speech keys in `speech.js`. The march fades over the lanterns as the narrator finishes “But not anymore.” The three counts start 81 frames apart, with the sailboat visible for “Two.” The slide and box strike use separate parts of the effects take in `steel.wav`. Only the Park Street announcement follows the title read. Both cards invite viewers to walk, bike, drive, ride the T and play minigames.

The edited two-tone horn in `traffic-horn.wav` was made with OpenAI Sound for this trailer. Both cuts share the same street mix. The horn starts at 24.55 seconds in widescreen and 14.55 seconds in portrait and releases before the driver's first word.

## Playable and staged shots

The game supplies the Massachusetts State House on Boston Common, the Highlander grips and the Red Line cab. The loading screen follows a Red Line train against the sunset skyline. The [hand model](../../cockpit/hands/README.md) and the [driver](reaction/README.md) use the same CC0 source pack. To refit the steering hands, run `"$py" tools/trailer/grip/fit.py "$work/source" "$work/cage.json"` from the extracted checkout and compare the result to `cockpit/hands/cage.json`.

The actor in the next car, the historical opening and three stunts are film assets. The new reverse angle shows his elbow over the open window and the movement of his wrist and fingers. Only archival images carry a small credit in the lower left. The two views of the lanterns carry no image credit.

- The pitch meets the barrel on source frame 26. This is 66.4 seconds in the long cut and 38.767 seconds in the short cut. The bat sound follows that exact contact.
- The City Hall rider follows the shape of the chute before flying clear and rolling onto the rubber surface. The camera exposes several instants inside each frame at normal speed.
- The top of the taller moving box strikes the measured bridge steel on frame 59. The truck continues to roll, shedding trim and peeling the roof as it slows. The game’s shorter truck remains available for the driving challenge.

## Adjust a shot

- Change `takes.js` to select a start, lead time or activity. `camera.js` stages the action and positions each camera in the running game. The renderer injects its entry point into an in-memory bundle and binds the batch host to loopback.
- For a replacement cut, append `--shot=trinity` to the `film` or `phone` compositor command with a fresh output filename. It uses the full timeline for grading and emits only the selected frames. The Trinity camera primes the 501 Boylston shop block before the crane move so the limestone upper floors remain on screen throughout.
- Change `cut.js` to trim or reorder shots. Times are seconds at 30 fps. Source numbers refer to frame indices in a take. The portrait capture includes extra frames for the headlight dissolve and both angles of the driver.
- Change `plates.js` for type, route and illustration moves. `composite.js` handles the color pass and supersampling. A new contact sheet can be rendered by passing `proof` or `phoneProof` and a fresh directory name to `finish.mjs`. Optional trailing times select exact stills.
- Update `mix.py`, the corresponding SRT and the chapter times in `release.py` when moving a cue. Release checks the streams, chapter names and the full decoded caption text. The game cameras use fixed simulation ticks. GPU rounding, fonts and encoder versions can change individual pixel values between renders.

These production tools are separate from the game's distribution. They do not contact the live site or deploy anything.

## Public trailer

The game links to [the trailer](https://boston-drive.aecohen.chatgpt.site/trailer/) from the pause menu. The public build contains the two 1080p sharing copies (`signals-vi.mp4` and `signals-vi-vertical.mp4`), JPG stills and a self-contained player. Six source links are generated from the same [image records](sources.js) as the on-screen credits. The player streams video from Pages on the public domain for byte-range seeking, with a same-site fallback. Posters can load before play. Neither movie preloads with the game.

After a new export, refresh the public files and verify both caption paths, source links, chapter seeks, route matching and video selection before committing `dist/trailer/`.

```sh
python3 tools/trailer/watch/web.py "../previews/Boston Drive/Trailer/Signals VI"
node tools/trailer/watch/check.mjs --web
```

## Local player

The player opens both movies with switchable captions and chapter jumps. Pause a shot to open the corresponding location or activity in a new tab. Switching formats keeps the same moment in shared shots. A scene without a portrait equivalent goes to a related shot in the shorter edit. The historical opening goes to Midnight Ride. The reaction goes to the normal drive on Charles Street. The end card starts a sunset drive beside the Red Line. From a checkout with the local game and trailer exports in place, run

```sh
python3 tools/trailer/watch/build.py "../previews/Boston Drive/Signals VI"
node tools/trailer/watch/check.mjs "../previews/Boston Drive/Signals VI"
```

This writes **Play and watch.html** beside the desktop ZIP and its extracted **Boston Drive** directory. Keep **Trailer/Signals VI** beside the preview folder. If the optional **Copley Square/Compare.html** is present, the player links to it. Otherwise it links to **All challenges** in the local game. All paths are relative. The photos of the routes are gameplay captures, including the view from a moving E train in `watch/cab.jpg`. FFmpeg reads the finished movies for the chapter thumbnails. Node matches each cut to its start link using `watch/scenes.mjs` and `takes.js`. The page plays both masters locally without a server. Save MP4 selects the smaller 1080p copy in the current format. The test uses a local media stub to check chapter jumps, file references, captions, replay, download targets and the links into the game. **Replay intro** and **Compare cuts** open their local pages when present. The menu also offers the Highlander cockpit, a Red Line ride and an operator shift. To share just the game, use the desktop ZIP. To share a trailer, use Save MP4.

## Loading screen replay

The game's illustrated startup screen is part of `dist/index.html` and `dist/drive.css`. The progress display follows real byte counts and setup stages. The separate replay illustrates the same journey in 12.4 seconds without loading the city. It works offline and honors reduced motion. The following optional steps produce the HTML replay and a silent 1080p movie on the production Mac. They require WebKit and a Swift 6 compiler. Use a fresh output folder.

```sh
review="$work/output/Review"
mkdir -p "$review"
node tools/arrival-preview.mjs "$review/Across the Charles.html"
swiftc -swift-version 6 -default-isolation MainActor -O tools/trailer/watch/intro.swift -o "$work/intro"
"$work/intro" "$review/Across the Charles.html" "$work/sky" 1920 1080 60
ffmpeg -n -framerate 60 -i "$work/sky/%04d.png" -vf 'scale=1920:1080:flags=lanczos:out_color_matrix=bt709,format=yuv420p' -an -c:v libx264 -crf 13 -preset slow -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart -metadata title='Boston Drive | Across the Charles' -metadata artist='Boston Drive' "$review/Across the Charles.mp4"
```

Pass optional sample times after the frame rate to render stills only. The review player links to these local files when they are present. The game has no dependency on the trailer or the replay.

## Compare edits locally

With the previous widescreen master under `Trailer/Signals V` and the new player in place, run

```sh
folder="../previews/Boston Drive/Signals VI"
python3 tools/trailer/watch/compare.py "$folder"
node tools/trailer/watch/compare.test.mjs "$folder"
python3 tools/trailer/watch/build.py "$folder"
node tools/trailer/watch/check.mjs "$folder"
```

The last build adds **Compare cuts** beside the trailer title. The page opens on the driver’s gesture. Both edits run from disk. Pick a scene to pause on a comparison frame and press **Play clip** to start at the beginning of that passage. Select **V** or **VI** to hear just that track. Use **Wipe** to move the divider across both pictures, **←** and **→** to step and **Key frame** to return to the comparison point.

Append a fragment to `Review/Compare.html` to open any of the six revised passages. The archival credits appear in `#credits` (harbor and Tea Party), `#map` (river crossing) and `#prints` (Lexington, Concord and the Declaration). Use `#lights` for the unobstructed Old North lanterns, `#driver` for the complete arm movement and `#common` for the State House.
