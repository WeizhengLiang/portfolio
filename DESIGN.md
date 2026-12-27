---
version: alpha
name: Clear page
description: A one-page portfolio in black on white, where only the gameplay videos move.
colors:
  primary: "#000000"
  page: "#FFFFFF"
  soft: "#595959"
  link: "#0645C8"
  box: "#E2E2E2"
  night-text: "#EEEEEE"
  night-page: "#111111"
  night-soft: "#A6A6A6"
  night-link: "#8AB4FF"
  night-box: "#303030"
typography:
  name:
    fontFamily: Lato
    fontSize: 60px
    fontWeight: 700
    lineHeight: 1.15
  heading:
    fontFamily: Lato
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.15
  entry:
    fontFamily: Lato
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.15
  lead:
    fontFamily: Lato
    fontSize: 32px
    fontWeight: 400
    lineHeight: 1.3
  role:
    fontFamily: Lato
    fontSize: 24px
    fontWeight: 400
    lineHeight: 1.35
  line:
    fontFamily: Lato
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.55
  strong-line:
    fontFamily: Lato
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: Lato
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.55
  small:
    fontFamily: Lato
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.4
components:
  clip-button:
    backgroundColor: "{colors.page}"
    textColor: "{colors.primary}"
  group-label:
    textColor: "{colors.soft}"
    typography: "{typography.small}"
  board-game-detail:
    textColor: "{colors.soft}"
    typography: "{typography.small}"
  chart-bar:
    backgroundColor: "{colors.primary}"
    height: 20px
  chart-track:
    backgroundColor: "{colors.box}"
---

## Overview

A visitor learns within ten seconds who Weizheng is, what they build and which games prove it.
The games are the only color on the page. Everything else is text and space.

## Colors

- Black text on white. In dark mode, light text on near black. The theme follows the visitor's system.
- **Link** is the one color. Only links and the keyboard focus use it.
- **Soft** is a quieter text color. Only the labels "Engineering" and "Design", and the role and the change of a board game, use it.
- **Box** fills only the empty part of a chart bar.

## Typography

Lato is the only typeface, in regular and bold. Size and weight show the order of importance. Color never does, except for the soft text.
The system font shows the Chinese names. Chinese text has `lang="zh-Hans"`, also inside a line. On a phone, headings go down to 36px, 28px and 24px.
The design rule `overused-font` rejects Lato. The owner chose Lato, so `scripts/design.mjs` lets that one value pass.

## Layout

The page is one column, at most 1120px wide, in this order: name, video, introduction, Experience, Projects, Board games, AI, More games, Contact. Without the video, the introduction follows the name.

- A large entry, in Experience or Projects, has the clip on the left and the text on the right. On a phone, the clip is above the text.
- Without a clip, a large entry has two columns of equal width. The left one holds the name, the line, the facts and the lead. The right one holds "Engineering", "Design", the award and the links. On a phone, the right part follows the left part.
- The earlier jobs stand below the large entries of Experience, in two columns, and in one on a phone. They have no clip. A job may have a line and links below its dates.
- Board games start with a note about all of them. The games stand below it in three columns, and in one on a phone.
- AI looks like a large entry, with a chart in the place of the clip.
- More games are a grid with three columns, and two on a phone. A phone is at most 640px wide.
- Sections are 128px apart, large entries 112px. On a phone, the distances are 80px and 72px.

## Clips

- A clip place exists only when it has a video or a still. A game without both shows its text alone, never a gray box.
- Every clip place is 16:9 and has square corners. A video with another shape is cropped to fit.
- A board game has a picture in its clip place, never a video. The picture has its own description. The pictures show only when all board games have one.
- Videos have no sound, repeat, and play only on screen. Nothing else on the page moves.
- The button sits in the lower right corner of the video, in the colors of the page.
- The opening video has captions, so its button stands below the video, at the right.
- With reduced motion, a video waits for its button.

## Chart

- A chart is a title and its bars, in HTML and CSS. Each bar has its name on the left and its value on the right, above the bar.
- The full width is 100%, so a bar with the value 45.4 fills 45.4% of it.
- All bars are in the text color.

## Do's and Don'ts

- Do give each large entry its parts in the same order: clip, name, one line, the facts as a table, the lead in bold, "Engineering" with its points, "Design" with its points, award, links.
- Do give each board game its parts in the same order: picture, name, role, the idea, and what changed after tests with players.
- Do leave out a part that an entry does not have, with its label and its space.
- Do give a group one to three points. Each point starts with its name in bold and a period.
- Do keep all text in `src/data/projects.json`.
- Don't add borders, shadows, icons, drawings or a second accent color.
- Don't invent a claim.
