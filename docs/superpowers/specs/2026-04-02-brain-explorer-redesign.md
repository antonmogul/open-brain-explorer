# Brain Explorer Redesign — Glass UI with Region Break-Away

**Date:** 2026-04-02
**Status:** Approved

## Overview

Redesign the Open Brain Explorer from its current dark-panel layout to a glass-morphism UI with dynamic gradient backgrounds, region break-away 3D interaction, and a guided sequential tour. The app title is "Parts of the Brain".

## Problem Statement

The current implementation has five issues:
1. Brain model appears squashed in the viewport
2. Navigation (bottom pills) has no clear layout structure — wraps and crowds
3. Region info panel (right slide-in) has no designed layout — just a scrolling column
4. The hover-to-click flow lacks polish
5. Visual design is generic dark-mode, not distinctive

## Design

### Layout States

The app has three states:

#### Home State
- Brain model centered in viewport, auto-rotating (~6s/revolution)
- Title "Parts of the Brain" top-left, minimal styling
- Bottom navigation: horizontal scrollable row of glass-style region pills
- "Start Tour" button accessible near the nav or title area
- Background: dark (#0a0a0f) with subtle radial gradient

#### Hover State (overlay on Home)
- Hovering a 3D region: region highlights with its colour at ~60% blend
- A floating label appears showing region name + subtitle
- Hovering a nav pill: same brain highlight + pill glow (bidirectional sync exists)
- Cursor changes to pointer over clickable regions

#### Region Selected State
- Background transitions to a rich radial gradient using the region's colour
- Brain scales down and slides to the left ~1/3 of viewport
- Selected region's geometry extracts into a separate mesh ("breaks away")
- The extracted piece animates to a centered position in the left column
- Full brain dims/fades behind the isolated piece
- Isolated region piece is user-spinnable (its own orbit controls)
- Right ~55% of viewport shows region info in stacked glass cards
- Tour prev/next arrows appear at viewport edges or bottom
- Close/back button in top-left returns to home

### Left Column (Region Selected, ~35% width)
- Extracted region piece, centered, user-spinnable
- Below: region name (large, bold, ~48px) in region's colour
- Subtitle underneath in lighter weight
- Region colour accent dot

### Right Column (Region Selected, ~55% width)
- Glass card stack with staggered entrance animation:
  - **Location card** — pin icon + location text
  - **Key Functions card** — bulleted list with coloured dots
  - **Description card** — full description paragraphs
  - **Fun Fact card** — highlighted with slightly different glass tint

### Glass Card System
- `backdrop-filter: blur(16px)` with semi-transparent background
- 1px border using region colour at ~20% opacity
- Soft shadow for depth
- 16px border-radius
- Semi-transparent white or coloured fill depending on context

### Background Gradient System
- Default: dark radial gradient from center
- On region select: radial gradient transitions to region's colour
  - Soft atmospheric glow from center, not flat fill
  - Smooth crossfade between region colours during tour navigation
  - ~800ms transition duration

### Bottom Navigation Redesign
- Single horizontal scrollable row (no wrapping)
- Each pill: glass background, region colour dot/accent, region name
- Active: pill fills with region colour at low opacity, border glows
- Hover: pill subtly lifts, corresponding brain region highlights
- Bidirectional sync with 3D model hover (already exists in code)

## Guided Tour

### Activation
- "Start Tour" button starts from region #1 (Prefrontal Cortex)
- Clicking any region directly enters that region and enables prev/next
- Prev/next arrows navigate sequentially

### Tour Order (evolutionary importance, front-to-back)
1. Prefrontal Cortex — "The Executive Centre"
2. Broca's Area — "The Speech Producer"
3. Wernicke's Area — "The Language Interpreter"
4. Motor Cortex — "The Movement Commander"
5. Somatosensory Cortex — "The Body's Map"
6. Visual Cortex — "The Mind's Eye"
7. Auditory Cortex — "The Sound Processor"
8. Hippocampus — "The Memory Maker"
9. Amygdala — "The Emotion Engine"
10. Cerebellum — "The Coordination Master"
11. Brain Stem — "The Life Support System"

### Tour Transition Animation (region to region)
1. Current isolated region animates back to its position on the full brain (~700ms, calm-move)
2. Region reassembles, brain becomes fully visible
3. Brain rotates to face the next region (~600ms, overlapping with step 1's tail)
4. Next region highlights, then breaks away (~900ms, calm-spring)
5. Background gradient crossfades to new region colour (starts with step 1, ~800ms)
6. Glass cards slide out (~300ms), then new cards slide in with stagger (~600ms + 80ms/card)

Phases overlap rather than running strictly sequentially. Total perceived transition: ~2.2 seconds.

## Animation & Easing System

### Philosophy
Every animation uses custom cubic-bezier curves inspired by the Calm meditation app. Motion feels organic and unhurried — gentle acceleration, smooth coast, soft landing. Like a slow breath.

### Easing Curves

| Name | Curve | Use |
|------|-------|-----|
| calm-move | `cubic-bezier(0.25, 0.1, 0.25, 1.0)` | Camera movements, brain repositioning, region break-away return |
| calm-fade | `cubic-bezier(0.4, 0.0, 0.2, 1.0)` | Background transitions, opacity fades, card reveals |
| calm-spring | `cubic-bezier(0.34, 1.56, 0.64, 1.0)` | Region piece arriving at solo position (gentle overshoot settle) |

### Duration Guidelines
- Background colour transitions: 800ms (calm-fade)
- Brain scale + reposition: 1000ms (calm-move)
- Region break-away flight: 900ms (calm-spring)
- Region reassembly: 700ms (calm-move, no overshoot)
- Card slide-in: 600ms + 80ms stagger per card (calm-fade)
- Card slide-out: 300ms (calm-fade)
- Hover highlights on brain: 400ms (calm-fade)
- Nav pill hover: 250ms (calm-fade)
- Auto-rotation: ~6 seconds per revolution

### Key Principles
- **Asymmetric timing**: Enter slow, exit fast
- **Overlapping phases**: Next animation starts before previous fully completes
- **Breathing rhythm**: Idle rotation at resting breath rate
- **No hard stops**: Everything decelerates to rest, no snapping

## Technical Approach

### Region Break-Away (Geometry Extraction)
- The existing `region-map.json` maps region IDs to face indices per hemisphere
- At runtime, when a region is selected, extract those faces from the hemisphere geometry into a new `BufferGeometry`
- Compute the centroid of the extracted geometry to determine its "home" position on the full brain
- Animate the extracted mesh from its home position to the solo display position
- Apply separate `OrbitControls` (or manual rotation via drag) to the isolated piece
- On deselect/next: animate back to home position, merge visually back into the full brain

### Camera & Brain Positioning
- Home state: camera at [0, 10, 55], brain centered
- Selected state: brain group translates to left ~1/3 of viewport, scales to ~0.7
- Camera stays fixed; brain position changes via group transform
- The isolated region gets its own position/rotation independent of the brain group

### Component Architecture Changes
- `BrainExplorer.tsx` — new layout: left column (3D + region title) / right column (cards)
- `BrainScene.tsx` — add isolated region mesh rendering, handle break-away animation
- `BrainModel.tsx` — add region extraction logic, break-away/reassembly animation
- `RegionPanel.tsx` — complete rewrite as glass card stack in right column
- `RegionNav.tsx` — redesign as glass pill bar
- `Header.tsx` — simplify to just "Parts of the Brain" + back button when in region view
- `RegionLabel.tsx` — keep mostly as-is, minor glass styling
- New: `GlassCard.tsx` — reusable glass card component
- New: `TourControls.tsx` — prev/next arrows + progress indicator
- `useBrainNavigation.ts` — add tour state (current index, next/prev actions)
- `brain-geometry.ts` — add `extractRegionGeometry()` function
- `globals.css` — add glass card utilities, animation curves as CSS custom properties

### Fixing the Squashed Brain
- The brain appears squashed because the camera FOV and position don't account for viewport aspect ratio
- Fix: adjust camera position or FOV, ensure the brain group has correct scale
- The brain meshes may need a base rotation adjustment to appear upright and natural
