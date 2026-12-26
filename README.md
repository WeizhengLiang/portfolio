# Portfolio

The portfolio of Weizheng Liang, on one page: who they are, what they build, and the games that prove it.

## Run it

You need Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

## Check it

CI runs the same checks.

```sh
npm run build
npm run check          # types, content, media files, private data (reads the build)
npm run words          # spelling, grammar and sentence length, with Harper
npm run e2e            # widths, light and dark, videos, page size, with Playwright
npm run preview        # keep this running for the next command
npm run design         # design rules, with Impeccable
```

`npm run e2e` tests the page twice: as it is now, and with every file in place. For the second build, `tests/stand-in.mjs` uses the Dungball files where a file is missing. That build stays in `.stand-in/`, outside git.

## Add a clip

`npm run todo` lists each game, and the opening video, without a video or a still. For each one, put two files in `public/media/`:

- `<id>.mp4`, the video. The opening video, `reel.mp4`, may have up to 8 MB. Every other file must stay under 2 MB.
- `<id>.jpg`, the still. The page shows it before the video plays. All stills load with the page, so keep each one under 100 KB. A test fails when the page without videos reaches 1.5 MB.

The next build finds the files. Without a video the page shows the still, and without both a gray box with the game's name.

`npm run todo -- --launch` fails until nothing is missing.

## Add a game or change text

All text and links are in `src/data/projects.json`. Add a game to `main` or `more`, and the page shows it.

- A game in `main` needs `id`, `name`, `line`, `role`, `team`, `madeWith`, three points in `did`, and `links`. `award` is optional.
- A game in `more` needs `id`, `name`, `role` and `line`. `url` and `lang`, the language of the name, are optional.

When `npm run words` rejects a name, add it to `KNOWN` in `scripts/words.mjs`.

## Where things are

| Path | What it holds |
| --- | --- |
| `DESIGN.md` | The design rules that people and agents follow |
| `src/data/projects.json` | All text, links and games |
| `src/pages/index.astro` | The page |
| `src/components/Clip.astro` | One clip place, and the script that plays the videos |
| `src/lib/media.mjs` | Which files a clip has |
| `public/media/` | The videos and stills |

The font is Lato, under the SIL Open Font License. The license text is in `public/fonts/OFL-Lato.txt`.
