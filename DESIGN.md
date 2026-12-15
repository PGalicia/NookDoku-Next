---
version: alpha
name: NookDoku (PostHog style, ultramarine + yellow)
description: |
  The library's PostHog style, adapted for NookDoku, a villager-grid puzzle. A playful, friendly system on a warm cream canvas: olive-gray ink (#4d4f46) for body, deep olive-charcoal (#23251d) for headlines, IBM Plex Sans typography, white bordered cards with 4–8px radii sitting flat on cream. The brand's yellow-orange CTA is replaced: the primary action colour is ultramarine (#0140E7, white text) and the accent is a sunny yellow (#FFCC00, ink text) used for the one-answer "double points" marker and other small celebratory moments. No hedgehog mascots (that is PostHog's own brand); decoration comes from the villager pictures the game data supplies.

colors:
  primary: "#0140e7"
  primary-pressed: "#0135c2"
  primary-active: "#002a9c"
  primary-soft: "#e1e8fc"
  on-primary: "#ffffff"
  accent: "#ffcc00"
  accent-pressed: "#e6b800"
  accent-soft: "#fff4c2"
  accent-hover: "#ffe680"
  on-accent: "#23251d"
  ink: "#23251d"
  body: "#4d4f46"
  charcoal: "#33342d"
  mute: "#63655b"
  ash: "#9b9c92"
  stone: "#b6b7af"
  hairline: "#bfc1b7"
  hairline-soft: "#dcdfd2"
  control-border: "#8a8c80"
  on-dark: "#ffffff"
  canvas: "#eeefe9"
  surface-soft: "#e5e7e0"
  surface-card: "#ffffff"
  surface-doc: "#fcfcfa"
  surface-dark: "#23251d"
  link-blue: "#0140e7"
  accent-red: "#cd4239"
  danger: "#a8322b"
  accent-red-soft: "#f7d6d3"
  success: "#23704f"
  accent-green-soft: "#d9eddf"
  accent-blue-soft: "#e1e8fc"
  focus-ring: "#0140e7"

typography:
  display-xl:
    fontFamily: IBM Plex Sans
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: 0
  display-lg:
    fontFamily: IBM Plex Sans
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: -0.6px
  heading-lg:
    fontFamily: IBM Plex Sans
    fontSize: 21px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: -0.5px
  heading-md:
    fontFamily: IBM Plex Sans
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0
  heading-sm:
    fontFamily: IBM Plex Sans
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: 0
    textTransform: uppercase
  heading-sm-mixed:
    fontFamily: IBM Plex Sans
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.56
    letterSpacing: 0
  body-md:
    fontFamily: IBM Plex Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  body-strong:
    fontFamily: IBM Plex Sans
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: 0
  body-sm:
    fontFamily: IBM Plex Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0
  body-xs:
    fontFamily: IBM Plex Sans
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.43
    letterSpacing: 0
  caption-sm:
    fontFamily: IBM Plex Sans
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: 0
  caption-xs:
    fontFamily: IBM Plex Sans
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: 0
    textTransform: uppercase
  utility-xs:
    fontFamily: IBM Plex Sans
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: 0.04em
    textTransform: uppercase
  button-md:
    fontFamily: IBM Plex Sans
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: 0

rounded:
  none: 0px
  xs: 2px
  sm: 4px
  md: 6px
  lg: 8px
  full: 9999px

spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
  section: 48px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: 8px 16px
    height: 40px
  button-primary-pressed:
    backgroundColor: "{colors.primary-pressed}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    border: 1px solid {colors.control-border}
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: 8px 16px
    height: 40px
  button-tertiary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: 8px 12px
  button-disabled:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.mute}"
    rounded: "{rounded.md}"
  text-input:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    border: 1px solid {colors.control-border}
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 8px 12px
    height: 44px
  product-card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    border: 1px solid {colors.hairline}
    rounded: "{rounded.lg}"
    padding: 24px
  badge-double:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    border: 1px solid {colors.ink}
    typography: "{typography.caption-xs}"
    rounded: "{rounded.full}"
    padding: 2px 6px
  banner-tip-blue:
    backgroundColor: "{colors.accent-blue-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 12px 16px
  banner-tip-red:
    backgroundColor: "{colors.accent-red-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 12px 16px
  banner-tip-green:
    backgroundColor: "{colors.accent-green-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 12px 16px
  primary-nav:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    height: 56px
  footer-section:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.mute}"
    typography: "{typography.caption-sm}"
---

## Overview

This is the library's PostHog style with its accent swapped for NookDoku. The page runs on the warm cream canvas (`{colors.canvas}` — `#eeefe9`), never white. Cards are white (`{colors.surface-card}`) with a thin olive hairline (`{colors.hairline}`) and sit flat on the cream: no drop shadows on cards. Type is IBM Plex Sans throughout, olive-gray (`{colors.body}`) for paragraphs and deep olive-charcoal (`{colors.ink}`) for headings and labels. Hierarchy comes from weight more than size.

The feel is playful and friendly, like a sketchbook: generous rounding on chips, cheerful yellow moments, plain-spoken copy. In PostHog the hand-drawn hedgehogs carry the personality; NookDoku does not use them (they are PostHog's brand). The villager pictures from the game data are the only illustrations.

**Key characteristics:**
- Warm cream canvas end to end; white bordered cards on top.
- One saturated action colour: **ultramarine** `{colors.primary}` (`#0140E7`) with white text. Every primary action (New game, Play again, Retry) uses it, and it is the focus-ring colour.
- One accent: **yellow** `{colors.accent}` (`#FFCC00`) with ink text. It marks the high-stakes "only one villager fits — double points" cells and the final-score moment. It is never a button fill and never carries white text.
- IBM Plex Sans 400 / 500 / 600 / 700.
- 6px radius for controls, 8px for cards and the grid, fully rounded for chips and badges.

## Colors

### Brand & Accent
- **Ultramarine** (`{colors.primary}` — `#0140E7`): primary buttons, links, focus ring, selected option in the search list (as a soft tint `{colors.primary-soft}` with an ultramarine edge). White text on it is 7.3:1.
- **Ultramarine pressed** (`{colors.primary-pressed}` — `#0135C2`) and **active** (`{colors.primary-active}` — `#002A9C`): hover and pressed steps. Derived darker steps; the base hue is unchanged.
- **Ultramarine soft** (`{colors.primary-soft}` — `#E1E8FC`): selected / active option fill, info banners.
- **Yellow** (`{colors.accent}` — `#FFCC00`): the double-points badge and star, the game-over score card stripe. Text on yellow is always `{colors.ink}` (10.2:1). Because yellow on cream is only 1.3:1, a yellow shape always carries a 1px `{colors.ink}` border when it must be seen as a shape.
- **Yellow soft** (`{colors.accent-soft}` — `#FFF4C2`): background of the one-answer cell, so it reads apart before it is opened.

### Surface
- **Canvas** `#eeefe9`, **Soft surface** `#e5e7e0` (locked cells, disabled buttons, skeletons), **Card** `#ffffff`, **Doc** `#fcfcfa`, **Dark** `#23251d` (name bar on answered cells).
- **Hairline** `#bfc1b7`: card borders and grid lines. **Hairline soft** `#dcdfd2`: in-card dividers.
- **Control border** `#8a8c80` (added): borders of inputs and secondary buttons, 3.4:1 against white (controls with this border sit on white cards or dialogs).

### Text
- **Ink** `#23251d`: headings, labels, button text on light.
- **Body** `#4d4f46`: paragraphs.
- **Mute** `#63655b`: meta text, captions, footer. (Darkened from PostHog's `#6c6e63`; see Contrast.)
- **Ash** / **Stone**: decorative only (pips that are used up, hatching); never text.

### Semantic
- **Danger** `#a8322b` (text) on **Red soft** `#f7d6d3`: wrong-guess message, error state.
- **Success** `#23704f` (text) on **Green soft** `#d9eddf`: correct-answer and game-over messages.

### Contrast (checked 2026-12-13)
| Pair | Ratio | Result |
|---|---|---|
| white on primary `#0140E7` | 7.3:1 | pass |
| primary on canvas | 6.3:1 | pass (links on cream) |
| primary on white | 7.3:1 | pass |
| ink on accent `#FFCC00` | 10.2:1 | pass |
| ink on accent-soft | 15:1 | pass |
| body on canvas | 7.4:1 | pass |
| mute `#63655b` on canvas | 5.1:1 | pass |
| mute `#63655b` on soft surface | 4.7:1 | pass |
| PostHog mute `#6c6e63` on canvas | 4.49:1 | **fail → darkened to `#63655b`** |
| danger `#a8322b` on red soft | 4.8:1 | pass (PostHog `#cd4239` was 3.4:1, kept only as a non-text icon colour) |
| success `#23704f` on green soft | 4.9:1 | pass (PostHog `#2c8c66` was 4.2:1 on white) |
| white on surface-dark | 15.6:1 | pass |
| control border `#8a8c80` on white | 3.4:1 | pass (3:1 for control borders) |
| yellow on canvas | 1.3:1 | non-text; always paired with an ink border or ink text |

Changes made for contrast: mute darkened; danger and success text steps added; control-border added for inputs. The primary `#0140E7` and accent `#FFCC00` are unchanged.

## Typography

**IBM Plex Sans** (Google Fonts, open source), weights 400/500/600/700, loaded with `next/font`. No second family; numbers use `tabular-nums`.

| Token | Size | Weight | Use |
|---|---|---|---|
| `display-lg` | 24px (28px ≥ 640px) | 700 | Final score figure, page wordmark |
| `heading-md` | 20px | 700 | Dialog titles |
| `heading-sm-mixed` | 18px | 600 | Section titles inside dialogs |
| `body-md` | 16px | 400 | Body copy, inputs (always 16px on phones) |
| `body-strong` | 16px | 600 | Category names on the grid, villager names in the list |
| `body-xs` | 14px | 500 | Secondary text, buttons |
| `caption-sm` | 13px | 500 | Meta lines, footer |
| `utility-xs` | 12px | 700, uppercase | Eyebrows: "SPECIES", "PERSONALITY", "SCORE" |

Uppercase only for eyebrows and badges.

## Layout

- Spacing scale 4 / 8 / 12 / 16 / 24 / 32 / 48. Base unit 8px.
- Content width: one centred column, max 1120px. At desktop the board's left edge (its row headings) lines up with the wordmark in the header. At ≥ 1024px the board sits left and a 320px side panel (score, game-over card, "Reading the board" legend, "Your record") sits right. Below 1024px everything is one column with the score strip above the board.
- The grid is a 4×4 layout: an empty corner, three column headings, and three rows of (row heading + three cells). The 3×3 cells sit in one white card with hairline dividers and an 8px outer radius.

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| 0 | none | canvas blocks |
| 1 | 1px `{colors.hairline}` | cards, the grid, side panel |
| 2 | `0 12px 32px rgb(35 37 29 / 0.18)` | dialogs only (app addition: a dialog must lift off the dimmed page) |

Cards never get shadows.

## Shapes

| Token | Value | Use |
|---|---|---|
| sm | 4px | inline chips in text |
| md | 6px | buttons, inputs, list options |
| lg | 8px | cards, the grid, dialogs, villager pictures |
| full | 9999px | badges, chance pips |

## Components

### Buttons
- **button-primary**: ultramarine fill, white text, 40px tall (44px on phones), 6px radius. Hover `primary-pressed`, active `primary-active`. One per region.
- **button-secondary**: white fill, ink text, 1px control-border. Hover fill `surface-soft`.
- **button-tertiary / icon button**: transparent, ink text; hover `surface-soft`. Icon-only buttons have an `aria-label` and a `title` tooltip.
- **disabled**: `surface-soft` fill, `mute` text, `cursor: not-allowed`.
- **focus-visible** for everything: 2px ultramarine outline, 2px offset.

### Text input / search
White, 1px control-border, 6px radius, 44px tall, 16px text, magnifier icon at left in mute. Focus: 2px ultramarine outline.

### Cards
White, 1px hairline, 8px radius, 16–24px padding.

### Banners (callouts)
Soft fill (blue / red / green soft), ink text, 6px radius, 12px 16px padding, a small icon at left in the matching strong colour. Used for the wrong-guess message (red), correct/game-over (green) and tips (blue).

### Badges
- **badge-double** (yellow): yellow fill, 1px ink border, ink text, uppercase 12px, full radius: "2×". Marks cells where only one villager fits.
- **eyebrow**: `utility-xs` in mute, no fill.

### Grid cell (added 2026-12-13 for the game board, not yet confirmed)
A square `<button>` inside the grid card. States:
- **Open**: white. Bottom: three chance pips (filled ink = left, hollow stone = used). Hover: `primary-soft` fill. Focus: ultramarine ring inset.
- **Open, one answer**: `accent-soft` fill (hover: `accent-hover` `#ffe680`) and a `badge-double` "2×" with a star in the top-left corner. Its label says "only one villager fits, double points".
- **Answered**: the villager picture fills the cell on white; a dark (`surface-dark`) name bar along the bottom with white text; points earned in a small dark chip top-right ("+30").
- **Out of chances**: `surface-soft` fill, lock icon, "Out of chances" in mute.
- **No villager fits**: `surface-soft` with diagonal hatching in `hairline-soft`, lock icon, "Nobody fits".
- Answered / locked cells stay focusable (`aria-disabled="true"`) so their label can be read; clicking them does nothing.

### Category heading (added 2026-12-13 for the game board, not yet confirmed)
Eyebrow (`utility-xs`, mute: SPECIES / GAME / PERSONALITY / GENDER) above the category name in `body-strong` ink. Centred above columns, right-aligned beside rows on desktop, centred on phones. Wraps; never truncates.

### Chance pips (added 2026-12-13, not yet confirmed)
Three 8px dots, full radius. Left: ink fill. Used: 1.5px stone outline. Always paired with text ("2 chances left") in the dialog; in the grid the cell's accessible name carries the words.

### Villager picture (added 2026-12-13, not yet confirmed)
Square, `object-fit: contain` on white, 8px radius. When a picture fails to load (about a dozen URLs in the data are broken), it is swapped for a neutral silhouette (`/villager-missing.svg`: a `stone` figure with a white question mark, no background tile) that fills the square like a real picture, keeping the same alt text. The answered cell still shows the name bar, so the villager stays identifiable.

### Dialog (added 2026-12-13, not yet confirmed)
Native `<dialog>` opened with `showModal()`. White, 8px radius, 1px hairline, level-2 shadow, backdrop `rgb(35 37 29 / 0.45)`. Every dialog has the same header: eyebrow (`utility-xs`, mute) + `heading-md` title, vertically centred against a 44px icon close button at the right, then a `hairline-soft` rule. Max width 520px on desktop. Esc closes, focus returns to the opener. On phones: the pick dialog docks to the top (8px gutters); How to play and Stats are edge-to-edge full-height sheets with no radius or border.

### Search list / combobox (added 2026-12-13, not yet confirmed)
`role=listbox` under the search input, inside the dialog. Rows 44px, villager name in `body-strong` with the typed part underlined. Active row: `primary-soft` fill with a 3px ultramarine left edge. A live-region line says how many villagers match.

### Score strip / stat tiles (added 2026-12-13, not yet confirmed)
- **Score strip:** one white card split in two: SCORE (ultramarine `display-lg` tabular figure, the screen's one brand-colour number) and SQUARES OPEN ("6 of 9", ink). Eyebrow labels sit under the figures. While the game is dealt the figures are `hairline-soft` placeholder bars. At game over the strip is replaced by the game-over card, so the final score appears once.
- **Skeleton:** board-shaped placeholders in `hairline` (visible on cream), pulsing only when motion is allowed.
- **Stat tiles (stats dialog):** three equal white cards, figure (20–24px, 700, tabular, never wraps) over a 13px mute label. Below 400px they stack as label/value rows.
- **Record card (side panel):** `surface-doc` card with eyebrow "YOUR RECORD" and label/value rows divided by `hairline-soft`; values right-aligned, tabular, never wrap, so counts in the millions fit.

### Game-over card (added 2026-12-13, not yet confirmed)
White card with a 6px yellow stripe on top (the accent's one large moment), eyebrow "GAME OVER", "Final score" (16px/600) with the figure at 28px/700, "7 of 9 squares answered", a "New top score" yellow pill when earned, and the primary "Play again" button: beside the text on phones and tablets, full width under it in the 320px desktop side panel.

### Legend "Reading the board" (added 2026-12-13, not yet confirmed)
Quiet, no card: eyebrow and three rows (pips, 2× badge, lock) straight on the canvas, so it never competes with the score card. Icons sit in a 44px column aligned to the first text line.

### Hint controls (added 2026-12-13, not yet confirmed)
A `doc`-surface panel in the pick dialog: bulb icon (ultramarine), "Hints" title and "each costs 1 chance". Hints not yet available are disabled secondary buttons with a one-line reason under them. A used hint is replaced by a green-soft chip with a check ("Possible villagers shown"), so used and unavailable never look alike. Hint pictures sit in a 4–5 column grid of small white tiles; the name hint adds the masked name ("A--") under each.

### Feedback message (added 2026-12-13, not yet confirmed)
Under the board, aligned with the grid's left edge (not the row headings), in a `role=status` region: green-soft banner with a check icon after a correct answer, blue-soft with a lock icon when a square runs out of chances. Clears after 8 seconds. Wrong guesses are told inside the pick dialog (red-soft banner, `role=alert`).

### Navigation
**primary-nav**: cream, 56px, wordmark at left ("NookDoku" in 20px/700 ink with a small ultramarine 3×3 tile glyph), action cluster at right: How to play, Stats (tertiary icon+label buttons), New game (primary).

### Footer
Cream, `caption-sm` in mute, centred, links in ultramarine underlined: © Patrick Galicia · Buy Me A Coffee · Data and images from Nookipedia.

## App additions

Decisions where the marketing style meets app needs:
- **One brand moment:** the final score on the game-over card may use the yellow stripe and display weight. Nothing else is louder than the grid.
- **Danger colour:** PostHog's red `#cd4239` fails as text on its soft fill; text uses `danger #a8322b`.
- **Borders:** hairlines inside the grid card and lists are fine (dense game board).
- **Dialog shadow:** the only shadow in the system, so a modal reads above the dimmed page.
- **Primary is ultramarine, not yellow:** the user asked for ultramarine actions and yellow accent; yellow is never a button fill.
- **Touch:** every control is at least 44px tall on phones.

## On phones

Taken from phone screenshots kept outside the repo, because they are third-party content (Immaculate Grid: `immaculate-grid-filled-phone.png`, `immaculate-search-results-phone.png`, `immaculate-search-used-player-phone.png`; Wordle: `wordle-board-phone.png`, `wordle-howto-phone.png`). Layout and behaviour only; their palettes, logos and copy are not used.

- **Header:** one row. Wordmark at left; at right, icon buttons for How to play (?) and Stats (bar chart), then New game. Below 640px the help and stats buttons show icons only (with `aria-label` and tooltip) and New game keeps its word, like Wordle's top bar of icons. No hamburger menu: there are only three actions.
- **Score strip:** directly under the header, full width, one row: Score · Squares open. The top score lives in the "Your record" card below the board and in Stats. Immaculate puts "Guesses left" in big type below the grid; NookDoku's running score is always visible above the grid instead, because the brief requires it.
- **Grid:** fills the width minus 16px gutters. Same 4×4 structure as Immaculate: column headings on top, row headings in a narrow left column (about 22% of width), square cells. Category names wrap to two or three lines (e.g. "Happy Home Designer") rather than truncating; eyebrows stay one word.
- **Filled cell:** like Immaculate's filled square: picture fills the square, name on a dark bar at the bottom (truncates with an ellipsis only if the name is longer than the bar; full name stays in the button label), points chip top-right.
- **Pick dialog:** like Immaculate's search popup, it docks to the **top** of the screen on phones (full width minus 8px, max 80dvh) so the on-screen keyboard never covers the input. The search input comes first and gets focus; results list below it, 44px rows, each row is the name only (Immaculate's quiet meta line is left out on purpose: a villager's species or personality would give the answer away). Used villagers are left out of the results (Immaculate shows them in red; NookDoku hides them, as the brief says). The category title and chances sit above the input in a compact header. Hints follow the results.
- **How to play:** an edge-to-edge, full-height sheet on phones like Wordle's How To Play: title, one-line summary, short bullets, then worked examples drawn with real mini cells (normal, double points, locked), then scoring. Close button top right.
- **Stats:** the same sheet treatment: four stat tiles in a 2×2 grid, then the top-10 villagers list.
- **Text sizes:** body 16px, inputs 16px, meta 13px minimum, cell labels 13–14px.
- **Footer:** stacks to two lines, centred.

## Do's and Don'ts

### Do
- Use the cream canvas as the page; white cards on it.
- Use ultramarine for the one primary action per region and for focus.
- Use yellow only for the double-points marker and the game-over highlight, always with ink text or an ink border.
- Say states in words as well as colour ("Wrong — 2 chances left", "Out of chances").

### Don't
- Don't put shadows on cards.
- Don't use yellow as a button or with white text.
- Don't add a second saturated colour beyond ultramarine and yellow (danger and success appear only in messages).
- Don't use the hedgehog mascots or any Nintendo artwork beyond the villager pictures.
- Don't truncate category names.

## Responsive Behavior

| Name | Width | Changes |
|---|---|---|
| desktop | ≥ 1024px | Board + 320px side panel |
| tablet | 640–1023px | One column, score strip on top, header buttons show labels |
| phone | < 640px | One column, icon-only help/stats, dialogs dock to top / full height |

Touch targets: 44px minimum on phones. Hover effects only under `(hover: hover)`. Motion 150–200ms ease-out on opacity/transform only; none under `prefers-reduced-motion`.

## Exceptions

Approved departures from the rules above. Each applies only where it says.
