# Nomina — design notes

## Brand tokens

| Token        | Value     | Use                                                        |
|--------------|-----------|------------------------------------------------------------|
| `--navy`     | `#03263a` | Primary field colour, headings and body text on white      |
| `--brass`    | `#86744f` | The ornament, theme numerals, active states, closing band  |
| `--white`    | `#ffffff` | Page background, text on navy                              |
| `--black`    | `#000000` | Footer                                                     |

Brass on white reaches roughly 4.5:1, so it is used for large numerals, rules and
buttons with bold text — not for small body copy. Brass on navy is used only for the
ornament and large numerals.

## Typography

One family: Helvetica Neue / Helvetica (Arial as the fallback on Windows).
Hierarchy comes from size and weight, not from extra typefaces.

- Display: `clamp(64px, 12vw, 184px)`, weight 700, tracking −0.045em, leading 0.9
- H2: `clamp(34px, 4.6vw, 60px)`, weight 700, tracking −0.03em
- Index titles: `clamp(24px, 3vw, 40px)`, weight 500
- Body: 18px / 1.55, max ~68 characters per line
- Everything in sentence case. No uppercase eyebrow labels.

## Layout

Swiss, left-aligned 12-column grid. Content is separated by solid colour fields
(navy → white → navy → brass → black) instead of boxes and shadows.

```
┌──────────────────────────────────────────────┐
│ ◈ Nomina        About Themes Insights Contact EN|ID │  navy
│                                               │
│ Knowledge                              ╱◈╲    │  ornament (brass),
│ for all                               ◈ ◈ ◈   │  cropped off the right edge
│ Nomina combines interdisciplinary…     ╲◈╱    │
├──────────────────────────────────────────────┤
│ We work with scholars, practitioners…        │  white
│ Research   Dialogue   Discourse analysis     │
├──────────────────────────────────────────────┤
│ 1  Islamic Thought, Ethics, and Local…    +  │  the theme index:
│ 2  Education, Critical Literacy and Youth +  │  large typographic rows,
│ …                                            │  expand on click
└──────────────────────────────────────────────┘
```

## Principles

1. The ornament is the one memorable element. It appears large, cropped and in brass
   on the hero; everywhere else it stays small (logo, favicon).
2. The six themes are numbered because Nomina numbers them; the numerals carry the
   brass colour and match the size of the titles.
3. One motion moment: the ornament turns into place on page load. Everything else moves
   only when the visitor acts (accordion, menu). `prefers-reduced-motion` disables it.
4. No cards, no gradients, no drop shadows.
