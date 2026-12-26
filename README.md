# Portfolio

The new portfolio of Weizheng Liang. The visitor picks what they want to see, then follows one line: Engineering, Game design or AI.

Status: the opening page and the Game design route are the first sample. The other two routes show their facts in a plain list for now.

## Run it

You need Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

## Check it

CI runs the same commands.

```sh
npm run build
npm run check          # types, facts, placeholders, private data (reads the build)
npm run words          # grammar and sentence length, with Harper
npx playwright test    # phones, keyboard, light and dark, links
npm run preview & npm run design   # design rules, with Impeccable
```

## Fill in a placeholder

`npm run todo` lists what is missing. For each entry:

1. **Footage:** put the video (MP4, under 1 MB) and a still (JPG, same name) in `public/media/`.
   In `src/data/design.ts`, replace `media: { todo: '…' }` with `media: { video: '/media/NAME', alt: '…' }`.
2. **Words:** in `src/data/design.ts`, replace `todo: '…'` with the text.
3. Delete the entry from `src/data/todo.json`. A test fails while the two disagree.

`npm run todo -- --launch` fails until the list is empty.

## Where things are

| Path | What it holds |
| --- | --- |
| `DESIGN.md` | The design rules that people and agents follow |
| `src/data/facts.json` | Public facts, written by `scripts/import_facts.py`. Never edit it by hand |
| `src/data/routes.json` | Which facts belong to which route |
| `src/data/design.ts` | The Game design route's pieces, beliefs and tests |
| `src/data/todo.json` | Everything the site still waits for |

The fonts are under the SIL Open Font License. The license texts are in `public/fonts/`.
