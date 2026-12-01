# Template 02 · Skincare

A VidaKai Studio template: a calm, scroll-told one-page site for a skincare or beauty brand.
The demo content is a fictional brand, **VidaKai Skincare**, a Porto lab that makes short, fragrance-free formulas and prints every active ingredient on the front of the bottle.

The top of the page is one sticky screen that tells four short chapters as you scroll: a headline over a slowly turning wheel of products, a statement revealed letter by letter, a slot of words that rolls past, and a review rotator. Below it are a stockist marquee, a three-step method, counting results, a call to action on a live WebGL "serum" background, and a footer with the brand name set edge to edge.

## Stack

- **Next.js 16** (App Router, TypeScript), statically prerendered
- **Tailwind CSS 4** for the base layer, CSS Modules for components
- **GSAP** (ScrollTrigger, SplitText, Flip) for animation, **Lenis** for smooth scroll
- **WebGL2** (no 3D library) for the serum background, **Canvas 2D** for the placeholder product shots
- **Google Fonts** via `next/font`: Bricolage Grotesque (display), Instrument Sans (text), DM Mono (labels)

## Run

```bash
npm install
npm run dev
```

```bash
npm run build && npm start
```

```bash
npm run lint
```

## Make it a client's site

| What | Where |
| --- | --- |
| All copy, numbers, links, contact details, products, reviews, stockists, image slots | `src/content/site.ts` |
| Colours (light and night mode), shader colours, placeholder colours, easing | `:root` and `:root[data-theme="dark"]` in `src/app/globals.css` |
| Fonts | `src/app/layout.tsx` |
| Logo mark (the drop) | `Drop` in `src/components/ui/Icons.tsx` |
| Scroll story timing | `src/lib/story.ts` |
| Wheel speed | `TURN_MS` in `src/components/story/Wheel.tsx` |
| Review hold time | `HOLD` in `src/components/story/ProofRotator.tsx` |
| Shader resolution and pointer feel | top of `src/components/shader/SerumField.tsx` |
| Placeholder product drawings | `src/lib/scenes.ts` |

### Re-theme

Change the two blocks at the top of `globals.css`. Night mode only redefines colours.

```css
--ground: #ece9f4;   /* page background */
--surface: #f7f5fc;  /* cards, first paint of images */
--ink: #241b38;      /* text, pills, menu panel */
--accent: #ff8a5c;   /* selection, focus rings */

--serum-1 … --serum-4    /* the four colours the shader drifts between */
--scene-* / --finish-*   /* backdrops and bottle finishes of the drawn placeholders */
```

The shader and the placeholder drawings read these at runtime and redraw when night mode is switched, so keep them as plain hex values.

### Media slots

Every product has a `media` slot. Two kinds:

```ts
{ type: "scene", shape: "dropper", finish: "amber", backdrop: "apricot", label: "10%", alt: "…" } // drawn in code
{ type: "image", src: "/products/dew-serum.jpg", alt: "Dew Serum on a stone shelf" }               // real photo
```

Shapes are `dropper`, `pump`, `jar`, `tube` and `spray`. Finishes are `amber`, `frost`, `milk`, `apricot`, `aqua` and `lilac`. Put photos in `public/` and use a 3:2 crop for the wheel.

Stockists and review tabs are `{ name, style }` marks. Without a logo file the name is set in one of five type styles (`plain`, `caps`, `italic`, `mono`, `heavy`) so the row still reads as a row of logos. Add `logo: "/logos/name.svg"` to use a real one (it is inverted in night mode).

## The scroll story

`src/components/story/`

The hero section is one screen tall plus `units × 30vh` of scroll (26vh on phones). Inside it a `100svh` stage sticks to the top and holds five layers. One ScrollTrigger maps the section's progress to **p**, from 0 to `units`, and every layer reads p through `ramp(p, a, b)`, which is 0 before a, 1 after b and a straight line in between.

`src/lib/story.ts` works the windows out from the copy, so a longer statement or more roller words lengthen the story instead of rushing it:

| Chapter | Window (with the demo copy) |
| --- | --- |
| Headline fades and lifts 30 px | p 0.3 → 0.6 |
| Wheel fades, then pauses | p 0.3 → 0.7 |
| Statement layer in | p 0.4 → 0.7 |
| Letters, in reading order | start 0.6, then 55 letters per unit, each fading over 0.25 |
| Statement out, roller in | about 2.9 → 3.3 |
| Words roll | 0.3 units per word |
| Reviews in | last 0.45 units |

- **Wheel** (`Wheel.tsx`). The products are doubled (14 → 28 cards, 12.86° apart). Each card sits in the same grid cell with `transform-origin: 50% var(--radius)`, so a plain `rotate()` swings it round a centre far below the screen: radius 70rem and card width 13rem on desktop, 40rem and 8rem on phones. The ring turns once every 90 s as a Web Animation; each hover label turns the other way so names stay upright. It pauses on hover, on keyboard focus and once faded out. Cards dim to a tinted overlay with the product name and active ingredient on hover, and press in to 97%.
- **Letters**. SplitText splits the h1 into characters (re-split after a width change). Each letter goes from transparent and 6 px blurred to sharp; the blur is removed entirely once a letter is done, so finished letters cost nothing.
- **Roller**. Words stack in a one-line window. With `at` the current position, word i sits at `translateY(clamp(±110%, (i − at) × 110%))` with opacity `1 − |i − at|`.
- **Reviews** (`ProofRotator.tsx`). The active tab's hairline fills over 7 s, then the next review comes in: old lines fade in 0.4 s, new lines rise from 40% below over 0.8 s (power3.out), staggered. Pauses on hover, focus, off screen, and while the story has the chapter hidden. Hidden layers are also out of the tab order.
- The stockist strip slides up 14vh over the story's last screen.

## The serum background

`src/components/shader/`

A full-panel triangle with one fragment shader (WebGL2):

1. **Height.** Four-octave gradient noise, each octave turned 37°, warped by itself twice (domain warping): `q = fbm(p)`, `r = fbm(p + 1.6q)`, `h = fbm(p + 1.8r)`. Time runs at 0.04, so it drifts rather than flows.
2. **Colour.** The four `--serum-*` colours are mixed by h, r and q with soft steps.
3. **Light.** The surface normal comes from the screen-space slope of h (`dFdx`, `dFdy`). One key light from the upper left gives soft diffuse shading and a glossy sheen (power 28), so it reads as liquid rather than a flat gradient.
4. **Pointer.** The liquid is pushed away from the pointer inside a Gaussian of radius ~0.35 panel heights (push 0.32). The push eases in and out over 260 ms and the pointer is followed with a 140 ms lag.
5. Moving grain and a light vignette stop banding.

It renders at half resolution, draws only while on screen and the tab is visible, and draws one still frame under reduced motion. Without WebGL2 the same four colours show as a CSS gradient. Cleanup frees the buffer, vertex array, shaders and program but never loses the context, so React's development double mount draws straight away.

## Placeholder product shots

`src/lib/scenes.ts` draws each product on a tabletop, lit by one key light from the upper left:

- Curved surfaces are shaded across their width from the angle of each strip to the light (48 steps): diffuse light, a specular highlight, and backdrop colour bounced into the shadow side.
- Glass darkens towards its silhouette, shows a liquid line and a second reflection, and throws a tinted glow on the table.
- A tight contact shadow and a long soft shadow away from the light ground it. The wall is lit from the upper left, the table has a pool of light, and grain and a vignette finish it.
- Labels print the product's percentage, wrap with the same shading, and use the site fonts.

Each drawing is cached per size and theme (the 28 wheel cards draw 14 products once), is drawn only near the screen, and is redrawn on resize and theme change.

## Other pieces

| Piece | File | What it does |
| --- | --- | --- |
| Header | `site/Header.tsx` | Sticky, blurred. After 80 px the wordmark cross-fades to the drop while its box narrows (300 ms). Live studio clock in `site.timeZone`. Night mode button, remembered per visitor. Menu panel grows from its corner; hovering a link dims the others. |
| Footer | `site/Footer.tsx` | Link columns and the brand name fitted edge to edge (`FitText`: size × box width ÷ text width, re-measured on resize and font load). Greys out on hover. |
| `Reveal` | `motion/Reveal.tsx` | Rises 8 px out of a 4 px blur (0.45 s, power3.out) at 90% of the screen, once. |
| `SectionTitle` | `motion/SectionTitle.tsx` | First line as Reveal, second only un-blurs, 0.12 s later. |
| `HairlineDraw` | `motion/HairlineDraw.tsx` | Rules draw left to right in 1.2 s. |
| Stockists | `sections/Stockists.tsx` | Endless marquee, 10 s per name, edges fading into the page; pauses on hover. |
| Method | `sections/Method.tsx` | Numbered steps on a 12-column grid, rows 40 ms apart. |
| Results | `sections/Results.tsx` | Figures rise 12 px, then count up from zero over 1.1 s. |
| `SmoothScroll` | `motion/SmoothScroll.tsx` | Lenis (lerp 0.085) on GSAP's ticker, plus smooth in-page `#links`. |

## Phones, reduced motion and no JavaScript

- **Phones** keep the story with a smaller wheel lower on the screen and shorter scroll per chapter; every other section stacks to one column. The header drops the clock and the call to action.
- **Reduced motion** (and no JavaScript): the story lays out as four ordinary blocks, the roller becomes one line of words, and the wheel is replaced by a still ring of round product tiles spaced evenly by arc length on an ellipse. Smooth scroll, reveals, counters and the marquee are off; the shader shows one still frame.
- All text is real HTML; the statement is the page's h1. Canvases are decorative or carry an `aria-label`.
- If scripts have not started 5 s after load, everything hidden for an entrance is shown anyway.
