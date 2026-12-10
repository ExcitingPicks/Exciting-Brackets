# Exciting Brackets

An Exciting Mics college football playoff bracket picker. Pick the winner of all
11 games, enter a name and handle, and download a 1080 × 1350 PNG.

## Build

Requires Node.js 22 or newer. There are no external package dependencies.

```sh
npm run build
```

The build writes a self-contained page to `dist/index.html` and
`dist/bracket/index.html`. To preview locally:

```sh
python3 -m http.server 8097 --directory dist
```

Then open http://localhost:8097.

## Update teams

Edit `content/bracket-config.json`, keeping exactly one team for each seed from
1 through 12, then rebuild. The supplied configuration is editable sample data.

## GitHub Pages

Under **Settings → Pages → Build and deployment → Source**, select
**GitHub Actions**. The included **Deploy Public Site** workflow builds and
deploys this bracket on pushes to `main`.

## Assets

The supplied bracket artwork is `EXCITING MICS BRACKET BACKGROUND.png`.
`frontend background.jpg` and `Druk-Heavy-Trial.otf` are shared presentation assets
from the existing Exciting Picks project. The font remains subject to its own
license. The original Exciting Picks application and banned-words list are not
part of this repository.
