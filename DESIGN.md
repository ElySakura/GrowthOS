---
name: InsightFlow Premium
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#c4c7c8'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#8e9192'
  outline-variant: '#444748'
  surface-tint: '#c6c6c7'
  primary: '#ffffff'
  on-primary: '#2f3131'
  primary-container: '#e2e2e2'
  on-primary-container: '#636565'
  inverse-primary: '#5d5f5f'
  secondary: '#c3c0ff'
  on-secondary: '#1d00a5'
  secondary-container: '#3626ce'
  on-secondary-container: '#b3b1ff'
  tertiary: '#ffffff'
  on-tertiary: '#2f3131'
  tertiary-container: '#e2e2e2'
  on-tertiary-container: '#636565'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e2e2e2'
  primary-fixed-dim: '#c6c6c7'
  on-primary-fixed: '#1a1c1c'
  on-primary-fixed-variant: '#454747'
  secondary-fixed: '#e2dfff'
  secondary-fixed-dim: '#c3c0ff'
  on-secondary-fixed: '#0f0069'
  on-secondary-fixed-variant: '#3323cc'
  tertiary-fixed: '#e2e2e2'
  tertiary-fixed-dim: '#c6c6c7'
  on-tertiary-fixed: '#1a1c1c'
  on-tertiary-fixed-variant: '#454747'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.03em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.02em
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: -0.01em
  label-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0.02em
  code-sm:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: '0'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 20px
  container-max: 1200px
---

## Brand & Style

The design system embodies a "Developer-First Premium" aesthetic, prioritizing technical precision, high-density information clarity, and a sophisticated atmosphere. Drawing inspiration from industry leaders like Vercel and Cloudflare, the brand personality is authoritative yet unobtrusive.

The visual style is a blend of **High-Contrast Minimalism** and **Modern Corporate**. It utilizes deep obsidian surfaces to create a sense of infinite space, punctuated by razor-sharp typography and high-intent accents. The goal is to evoke an emotional response of absolute reliability, speed, and professional-grade power.

## Colors

The palette is dominated by an "Obsidian & Ink" theme. The default mode is **Dark**, utilizing absolute black (#000000) for the primary canvas to ensure perfect contrast and power efficiency on OLED displays.

- **Primary (White):** Used for maximum emphasis, primary actions, and high-level headings.
- **Accent (Indigo #4f46e5):** Reserved strictly for high-intent interactive states, successful completions, or primary call-to-action highlights. It should be used sparingly (the 5% rule) to maintain the minimalist aesthetic.
- **Neutrals:** A scale of charcoals and grays provides depth. Surface layers use #111111, while borders utilize #222222 to create a structural skeleton without visual noise.

## Typography

This design system utilizes **Inter** for its core communication due to its exceptional legibility and systematic feel. For developer-centric elements and labels, **Geist** is introduced to provide a technical, monospaced-adjacent character.

Headlines must feature **tighter tracking** (negative letter-spacing) to create a "locked-in," premium editorial look. Body text remains neutral with standard tracking to prioritize long-form readability. Hierarchy is established through weight and color (White for headings, Zinc-400 for secondary text) rather than size alone.

## Layout & Spacing

The layout philosophy is built on a **12-column fluid grid** with generous internal padding. Whitespace is treated as a functional element to prevent cognitive overload in data-heavy B2B environments.

- **Desktop:** 64px outer margins with 24px gutters. Elements should align to the 4px baseline grid.
- **Tablet:** 40px outer margins, collapsing to 8 columns.
- **Mobile:** 20px outer margins. Complex data tables should transition to card-based layouts or horizontal-scroll containers.
- **Vertical Rhythm:** Use increments of 8px (2u, 4u, 8u) for section spacing to maintain a rhythmic, predictable flow.

## Elevation & Depth

Depth is achieved through **Tonal Layering** and **Low-Contrast Outlines** rather than heavy shadows.

1. **Base Level:** Absolute Black (#000000).
2. **Mid Level (Cards/Modals):** Dark Charcoal (#0a0a0a) with a subtle 1px border (#222222).
3. **High Level (Popovers/Tooltips):** Lighter Gray (#111111) with a very soft, 15% opacity black shadow to create a slight lift.

Interactive elements should use "Ghost Borders"—borders that increase in brightness or change to the Indigo accent color upon hover, rather than moving or scaling.

## Shapes

The shape language is disciplined and professional. We use a **Soft (0.25rem / 4px - 6px)** corner radius for standard components like buttons and input fields. Larger containers like cards may scale up to 8px (rounded-lg) to soften the overall interface while maintaining a rigorous, geometric structure. Avoid "Pill" shapes for anything other than status indicators (badges).

## Components

- **Buttons:** Primary buttons are Solid White with Black text. Secondary buttons are transparent with a #222222 border. High-intent actions use a Solid Indigo background.
- **Inputs:** Minimalist fields with a #111111 background and #222222 border. On focus, the border transitions to White or Indigo with a 0px offset glow.
- **Cards:** No background blur. Use a solid #0a0a0a fill and a 1px #222222 border. Hover states should subtly brighten the border to #444444.
- **Chips/Badges:** Small, uppercase labels using the Geist font. Use subtle background tints (e.g., a dark green tint for "Success") rather than bright, saturated blocks of color.
- **Data Tables:** Borderless rows separated by 1px horizontal lines (#111111). Header text should be Zinc-500, All-Caps, 12px weight.
- **Code Blocks:** Integration of a monospaced font (Geist) with syntax highlighting that mimics the VS Code "Dark Pro" theme for developer familiarity.
