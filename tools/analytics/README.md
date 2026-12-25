# Boston Drive game counts

The public game offers opt-in daily counts. It never requires an account to play. Choosing No thanks, using Do Not Track or Global Privacy Control, or starting to play without making a choice keeps reporting off. The garage, trailer, local builds and offline game do not send any counts.

## Player controls

On a first visit, the optional prompt fits beside the loading bar on wide displays. Smaller windows show it once the game is ready. Playing without answering leaves sharing off. No counts are sent while awaiting a choice.

Use **Pause → Credits → Game counts** at any time. The current site saves the yes or no choice without an identifier. With permission it also remembers the most recent Boston day on which this browser contributed a playable start. It overwrites one date and clears it when sharing is disabled. The date stays on the browser. The GitHub Pages and Sites links remember choices independently. The old Google Analytics preference is retired. A past refusal stays off. A past approval never enables the new system. On the next visit to the online game, it expires the two old game analytics cookies without reading their values. No external tracker is installed.

Players who opt in can select **Report a bug** in the same tab. Each button sends one category. It never asks for a message, screenshot, contact details or microphone access.

## Reading the report

The public game writes one predefined event at a time. Only authorized accounts can read the aggregate report. The table explains how those totals are interpreted.

| Section | Count | Interpretation |
| --- | --- | --- |
| Browsers today | Estimate of participating browsers that reached a playable frame today | Replays in the same browser on the same game link count once per Boston day. The date selector changes the daily peak. Never add daily browser totals to estimate distinct people. |
| Game starts | One load and one playable first frame per participating document | Starting to share after loading counts the current playable game. Three starts in one participating browser on the same link and day add three game starts and one estimated daily browser. |
| Challenges | Starts, wins, losses and quits across the 20 City Challenges | Win rate is wins divided by starts. Retries are new attempts. Replays of an animation do not start a new attempt. |
| Places | Entry into a listed venue or arrival on the Common tour | A venue with several entrances can have one combined visit count. |
| Activities | Opening a specific activity in a venue | A pool table opening is distinct from entering Tasty Burger. Replays within an open activity are not counted separately. |
| Travel | Switching to driving, walking, biking, train or bus | Resuming after a pause is not a new trip. The default is driving. No route, duration, destination or real-world location is recorded. |
| Issues | Automatic categories and voluntary bug categories | Each category counts once at most per participating page load. A retry or slow load can recover. None of these figures is a count of affected people. |
| Daily | Estimated browsers, loads, playable starts, attempts, wins and issues | The date comes from the server. The dashboard uses no client timestamps. |

The figures are directional. Switching devices, links or browser profiles, clearing storage or simultaneous tabs can count a person twice. Shared devices, unavailable storage or a failed start request can reduce the estimate. An incorrect device clock can affect the local date check. The report cannot recognize returning people across days. Some people decline to share, an interrupted network can lose a count, and a completely frozen or closed browser may be unable to report its own failure. An attempt may cross midnight or be interrupted before its result. Without identifiers there is no way to join starts to outcomes. The dashboard shows a dash when there are no starts or more wins than starts in a date range.

## What crosses the network

The game sends a credential-free POST with one fixed code such as `start.park`, `open.tasty-pool` or `fault.graphics` to the Boston Drive Site. The URL is fixed. There is no referrer, parameter bag, device ID, name, visitor cookie, search text, URL fragment, game save, full error message or stack trace. On its first playable start of the Boston day, a participating browser sends the constant code `daily` in place of `ready`. The server increases both the browser estimate and starts in one database batch. Subsequent starts, or starts with unavailable storage, send only `ready`. The server supplies the date. Free text and arbitrary extra fields are rejected. No offline queue, service worker, remote tag or external analytics vendor is used.

Like any online request, hosting platforms handle connection information. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection) maintains its own security logs. The game counters do not use that information. The app stores exactly one total for a Boston date and a predefined code. It does not write individual events to logs or keep a visitor history. The private report requires authorization. The game never requests the report.

## Development and testing

- Run `node --test tools/analytics/*.test.mjs` to exercise the actual published script using in-memory storage and a simulated network. Verify opt-out, withdrawal, browser privacy signals, and changes to the public URL.
- To propose a category, update the relevant catalogue and run `node tools/analytics/publish.mjs --labels`. Inspect the changes to [labels.json](labels.json). The maintainer must deploy the same list on the reporting service before enabling new codes.
- The publishing job adds the current script to its disposable Pages artifact after tests. Keep `dist/index.html` free of analytics in Git. GitHub forks, local previews, the garage, and the trailer never report gameplay.
- The maintainer can omit the prompt and reporting script with the Actions variable `DISABLE_GAME_COUNTS=1` and a new Pages build. Server controls and aggregate data stay outside this repository.
