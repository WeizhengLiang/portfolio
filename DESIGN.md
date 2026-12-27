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
  line: "#B8B8B8"
  night-text: "#EEEEEE"
  night-page: "#111111"
  night-soft: "#A6A6A6"
  night-link: "#8AB4FF"
  night-box: "#303030"
  night-line: "#4A4A4A"
typography:
  name:
    fontFamily: Lato
    fontSize: 60px
    fontWeight: 700
    lineHeight: 1.15
  heading:
    fontFamily: Lato
    fontSize: 34px
    fontWeight: 700
    lineHeight: 1.15
  low-heading:
    fontFamily: Lato
    fontSize: 26px
    fontWeight: 700
    lineHeight: 1.15
  entry:
    fontFamily: Lato
    fontSize: 34px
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
  band:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.page}"
    typography: "{typography.heading}"
    padding: 16px
  low-band:
    backgroundColor: "{colors.box}"
    textColor: "{colors.primary}"
    typography: "{typography.low-heading}"
    padding: 10px
  frame:
    backgroundColor: "{colors.page}"
    padding: 40px
  facts:
    textColor: "{colors.soft}"
    typography: "{typography.body}"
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
On the way down, they always see which section they are in and which skill it shows, and look at one thing at a time.
The games are the only color on the page. Everything else is text, space, black or gray bands, and thin gray lines.

## Colors

- Black text on white. In dark mode, light text on near black. The theme follows the visitor's system.
- A black band has white text. In dark mode, the colors change places: the band is light and its text is dark.
- **Link** is the one color. Only links and the keyboard focus use it. In a black band, both have the color of the text there.
- **Soft** is a quieter text color. Only the facts and the labels "Engineering" and "Design" of a large entry, and the role and the change of a board game, use it.
- **Box** fills only the lower bands and the empty part of a chart bar.
- **Line** is only for the frames and for the lines between the earlier jobs.

## Typography

Lato is the only typeface, in regular and bold. Size and weight show the order of importance. Color never does, except for the soft text and the two levels of bands.
The system font shows the Chinese names. Chinese text has `lang="zh-Hans"`, also inside a line. On a phone, the name of the page goes down to 36px, the titles in the bands to 26px and 22px, and the names of large entries to 27px.
The design rule `overused-font` rejects Lato. The owner chose Lato, so `scripts/design.mjs` lets that one value pass.

## Layout

The page is one column, at most 1120px wide, in this order: name, video, introduction, Experience, Projects, AI, Board games, More games, Contact. Without the video, the introduction follows the name. Only the bands are as wide as the window. A phone is at most 640px wide.

- A large entry, in Experience, Projects or AI, starts with its name, its line and its facts. Below them, the clip is on the left and the text on the right. On a phone, the clip is above the text.
- The facts are one line with ` · ` between them, without their labels. When the line breaks, the dot stays at its end, so no line starts with a dot.
- Without a clip, the lead of a large entry is as wide as the frame. "Engineering" and "Design" stand below it in two columns of equal width, and below each other on a phone. One group alone keeps the left column. The award and the links follow.
- The earlier jobs stand below the large entries of Experience, as a list with a thin line between them. The place and the dates stand at the right, and on a phone below the role. A job has no clip and no frame. It may have a line and links at its end.
- Board games start with a note about all of them. The games stand below it in three columns, and in one on a phone.
- AI starts with its large entries. The frame with the chart follows. It has the chart on the left and the text on the right. On a phone, the chart is above the text.
- More games are a grid with three columns, and two on a phone.
- The content of a section starts 56px below its band and ends 112px above the next one. Large entries are 64px apart. On a phone, the distances are 32px, 72px and 40px.

## Bands

- Each section starts with a band. It holds the title and, beside it, one line on the skill that the section shows. On a phone, the line stands below the title. The introduction has no band.
- The bands show the priority. Experience, Projects and AI have a black band. Board games and More games have a lower band in the color `box`, with a smaller title.
- Contact is a black band that ends the page. It holds the links in the place of the line.
- A band stays at the top of the window while its section is on screen. Then the band of the next section takes its place.
- A link to a section puts its band at the top of the window. The keyboard focus always stops below the band. When a band gets higher, raise `--clear` in `src/styles/global.css` too.

## Frames

- Each large entry, and the chart of AI with its text, stands in its own frame: a line of 1px on all four sides, with square corners.
- A frame has 40px of space inside, 32px in a window up to 1000px wide, and 20px on a phone.
- Nothing else has a frame, and no frame stands inside another one.

## Clips

- A clip place exists only when it has a video or a still. A game without both shows its text alone, never a gray box.
- Every clip place is 16:9 and has square corners. A video with another shape is cropped to fit.
- A board game has a picture in its clip place, never a video. The picture has its own description. The pictures show only when all board games have one.
- Videos have no sound, repeat, and play only on screen. Nothing else on the page moves.
- At most one video plays at a time: the one that the visitor started with its button, else the one under the pointer, else the one nearest to the middle of the window.
- A video that the visitor paused stays paused. While it is the one whose turn it is, no other video starts in its place.
- The button sits in the lower right corner of the video, in the colors of the page.
- The opening video has captions, so its button stands below the video, at the right.
- With reduced motion, a video waits for its button, also when it comes back to the screen.

## Chart

- A chart is a title and its bars, in HTML and CSS. Each bar has its name on the left and its value on the right, above the bar.
- The full width is 100%, so a bar with the value 45.4 fills 45.4% of it.
- All bars are in the text color.

## Do's and Don'ts

- Do give each large entry its parts in the same order: name, one line, the facts, clip, the lead in bold, "Engineering" with its points, "Design" with its points, award, links.
- Do give each board game its parts in the same order: picture, name, role, the idea, and what changed after tests with players.
- Do leave out a part that an entry does not have, with its label and its space.
- Do give a group one to three points. Each point starts with its name in bold and a period.
- Do keep all text in `src/data/projects.json`.
- Don't add shadows, icons, drawings, a second accent color, or lines other than the frames and the lines between the earlier jobs.
- Don't invent a claim.
