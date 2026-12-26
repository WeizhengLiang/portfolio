---
version: alpha
name: Rehearsal room
description: A portfolio where the visitor follows one tape line from a rehearsal-room floor to the work they care about.
colors:
  primary: "#14164A"
  night: "#14164A"
  wall: "#FFC2D5"
  floor: "#2B46D6"
  seam: "#2139B6"
  page: "#FFFFFF"
  quiet: "#4D5080"
  link: "#2138C0"
  yellow: "#FFD83D"
  engineering: "#FF8038"
  design: "#57D9B0"
  ai: "#C3A8FF"
  world: "#8FD3FF"
typography:
  name:
    fontFamily: Anybody
    fontSize: 92px
    fontWeight: 900
    lineHeight: 1.05
  heading:
    fontFamily: Anybody
    fontSize: 50px
    fontWeight: 850
    lineHeight: 1.05
  lead:
    fontFamily: Familjen Grotesk
    fontSize: 25px
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: Familjen Grotesk
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.5
components:
  route-card-engineering:
    backgroundColor: "{colors.engineering}"
    textColor: "{colors.night}"
  route-card-ai:
    backgroundColor: "{colors.ai}"
    textColor: "{colors.night}"
  floor-text:
    backgroundColor: "{colors.floor}"
    textColor: "{colors.page}"
---

## Overview

The site is a rehearsal room. A pink wall holds the words. A cobalt floor holds the figure, the props and the tape.
Actors hit tape marks, and games use trigger zones, so a mark always means "something starts here".

One tape line is the focus line. It starts at the figure's feet, splits into three colors, and runs down the chosen page.
The figure walks it while the visitor scrolls. The line is the one bold element. Everything around it stays quiet.

## Colors

- **Route colors** belong to one route each: orange for Engineering, mint for Game design, lilac for AI. Never use one as decoration.
- **World blue** appears only beside mint, for the line that comes down from the world.
- **Yellow** marks the figure and keyboard focus.
- Text on a route color is always night. Text on the floor is always white.
- The dark theme is the same room at night. The values are in `src/styles/global.css`.

## Typography

Anybody is wide and heavy for names, headings and route labels. Familjen Grotesk is for everything a visitor reads.
Paragraphs are at most 50ch wide. Labels use sentence case.

## Layout

The opening page is centered on the figure. A route page is aligned left, with the line in the left gutter.
Below 900px the gutter shrinks to 46px, and columns stack.

## Shapes

Tape has square ends. Corners are square everywhere except the fist-bump key.
A dashed outline means a missing set piece: a placeholder from `src/data/todo.json`.

## Do's and Don'ts

- Do give each design piece the same four parts: the world, the details, where they crossed, what a test changed.
- Do draw props with a light from the upper left, a flat shadow side and an ellipse on the floor.
- Do let motion answer the visitor: a choice moves the tape, a scroll moves the figure.
- Don't add cards with shadows, gradients, labels in capitals, or arrows after links.
- Don't invent a claim. Every claim comes from `src/data/facts.json`. A missing answer becomes a placeholder.
