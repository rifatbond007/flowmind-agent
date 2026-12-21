---
name: FlowMind
description: Describe software in plain words and get its architecture diagram.
colors:
  brand: "#f7fe62"
  brand-ink: "#171717"
  bg: "#ffffff"
  shade: "#f5f5f5"
  line: "#e2e2e2"
  line-strong: "#cbcbcb"
  text: "#171717"
  text-secondary: "#525252"
  text-tertiary: "#6f6f76"
  edge: "#a3a3a8"
  client: "#f1f1f3"
  client-ink: "#3f3f46"
  client-line: "#cbcbcb"
  gateway: "#fdf0dd"
  gateway-ink: "#a34a07"
  gateway-line: "#f2c98f"
  service: "#e0f7e8"
  service-ink: "#0c6b3e"
  service-line: "#9fdcb5"
  database: "#e3eefc"
  database-ink: "#1d56a8"
  database-line: "#a9c8f0"
  queue: "#efe8fc"
  queue-ink: "#6633b0"
  queue-line: "#cdb8f0"
  bad: "#faebeb"
  bad-ink: "#b82924"
  dark-brand: "#dbf530"
  dark-brand-ink: "#0e1014"
  dark-bg: "#0e1014"
  dark-shade: "#15181e"
  dark-line: "#26272b"
  dark-line-strong: "#3a3b40"
  dark-text: "#ebebeb"
  dark-text-secondary: "#adaeb0"
  dark-text-tertiary: "#8b8c90"
  dark-edge: "#5d6067"
  dark-client: "#1c1f25"
  dark-client-ink: "#cfd0d2"
  dark-client-line: "#3a3b40"
  dark-gateway: "#3a2f14"
  dark-gateway-ink: "#f2c14e"
  dark-gateway-line: "#5a4719"
  dark-service: "#16351f"
  dark-service-ink: "#57d07f"
  dark-service-line: "#23502f"
  dark-database: "#152a45"
  dark-database-ink: "#82b4f5"
  dark-database-line: "#274a75"
  dark-queue: "#2b1f42"
  dark-queue-ink: "#bd9bf5"
  dark-queue-line: "#493470"
  dark-bad: "#3a1e1e"
  dark-bad-ink: "#f47171"
typography:
  display:
    fontFamily: "Inter Tight Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 3.3vw, 3.1rem)"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Inter Tight Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 3.2vw, 2.6rem)"
    fontWeight: 400
    lineHeight: 1.18
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Inter Tight Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 500
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Inter Tight Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Inter Tight Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  body-small:
    fontFamily: "Inter Tight Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  button:
    fontFamily: "Inter Tight Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
  utility:
    fontFamily: "JetBrains Mono Variable, ui-monospace, Menlo, monospace"
    fontSize: "0.71875rem"
    letterSpacing: "0.06em"
  diagram-label:
    fontFamily: "JetBrains Mono Variable, ui-monospace, Menlo, monospace"
    fontSize: "12px"
    fontWeight: 500
rounded:
  none: "0px"
spacing:
  gutter-mobile: "16px"
  panel: "24px"
  gutter: "24px"
  column-gap: "72px"
  section-mobile: "64px"
  section: "112px"
components:
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 18px"
    height: "44px"
  button-utility:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.utility}"
    rounded: "{rounded.none}"
    padding: "5px 10px"
    height: "32px"
  button-utility-hover:
    backgroundColor: "{colors.shade}"
    textColor: "{colors.text}"
  button-utility-pressed:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.brand-ink}"
  prompt-input:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text}"
    rounded: "{rounded.none}"
    padding: "0 14px"
    height: "52px"
  diagram-node-service:
    backgroundColor: "{colors.service}"
    textColor: "{colors.service-ink}"
    typography: "{typography.diagram-label}"
    rounded: "{rounded.none}"
    height: "52px"
---

# Design System: FlowMind

## Overview

**Creative North Star: "The Live Drawing Sheet"**

The page is a plain sheet and the diagram is the drawing on it. Hairlines, square corners and large quiet type frame the work. Most of the colour belongs to the diagram, where it carries meaning.

One yellow highlight marks what matters now. The landing page and the app share the same tokens and the same diagram component, in light and dark. The landing page follows the concept of the InfraMind landing page: ruled section labels, live product windows on grainy colour panels, and one dark band.

**Key Characteristics:**
- White or near-black page, divided by 1px lines
- Square corners; almost no shadows
- One yellow highlight
- Colour-coded diagram boxes on a dotted canvas
- Inter Tight for reading, JetBrains Mono for diagram labels, data and small tools

## Colors

Neutral surfaces, one bright accent, and a small set of tints that name the kinds of box. Dark values use the `dark-` prefix in the frontmatter; in code both themes share one token name.

### Primary
- **Highlighter Yellow** (`brand`): the highlighted words in a heading, the active step, lit stages, pressed utility buttons, text selection, and dots moving along arrows. Text on it always uses `brand-ink`.

### Tertiary
Each box kind has a fill, a darker ink and a border.
- **Client Grey** (`client`): what people open.
- **Gateway Amber** (`gateway`): the front door.
- **Service Green** (`service`): code the user writes.
- **Data Blue** (`database`): databases, caches and files.
- **Queue Violet** (`queue`): events and waiting work.
- **Third-party**: page background, client ink and a dashed `text-tertiary` border.
- **Error Red** (`bad`, `bad-ink`): failed chat messages, and a mistake caught in an answer.

### Neutral
- **Sheet** (`bg`) and **Shade** (`shade`): the page, and quiet fills for data, hover and user messages.
- **Hairline** (`line`) and **Strong Hairline** (`line-strong`): inner dividers, and outer frames or control borders.
- **Ink** (`text`, `text-secondary`, `text-tertiary`): headings and main actions, supporting copy, then placeholders and turns not yet played.
- **Arrow Grey** (`edge`): diagram arrows at rest.

### Named Rules
**The One Highlight Rule.** Yellow is the only interface accent. Use it for emphasis or an active state.

**The Panel Rule.** Lime, yellow and peach panels, the dark band and the lime closing panel belong to the landing page. Each product block owns one panel colour, used for its title highlight, its links and the panel behind its window. The app never uses them.

**The Kind Colour Rule.** Box tints mean a kind of component. Use them in diagrams, legends and text that names a box, not as decoration.

## Typography

**Display and Body Font:** Inter Tight (with system sans-serif fallback)
**Label/Mono Font:** JetBrains Mono (with system monospace fallback)

**Character:** Large, light and tightly spaced headings over plain body text. Mono signals diagram labels, data and tools.

### Hierarchy
- **Display** (400, fluid 2 to 3.1rem, 1.2): the main headline.
- **Headline** (400, fluid 1.75 to 2.6rem, 1.18): section headings.
- **Title** (500, 1.35rem): the diagram title in the app.
- **Lead** (400, 1.125rem, 1.55): text under a heading.
- **Body** (400, 1rem, 1.55): explanations and answers, up to 42em wide.
- **Small body** (400, 0.9375rem, 1.55): chat, navigation and footer.
- **Utility** (0.71875rem, 0.06em, uppercase mono): theme, zoom and export buttons.
- **Diagram label** (500, 12px mono): box names. Box details use 11px sans; arrow labels use 10.5px sans. These sizes scale with zoom.

### Named Rules
**The Mono Has a Job Rule.** Mono is for diagram labels, data, commands, section labels and small utility buttons. Headings, copy and primary buttons stay in Inter Tight.

## Layout

Landing sections, in order: hero, intro, three product blocks, dark privacy band, your stack, box kinds, use cases, what you get, FAQ, closing, footer. A ruled mono label opens most of them. Text lines up to 1344px (`.wide`) or 1182px (`.narrow`), with 24px side padding.

The app fills the screen under a 56px top bar. It opens on a centred start screen with one large message box and no ready-made prompts. After the first message it splits into a 400px chat column and the canvas; on phones the canvas comes first.

At 900px and below, both pages become one column and the landing links move into a menu. On phones the two wide animations (words to diagram, request path) become a simple stacked list.

Wide diagrams scroll inside their frame. Fit does not shrink them below 50%, or 88% at 600px and below.

## Elevation & Depth

The system is flat. Lines, shade fills and the dotted canvas separate areas. The message bubble over the hero scene is the one raised panel. The finished diagram in the intro has a flat yellow offset. The hero scene is real CSS 3D. Dots have a 1px edge, so they stay visible on the page.

## Shapes

Corners are square everywhere (0px). Frames and dividers are 1px. Diagram boxes are equal-sized rectangles, 52px high and at least 124px wide.

A solid arrow is a direct call; a dashed arrow is an event or background work. A dashed box border means a third-party system. The canvas has 1px dots every 18px. The only raised elements in the app are the start screen's message box and a box being dragged.

## Components

### Buttons
- **Primary:** solid ink with page-coloured text, 44px high, 52px beside the prompt and 36px in the navigation. Soft grey and white versions are for secondary links and the dark band.
- **Utility:** small outlined mono buttons, at least 32px high. Hover uses shade; pressed uses yellow.
- **Focus and touch:** a 2px ink outline sits 2px outside the control. Small buttons grow to at least 44px high on touch screens.
- **Disabled:** 45% opacity.

### Chips
Small kind labels form the diagram legend. They use the kind's fill and ink, with 1px by 8px padding. They are not interactive.

### Containers
One 1px frame holds related panels, divided by hairlines. Panel headings have a bottom line. There is no shadow or radius.

### Inputs / Fields
The landing page has no field: its hero offers an ink and a soft button, and example prompts open the app. The app's message box has a strong-hairline border that turns ink on focus, with the send button in a bar below the text.

### Navigation
A 56px bar with the wordmark on the left and links and actions on the right. Links are small secondary text and turn ink on hover. On the landing page the bar stays at the top.

### Landing motion
The hero scene, intro, product windows and request path each play a short loop while on screen, through one hook, `useSteps`. The last step is always the finished state. Loops play by themselves, with no stop button. With reduced motion set in the system, the page stays still on the finished states. New landing motion must use `useSteps` or stop under `data-motion="off"`.

Everything shown in a window is a written example and is labelled as one.

### FAQ
Numbered rows divided by lines, one open at a time, with a yellow marker on the open row.

### Diagram
Boxes hold a mono name and an optional sans detail. The same component serves the landing windows and the app; the app adds zoom controls, keyboard focus and moving: a box can be dragged, or moved with the arrow keys, and lifts with a soft shadow while held. Moved boxes follow at once; Reset layout and new answers glide. The start screen lists recent chats under the message box, saved in the browser only.

Boxes and arrows appear column by column. After a change, existing boxes glide to their new place over 0.6s. Yellow dots run once along direct calls. Hovering or focusing a box replays its dots, strengthens its links and fades unrelated parts to 22%. With reduced motion, the diagram is shown complete and still, without dots.

## Do's and Don'ts

### Do:
- **Do** use the shared colour tokens, so light and dark both work.
- **Do** put `brand-ink` text on yellow in both themes.
- **Do** group related panels in one hairline frame.
- **Do** show the real diagram component when a page needs to show the product.
- **Do** pair kind colours with a text label or legend.
- **Do** keep diagrams complete and readable without motion.

### Don't:
- **Don't** round corners or add shadows to panels and controls.
- **Don't** add a second interface accent.
- **Don't** use box-kind colours as decoration.
- **Don't** set headings or body copy in mono.
- **Don't** use dashed arrows for direct calls; they mean events or background work.
