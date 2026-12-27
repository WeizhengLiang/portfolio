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

`npm run e2e` tests the page three times: as it is now, with every file in place, and without any file. `tests/stand-in.mjs` builds the last two in `.stand-in/`, outside git. For the page with every file, the Dungball files stand in for the missing ones.

## Add a clip

`npm run todo` lists each game, and the opening video, without a video or a still. A board game needs only the still, never a video. For every other clip, put two files in `public/media/`:

- `<id>.mp4`, the video. The opening video, `reel.mp4`, may have up to 8 MB. Every other file must stay under 2 MB.
- `<id>.jpg`, the still. The page shows it before the video plays. All stills load with the page, so keep each one under 100 KB. A test fails when the page without videos reaches 1.5 MB.

The next build finds the files, and the code stays the same. Without a video, as for each board game, the page shows the still. Without both, it has no place for the clip:

- A large entry shows its text in two equal columns.
- The introduction follows the header when the opening video is missing.
- A game in `more` starts with its name.
- The board games show their pictures only when all of them have one.

The opening video may have captions. Its button stands below it and never covers them.

`npm run todo -- --launch` fails until nothing is missing.

## Add an entry or change text

All text and links are in `src/data/projects.json`. The page shows each entry that you add.

- An entry in `experience` or `projects` needs `id`, `name`, `line`, `facts` and `links`. `lead`, `engineering`, `design` and `award` are optional. `engineering` and `design` have one to three points each.
- When the name of an entry is not the name of its game, such as the name of a studio, add `game`. The clip and `npm run todo` then use it.
- A job in `earlier` needs `name`, `role`, `place` and `dates`. `line` and `links` are optional and stand below the dates. A job has no clip.
- `boardGames` has a `note` and `games`. Each game needs `id`, `name`, `role`, `line`, `change` and `alt`. `line` is the idea of the game, `change` says what the tests with players changed, and `alt` describes the picture.
- `ai` has a `chart`, `points` and `links`. The value of a bar is a percentage from 0 to 100.
- A game in `more` needs `id`, `name`, `role` and `line`. `url` is optional.
- An entry or a job with Chinese text needs `"lang": "zh-Hans"`. The page marks only the Chinese parts with it.

When `npm run words` rejects a name, add it to `KNOWN` in `scripts/words.mjs`.

## Where things are

| Path | What it holds |
| --- | --- |
| `DESIGN.md` | The design rules that people and agents follow |
| `src/data/projects.json` | All text, links, jobs and games |
| `src/pages/index.astro` | The page |
| `src/components/Entry.astro` | One large entry in Experience or Projects |
| `src/components/Clip.astro` | One clip, if it has a file, and the script that plays the videos |
| `src/lib/media.mjs` | Which files a clip has |
| `public/media/` | The videos and stills |

The font is Lato, under the SIL Open Font License. The license text is in `public/fonts/OFL-Lato.txt`.
