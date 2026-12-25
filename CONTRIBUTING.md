# Help build Boston Drive

Got a favorite corner that looks off? A bus that gets stuck? A new way to get Storrowed? [Open an issue](https://github.com/acoh64/Boston-Drive/issues/new/choose) or send a small pull request. A useful street correction can be as simple as a public intersection, a direction of travel, and a description of what should change.

## Pick a starting point

| I want to work on… | Start here | Try it in the game |
| --- | --- | --- |
| Shops and signs | [Storefront data and drawing](tools/shops/README.md) | [Central Square](https://acoh64.github.io/Boston-Drive/#enter=tasty/pool) |
| Traffic and bridges | [Road challenges](jobs/README.md) and [traffic](traffic/README.md) | [Storrowed](https://acoh64.github.io/Boston-Drive/#play=storrow) |
| The T | [Transit](transit/README.md) and [station neighborhoods](streets/green/README.md) | [Drive a Green Line train](https://acoh64.github.io/Boston-Drive/#green=spmnl/e/drive) |
| Places and activities | [Interiors](places/README.md) and [Boston Common](tools/common/README.md) | [Start on foot](https://acoh64.github.io/Boston-Drive/#common=walks) |

## Play a local build

Fork the repository on GitHub. Clone **your fork** and run these commands from its root with Node.js 22 and Python 3 installed.

```sh
git switch -c improve-my-block
npm ci
npm run build
python3 -m http.server 8496 --bind 127.0.0.1 --directory dist
```

Open [the local game](http://127.0.0.1:8496/) in a desktop browser with WebGL 2. For a quick test, try [Beacon Hill Parking](http://127.0.0.1:8496/#play=park). Rebuild after source changes, then refresh. The server reads only the game folder. Local games do not submit counts.

## Make a focused change

1. Work in the source modules. The build writes `dist/play.js` and `dist/garage/app.js`. Include those outputs if they change. Keep the existing model and data files in `dist/`. The generated `dist/packs/` folder stays out of Git.
2. Add a regression test where practical. For a visual change, include a before and after screenshot from the same location, camera, and time of day. Check the approach from both directions and keep nearby paths accessible.
3. Run the relevant checks below. The full game suite can take several minutes. Tell us what you ran and what you could not test.
4. Push your branch to your fork and open a pull request against `acoh64/Boston-Drive` on `main`. Describe the change and include a reproducible route. The owner reviews every change. New pushes require a fresh approval.

| Check | Command |
| --- | --- |
| Build the game and garage | `npm run build` |
| Full gameplay tests | `npm test` |
| Opt-in, opt-out, and gameplay events | `node --test tools/analytics/*.test.mjs` |
| Trailer cues and playback | `npm run test:trailer` |
| Local saved builds | `node tools/history/history.test.js` |

## Respect people and sources

- Use a public landmark or intersection for location reports. Leave out home addresses linked to people, private trips, phone numbers, real vehicle plates, and personal details. Crop or blur identifiable people and plates in reference images before sharing.
- Reference a public source with a link and a date. Only submit original material or assets you have permission to redistribute. Keep the required credits and document the license of each new asset. See [asset terms](NOTICE.md).
- Avoid adding trackers, keys, private records, or raw player input. Test analytics with local fixtures. Report security concerns privately through GitHub’s **Security** tab when available.
- Code contributions are under this project's [MIT license](LICENSE). The [code owner](.github/CODEOWNERS) reviews changes to the license, workflows, and ownership rules as well as the game.
