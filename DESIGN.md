---
version: alpha
name: Clear page
description: A one-page portfolio in black on white, where only the gameplay videos move.
colors:
  primary: "#000000"
  page: "#FFFFFF"
  link: "#0645C8"
  box: "#E2E2E2"
  night-text: "#EEEEEE"
  night-page: "#111111"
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
  project:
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
  empty-clip:
    backgroundColor: "{colors.box}"
    textColor: "{colors.primary}"
---

## Overview

A visitor learns within ten seconds who Weizheng is, what they build and which games prove it.
The games are the only color on the page. Everything else is text and space.

## Colors

- Black text on white. In dark mode, light text on near black. The theme follows the visitor's system.
- **Link** is the one color. Only links and the keyboard focus use it.
- **Box** fills a clip place that has no video and no still.

## Typography

Lato is the only typeface, in regular and bold. Size and weight show the order of importance, never color.
The system font shows the Chinese name. On a phone, headings go down to 36px, 28px and 24px.
The design rule `overused-font` rejects Lato. The owner chose Lato, so `scripts/design.mjs` lets that one value pass.

## Layout

The page is one column, at most 1120px wide, in this order: name, video, introduction, four main projects, more games, contact.

- A main project has the clip on the left and the text on the right. On a phone, the clip is above the text.
- More games are a grid with four columns, and two on a phone. A phone is at most 640px wide.
- Sections are 128px apart, main projects 112px. On a phone, the distances are 80px and 72px.

## Clips

- Every clip place is 16:9 and has square corners. A video with another shape is cropped to fit.
- Videos have no sound, repeat, and play only on screen. Nothing else on the page moves.
- The button sits in the lower right corner of the video, in the colors of the page.
- With reduced motion, a video waits for its button.

## Do's and Don'ts

- Do give each main project the same parts in the same order: clip, name, one line, Role, Team, Made with, "What I did" with three points, award, links.
- Do keep all text in `src/data/projects.json`.
- Don't add borders, shadows, icons, drawings or a second accent color.
- Don't invent a claim.
