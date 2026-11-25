---
name: Oswald House Sports
description: The sports meet system for Oswald House, warm, orange and welcoming.
colors:
  pavilion-orange: "#ea580c"
  pavilion-orange-deep: "#c54a0a"
  pavilion-orange-tint: "#f9ede6"
  mist-page: "#f8f7f5"
  mist-card: "#ffffff"
  mist-muted: "#f3f1ee"
  mist-border: "#e8e4df"
  graphite: "#16130f"
  graphite-muted: "#5f5a54"
  graphite-subtle: "#706b64"
  night-page: "#0e0d0b"
  night-card: "#171512"
  night-muted: "#211e1a"
  night-border: "#2e2a25"
  leslie-blue: "#2563eb"
  nicholas-green: "#16a34a"
  status-success: "#047857"
  status-success-tint: "#ecfdf5"
  status-warning: "#b45309"
  status-warning-tint: "#fffbeb"
  status-danger: "#b91c1c"
  status-danger-tint: "#fef2f2"
typography:
  display:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.45
    letterSpacing: "0.05em"
  numeral:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.33
    fontFeature: "\"tnum\""
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.pavilion-orange-deep}"
    textColor: "{colors.mist-card}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  button-outline:
    backgroundColor: "{colors.mist-card}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  button-outline-hover:
    backgroundColor: "{colors.mist-muted}"
  button-ghost:
    textColor: "{colors.graphite-muted}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  button-ghost-hover:
    backgroundColor: "{colors.mist-muted}"
    textColor: "{colors.graphite}"
  card:
    backgroundColor: "{colors.mist-card}"
    rounded: "{rounded.lg}"
    padding: "20px"
  input:
    backgroundColor: "{colors.mist-card}"
    textColor: "{colors.graphite}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  badge-accent:
    backgroundColor: "{colors.pavilion-orange-tint}"
    textColor: "{colors.pavilion-orange-deep}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  nav-item:
    textColor: "{colors.graphite-muted}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  nav-item-active:
    backgroundColor: "{colors.pavilion-orange-tint}"
    textColor: "{colors.pavilion-orange-deep}"
---

# Design System: Oswald House Sports

## Overview

**Creative North Star: "The Orange Pavilion"**

The Orange Pavilion is the house tent at the sports ground: a clean, sheltered space where the team gathers, with Oswald orange running through it as the warm, confident thread. The interface stays quiet so the house colour can mean something. Orange marks where you act and who you are; everything else is soft mist and graphite.

The system is friendly and warm, made for teachers and students alike, and used as much on a phone in the sun as on a laptop at school. Layouts follow a familiar dashboard shape (grouped sidebar, a "Needs you" task list, two-column cards, big numbers with small units, status pills) so nobody has to learn the tool on meet day. Warmth comes from soft rounded shapes, gentle orange tints and generous spacing, not from decoration.

The public landing page is where the pavilion shows off: large display type, the house name with an orange gradient, floating stat chips, and scroll-in motion. The signed-in app is the working tent: calmer, denser and consistent.

**Key Characteristics:**
- Mist-and-graphite neutrals with Pavilion Orange as the single action colour
- Soft, rounded shapes (8px controls, 12px cards, 16px landing cards)
- Soft lifted cards: every card carries a gentle, diffuse lift
- Big tabular numerals with small muted units for points, counts and progress
- Every crest-driven colour is adjusted to stay readable in sunlight
- Full light and dark themes from the same tokens

## Colors

A warm mist-and-graphite base (neutrals lean faintly toward sand) with one warm voice: Pavilion Orange.

### Primary
- **Pavilion Orange** (#ea580c): Oswald's house colour. The house crest, house badges, standings bars for Oswald, and the action colour in dark mode (with graphite text on it).
- **Pavilion Orange Deep** (#c54a0a): The light-mode action colour: primary buttons, links, active navigation, focus rings, progress bars, the scroll progress bar. It's Pavilion Orange darkened just enough for white text to reach 4.5:1.
- **Pavilion Orange Tint** (#f9ede6): The soft wash behind the active nav item, count chips and accent badges. Defined as 10% of the action colour mixed into white (16% into night card in dark mode).

### Secondary
- **Leslie Blue** (#2563eb) and **Nicholas Green** (#16a34a): Rival houses' colours. Used only to identify those houses in results, standings and history, never as UI accents.

### Neutral
- **Mist Page** (#f8f7f5): The app background behind cards.
- **Mist Card** (#ffffff): Cards, dialogs, sidebar, top bar.
- **Mist Muted** (#f3f1ee): Hover fills, avatar circles, empty progress tracks, info tiles.
- **Mist Border** (#e8e4df): Card outlines, table row dividers, input strokes.
- **Graphite** (#16130f): Headings and primary text.
- **Graphite Muted** (#5f5a54): Secondary text, table headers, inactive navigation.
- **Graphite Subtle** (#706b64): Hints, placeholders, section labels, timestamps. Still ≥4.5:1 on card, page and muted surfaces.
- **Night Page / Card / Muted / Border** (#0e0d0b / #171512 / #211e1a / #2e2a25): The same roles in dark mode.

### Status
- **Success** (#047857 on #ecfdf5), **Warning** (#b45309 on #fffbeb), **Danger** (#b91c1c on #fef2f2): Status pills (Completed, Not signed in yet, Live) and inline validation. Always text on its own tint.

### Named Rules
**The One Voice Rule.** Pavilion Orange is the only accent. Status colours report state; rival house colours identify houses; neither is used to decorate.

**The Readable Crest Rule.** When the action colour comes from an uploaded crest, it is darkened (light mode) or lightened (dark mode) until text on it reaches 4.5:1. Never use a crest colour raw on buttons or text.

## Typography

**Display Font:** Geist (with ui-sans-serif, system-ui)
**Body Font:** Geist
**Label/Mono Font:** Geist Mono is loaded but unused in the UI.

**Character:** One friendly, modern sans for everything. Hierarchy comes from size and weight, not from mixing families.

### Hierarchy
- **Display** (600, 4.5rem / 72px, line-height 1.05, -0.025em): Landing hero only ("Oswald House / Sports Meet 2026"). Scales down to 3rem on phones.
- **Headline** (600, 1.5rem / 24px, -0.025em): Page titles ("Event entries", "Good afternoon, Mrs. Silva"). Landing section titles use 2.25rem.
- **Title** (600, 0.9375rem / 15px): Card headings and primary list-row text.
- **Body** (400, 0.875rem / 14px): Tables, descriptions, form fields, buttons (500 weight on buttons).
- **Label** (500, 0.6875rem / 11px, 0.05em, uppercase): Sidebar section labels, countdown units, "Preview" captions.
- **Numeral** (600, 1.5rem, tabular figures): Points, counts and progress, always followed by a small muted unit ("213 pts", "60 / 106 events"). Landing standings scale this to 3rem.

### Named Rules
**The Number-Then-Unit Rule.** Every key figure is a large tabular numeral followed by a smaller muted unit. Never a bare number, never the unit at the same size.

## Layout

A fixed-width sidebar (256px, collapsible to 72px) and a sticky 64px top bar frame the signed-in app. Content sits in a centred column up to 1280px wide with 32px side padding (16px on phones) and 24px top padding.

Pages open with breadcrumbs, a headline and a muted subtitle, then the actions on the right. Content uses a two-column card grid on large screens (24px gaps) that stacks to one column below 1024px; three-up grids for house standings and stat tiles. Below 1024px the sidebar becomes an off-canvas drawer behind a menu button.

Cards use 20px internal padding with 20px top and 12px between header and body. Lists and tables use 12px vertical row padding with 1px dividers. The landing page uses 96px vertical section spacing on a 1152px column.

## Elevation & Depth

**Soft lifted cards.** Every card carries a gentle, always-on lift over a 1px Mist Border, so the interface feels layered and welcoming; landing cards deepen and rise 4px on hover. Floating layers (menus, dialogs, toasts) sit higher. Dark mode keeps a faint lift and relies on surface steps and borders for depth. Shadows are tinted toward warm brown rather than pure black, and exposed as the `shadow-card` / `shadow-card-hover` tokens.

### Shadow Vocabulary
- **Card rest** (`box-shadow: 0 1px 2px rgb(40 28 16 / 0.04), 0 4px 16px rgb(40 28 16 / 0.06)`; dark: `0 1px 2px rgb(0 0 0 / 0.3)`): All cards at rest. Combine with a 2px house-colour ring for highlighted cards.
- **Card hover** (`box-shadow: 0 2px 4px rgb(40 28 16 / 0.06), 0 12px 32px rgb(40 28 16 / 0.1)`): Landing cards on hover, paired with a 4px upward lift.
- **Floating** (`box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)`): Dropdown menus, notification panel, toasts.
- **Dialog** (`box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)`): Modal dialogs over a 40% black scrim.

### Named Rules
**The Soft Lift Rule.** Depth is soft and diffuse, never a hard drop shadow. Borders stay as a quiet edge under the shadow; dark mode relies on the border and surface steps rather than shadow.

## Shapes

Soft and welcoming throughout. Controls (buttons, inputs, nav items, selects) use gently rounded 8px corners. Cards and dialogs use 12px. Landing cards and the hero frame use 16px (the hero logo frame goes to 40px). Badges and count chips use 6px. Avatars, progress bars, status dots and the live dot are fully round. Borders are always 1px.

## Components

### Buttons
Soft and welcoming: rounded, compact and clearly tappable.
- **Shape:** gently rounded (8px), 36px tall, 14px horizontal padding, 14px medium text, 6px icon gap.
- **Primary:** action colour (Pavilion Orange Deep) with white text; dark mode uses Pavilion Orange with graphite text. Hover drops opacity to 90%.
- **Outline:** white with a Mist Border and graphite text; hover fills Mist Muted. The default button.
- **Ghost:** no fill, muted text; hover fills Mist Muted and darkens the text. Used for row actions (edit, remove).
- **Destructive:** primary shape in red (#dc2626) with white text, only inside confirmation dialogs.
- **Focus:** a 2px ring in the action colour at 40% with a 2px offset, on keyboard focus only.
- **Disabled:** 50% opacity, no pointer events.

### Badges / Status pills
- **Style:** 6px corners, 2px × 8px padding, 12px medium text, text in the darkest shade of its own tint.
- **Tones:** neutral (Mist Muted), accent (Pavilion Orange Tint), success, warning, danger, and **live** (danger tones with a pulsing red dot).
- **House badge:** the house colour at 12% behind the house name in the house colour, with a small colour dot.

### Cards / Containers
- **Corner Style:** 12px (16px on the landing page).
- **Background:** Mist Card / Night Card.
- **Shadow Strategy:** soft lifted at rest (see Elevation & Depth).
- **Border:** 1px Mist Border.
- **Internal Padding:** 20px; card headings at Title size with an optional orange count chip.

### Inputs / Fields
- **Style:** 36px tall, 1px Mist Border, white fill, 8px corners, 12px padding, 14px text, Graphite Subtle placeholder.
- **Focus:** a 2px ring in the action colour at 30% opacity.
- **Error:** 12px red message under the field (and a red border where shown); validation appears after the first submit.
- **Labels:** muted 14px label above each field, optional subtle hint below.

### Navigation
- **Sidebar:** grouped by uppercase 11px section labels. Items are 15px, 8px × 12px padding, 8px corners, 18px line icons. Inactive: muted text, Mist Muted on hover. Active: Pavilion Orange Tint fill with orange text and medium weight.
- **Top bar:** school and house name on the left; year switcher, theme toggle, notifications and user menu on the right. Frosted white at 90% with a bottom border.
- **Mobile:** sidebar becomes a drawer over a 30% black scrim.

### "Needs you" list (signature)
The dashboard's task list: each row has a 40px tinted icon tile, a title and a muted subtitle, an optional "5d" due hint, and an outline action button. It answers "what does Oswald need to do next?" on every visit.

### Stat tiles and standings (signature)
Big tabular numerals with small units, a thin 6px progress bar in the house colour, and gold/silver/bronze counts. Oswald's own card is outlined with a 2px ring in Pavilion Orange.

## Do's and Don'ts

### Do:
- **Do** use Pavilion Orange Deep (#c54a0a) for actions in light mode and Pavilion Orange (#ea580c) in dark mode, through the accent tokens, never hard-coded.
- **Do** pair every key figure with a smaller muted unit (The Number-Then-Unit Rule).
- **Do** keep controls at 36px tall with 8px corners and cards at 12px.
- **Do** put status text on its own tint (success on success-tint, and so on).
- **Do** keep printed outputs black on white with plain table borders, readable in black and white.
- **Do** give every key screen a light and a dark version from the same tokens.
- **Do** use the `shadow-card` token for every card; never hand-roll a card shadow.

### Don't:
- **Don't** use rival house colours (Leslie Blue, Nicholas Green) as accents; they only identify those houses.
- **Don't** put white text on a raw crest colour; let the readability adjustment run (The Readable Crest Rule).
- **Don't** add a second accent colour or decorative gradients inside the signed-in app; the orange gradient belongs to the landing hero.
- **Don't** use hard, dark drop shadows; depth stays soft (The Soft Lift Rule).
