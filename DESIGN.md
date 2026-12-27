---
name: Arctic Studio
description: A bilingual web portfolio set on a Norwegian fjord.
colors:
  sky: "#a4e4ff"
  bg: "#041120"
  text: "#f6fbff"
  mist: "#dcecf3"
  muted: "#b1c4d6"
  rule: "#c2e5ff32"
  ink: "#01172a"
typography:
  display:
    fontFamily: '"Manrope Variable", sans-serif'
    fontSize: "clamp(2.75rem, min(14.3vw, 16svh), 11rem)"
    fontWeight: 550
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  headline:
    fontFamily: '"Manrope Variable", sans-serif'
    fontSize: "clamp(2.1rem, 5.5vw, 6rem)"
    fontWeight: 560
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  body:
    fontFamily: '"Inter Variable", sans-serif'
    fontSize: "clamp(16px, 1.16vw, 19px)"
    lineHeight: 1.65
  label:
    fontFamily: '"Inter Variable", sans-serif'
    fontSize: "14px"
    fontWeight: 500
rounded:
  radius: "10px"
  pill: "99px"
  circle: "50%"
spacing:
  section: "clamp(68px, 8vw, 132px)"
components:
  brand:
    textColor: "{colors.text}"
  navigation:
    typography: "{typography.label}"
  work-link:
    backgroundColor: "{colors.sky}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "54px"
    padding: "0 26px"
  contact-link:
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    height: "44px"
    padding: "0 19px"
  live-link:
    backgroundColor: "{colors.sky}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "46px"
    padding: "0 22px"
  copy-email:
    textColor: "{colors.sky}"
    rounded: "{rounded.circle}"
    size: "44px"
---

# Design System: Arctic Studio

## Overview

**The Arctic fjord**

The mountain mark and a single line of type identify the studio against open sky. Frame the ice arch to the right of the title on wide screens and below the copy on phones. Leave an open channel of water beneath the arch. Show the matching still frame while the 3D view loads and when motion is reduced. Below the horizon, large website previews carry the color of each project.

- A clear horizon across both landscape and portrait crops
- Published sites first, followed by a smaller grid of concepts
- The same visual hierarchy in English and Ukrainian

## Colors

Ice blue marks links, selected controls and the main action. Use snow white for headings and muted blue for supporting copy against deep ocean blue. Use a slightly lighter navy (#091e32) for services with ice-blue icons.

## Typography

Use Manrope for the name, headings and wordmark. Keep the wordmark bold (700) beside the original mountain SVG. Use Inter for navigation, controls and prose. Align the single-line title, introduction and primary action with the left edge of the wordmark. Balance the introduction within 25em and limit project summaries to 62ch.

## Layout

Center content at 89% width up to 1480px. Keep each preview, title, summary and action together on one navy card. Both collections grow from one column to two at 660px and three at 1100px. The featured website spans the first row in the two-column layout.

## Elevation & Depth

Layer contour lines along the edges of the sky and navy sections. Keep the title clear. The portfolio overlaps the water on tall screens. Give each process step a navy card with an ice-blue icon and a number in the upper right. Pair the four steps with four sections of an unframed glacier. Let the title slip behind the ice only as the section exits. Use shadows for floating menus and overlapping device screenshots. Fade the edges of landscape images behind controls.

In the footer, move from the wide fjord to a close view of blue ice. Follow the folds and veins of the original cave image. Keep the brightest edges to the right of the contact links on desktop and below them on phones.

## Shapes

Clip images, demos and menus to the shared radius. Use pills for the main links and circles for copy and device controls.

## Components

- Keep the language switcher visible when navigation collapses at 850px. The sticky header gains a solid background on scroll.
- Keep the main work action ice blue. Use matte navy on the desktop contact link and both actions over water. A two-pixel lower edge compresses on press.
- Link each preview and caption to its project page. Give published sites a separate filled button linking to the live website. Keep the demo action inside the concept link for a single keyboard stop.
- Use dark secondary buttons for email, Instagram and return links. Keep the copy button separate from the email address. Show copy feedback below the button.

## Do's and Don'ts

- **Do** check the title and horizon in both languages at narrow widths.
- **Do** keep the 3px keyboard focus outline visible and honor reduced motion.
- **Don't** recolor project screenshots to match the studio palette.
- **Don't** present an interactive concept as a published site.
