---
name: "First Look Menswear"
description: "Dark luxury editorial and modern streetwear design system for First Look Menswear, pairing deep obsidian surfaces with restrained brushed gold accents and condensed display typography."
---

## Overview

First Look Menswear is an editorial men's fashion retail experience rooted in Sendurai, Tamil Nadu, India. The design system balances high-contrast luxury fashion campaign layouts with modern streetwear restraint and subtle 3D spatial depth.

- **Brand Personality:** Confident, sharp, and understated—letting photography, silhouette, and negative space lead.
- **Design Style:** Dark luxury editorial minimalism with 3D perspective layering, crisp hairline framing, and dramatic typographic scale.
- **Target Audience:** Style-conscious men seeking contemporary casual wear, shirts, t-shirts, and tailored trousers.

## Colors

The palette is anchored in a deep obsidian dark theme (`#080808`) with stepped charcoal surfaces (`#141414` and `#1C1C1C`) and crisp `#292929` borders. Brushed Gold (`#C6A66B`) is used sparingly for primary actions, active states, and editorial accents.

- **Primary Surface (`surface`):** `#080808` — Main canvas background.
- **Secondary Surface (`surface-secondary`):** `#141414` — Alternating editorial bands and footer.
- **Card Surface (`surface-card`):** `#1C1C1C` — Product cards, collection frames, and interactive panels.
- **Primary Text (`on-surface`):** `#FFFFFF` — Headlines, active navigation, and primary labels.
- **Secondary Text (`on-surface-muted`):** `#A1A1A1` — Supporting copy, metadata, and inactive links.
- **Accent (`accent` / `primary`):** `#C6A66B` — Brushed gold used sparingly for key CTAs, active indicators, and luxury highlights.
- **Border (`border`):** `#292929` — 1px structural dividers and card framing.

```yaml
colors:
  surface: "#080808"
  on-surface: "#FFFFFF"
  surface-secondary: "#141414"
  on-surface-secondary: "#FFFFFF"
  surface-card: "#1C1C1C"
  on-surface-card: "#FFFFFF"
  on-surface-muted: "#A1A1A1"
  primary: "#C6A66B"
  on-primary: "#080808"
  accent: "#C6A66B"
  on-accent: "#080808"
  accent-light: "#E4C284"
  accent-dark: "#8F733D"
  border: "#292929"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
```

## Typography

A high-contrast dual-font pairing: **Bebas Neue** delivers monumental, uppercase condensed fashion headlines with tight vertical rhythm, while **Inter** provides clean geometric legibility for body copy, navigation, and e-commerce metadata.

```yaml
typography:
  display-lg:
    fontFamily: "Bebas Neue"
    fontSize: 88px
    fontWeight: 400
    lineHeight: 84px
    letterSpacing: 2px
  display-lg-mobile:
    fontFamily: "Bebas Neue"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: 1.2px
  headline-lg:
    fontFamily: "Bebas Neue"
    fontSize: 56px
    fontWeight: 400
    lineHeight: 56px
    letterSpacing: 1.5px
  headline-lg-mobile:
    fontFamily: "Bebas Neue"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 1px
  headline-md:
    fontFamily: "Bebas Neue"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: 1px
  title-lg:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 1.8px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 1.4px
```

## Layout & Spacing

Desktop layouts (`1440px` / `1280px`) use a 12-column editorial grid with generous vertical breathing room (`96px`–`120px` section padding) and asymmetrical image-to-type pairings. Tablet (`768px`) adapts grids to 2 columns, and Mobile (`375px`–`390px`) collapses to single-column stacks with horizontal scroll tracks for collection cards.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  gutter-2xl: 48px
  section-md: 64px
  section-lg: 96px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established through tonal surface stepping (`#080808` → `#141414` → `#1C1C1C`), subtle 1px `#292929` borders, and 3D spatial depth (floating display typography over studio photography, layered campaign framing, and subtle parallax). Avoid heavy drop shadows.

## Shapes

Architectural, sharp-edged geometry reinforces the tailored menswear aesthetic. Use crisp `0px`–`2px` corners on editorial photography and primary buttons, `4px` on product cards, and `9999px` only for circular icon buttons or scroll indicators.

```yaml
rounded:
  none: 0px
  xs: 2px
  DEFAULT: 4px
  md: 8px
  full: 9999px
```

## Motion & Micro-interaction

Motion is cinematic, deliberate, and restrained—using `transform` and `opacity` only. Hover states on fashion photography scale smoothly (`1.04x`) over `500ms` while editorial text reveals decelerate cleanly.

```yaml
motion:
  state-change:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  image-zoom:
    duration: 600ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  surface-enter:
    duration: 450ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
```

## Voice & Content Strategy

- **Tone:** Confident, concise, and editorial. Avoid clichés, hyperbolic claims, or generic e-commerce hype.
- **Capitalisation:** All-caps for `Bebas Neue` display headlines and `label-lg` navigation/button text; sentence case for `Inter` body descriptions.
- **Placeholders:** Never invent brand names, prices, or store hours—use clean, honest placeholders (e.g., `INR —,———`, `Store Hours — To Be Updated`) that the shop owner can populate directly.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
