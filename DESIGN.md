# Design system

Everything here is a token at the top of `public/style.css`. If a value isn't listed, don't use it.

## Rules

1. **A border means you can press it.** Cards and quiet buttons have one. Nothing else does.
2. **One accent.** Blue marks what is current, linked or measured. Gold appears only in the drawings and the sun.
3. **One main button per page:** the email. The home page's opening button leads to it.
4. **One text layout.** `.split` puts the heading on the left and the content on the right.
5. **Say it once.** A number, link or label that appears elsewhere on the page is removed.

## Space

| Token | Size | Use |
|---|---|---|
| `--s1` | 4 | Title to its text |
| `--s2` | 8 | Icon to label, list items |
| `--s3` | 12 | Between buttons |
| `--s4` | 16 | Heading to content, phone margins |
| `--s5` | 24 | Columns, card padding, page margins |
| `--s6` | 32 | Above and below a section |
| `--s7` | 48 | Height of buttons and other targets |

## Type

Figtree, in two weights: 400 to read, 600 to lead.

| Token | Size/line | On phones | Use |
|---|---|---|---|
| `--display` | 48/52 | 36/40 | Page title, main result |
| `--heading` | 28/36 | 24/32 | Section heading, number on a card |
| `--title` | 20/28 | same | Card title, opening text |
| `--body` | 16/24 | same | Everything else |
| `--small` | 14/20 | same | Dates and time only |

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#fff` | `#1b1a1f` | Page |
| `--raised` | `#fff` | `#27252c` | Pop-ups |
| `--tint` | `#f3f4f6` | `#2a282f` | Quiet button, hovered |
| `--line` | `#d9dce1` | `#45414c` | Borders and dividers |
| `--ink` | `#1a1b1f` | `#f3eee8` | Text, main button |
| `--soft` | `#5a5e66` | `#b0abb5` | Dates, places you are not |
| `--accent` | `#2f5c88` | `#9cc0e2` | Links, numbers, current item, focus |

All text has at least 5.9:1 contrast.

## Shape and elevation

- **Corners:** 16 for cards and pop-ups, full for buttons.
- **Flat:** the default. **`--lift`:** a card under the pointer. **`--float`:** a pop-up.

## States

| State | Button | Card | Link |
|---|---|---|---|
| Hover | Lighter fill | Dark border, `--lift`, arrow moves 4 | Underline, arrow moves 4 |
| Pressed | 98% size | 99% size | None |
| Focus | 2px accent ring, 4 away | Same, around the whole card | Same |
| Done | "Copy" becomes "Copied" for 2 seconds, or "Selected" if the browser refuses | None | None |

Changes take 0.16s (`--quick`) or 0.32s (`--calm`). The drawings and the sky switch have their own timing.

## Icons

20 by 20 grid, 1.5 line, round ends, no fill, text colour.

| Icon | Always means |
|---|---|
| Arrow | Goes to another page |
| Plus | Opens a pop-up here |
| Cross | Closes |
| Two squares, then a tick | Copies, then copied |

Drawings are pictures, not icons. They never carry a meaning the text doesn't.
