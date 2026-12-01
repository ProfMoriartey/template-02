# Template 02 · Skincare

A VidaKai Studio template: a calm, scroll-told site for a skincare or beauty brand, with a page for every product.
The demo content is a fictional brand, **VidaKai Skincare**, a Porto lab that makes short, fragrance-free formulas and prints every active ingredient on the front of the bottle.

The top of the page is one sticky screen that tells four short chapters as you scroll: a headline over a slowly turning wheel of products, a statement revealed letter by letter, a slot of words that rolls past, and a review rotator. Below it are a stockist marquee, a three-step method, counting results, a call to action on a live WebGL "serum" background, and a footer with the brand name set edge to edge.

Every card on the wheel opens a product page (`/products/<slug>`): the product drawn large on its own serum shader, the promise, three counting figures, the panel test result as an animated chart, the full ingredient list with every percentage, a gallery with a lightbox, how to use it, a "pairs well with" slider and a floating bar with the price and a "View in shop" button.

The site introduces the range; it does not sell. Every "View in shop" button opens that product in the brand's own online shop, in a new tab.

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
| Products: name, price, size, promise, test result, pairings | `site.products = [product({ … })]` at the bottom of `site.ts` |
| Base formulas (supporting ingredients and how-to-use per product type) | `BASES` in `site.ts` |
| Online shop address (product links are `<url>/products/<slug>`) | `site.shop.url`, or `shopUrl` on one product |
| Product page labels | `site.productPage` |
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

## Products

Each product is one `product({ … })` call in `site.ts`. You give it the name, slug, drawing (shape, finish, backdrop, label), category, size, price, skin type, its **active ingredient and percentage**, a **base** type, the copy, its test result and the slugs it pairs with. The rest is worked out:

- **Ingredient list.** The base type (`cleanser`, `serum`, `vitc`, `oil`, `cream`, `spf`, `mist`, `gel`, `mask`, `lotion`, `balm`) lists the supporting ingredients and their percentages. The active is added, and water (or the carrier oil) takes the remainder, so the list always adds up to 100%. It is sorted by weight, as on a real label.
- **How to use it** comes from the base type.
- **Gallery.** Four drawn shots (front, label close-up, the same on a second backdrop). Replace `gallery` with real photos when they exist.
- **Figures.** The test result's headline, the number of ingredients, and the panel size.
- **Hero companion.** The first slug in `pairs` stands beside the product on the stage.
- The page URL is `/products/<slug>`, built at build time for every product. The wheel, the footer's range links and the "pairs well with" cards link there.

## Product pages

`src/app/products/[slug]/page.tsx`, components in `src/components/product/`.

| Part | File | What it does |
| --- | --- | --- |
| Hero | `ProductHero.tsx` | Name, intro and a meta pill (category / size / skin / price + "View in shop", which opens the shop in a new tab) fade up 0.1 s apart. Below, a 21:9 stage (about 4:3.4 on phones) with the serum shader, the product drawn without a backdrop at 96% of the stage height, breathing slowly (up 1.5% and 4% larger over 6 s), and its companion at about half size, lower right. |
| Brief | `ProductBrief.tsx` | Small label on the left, the promise as a big heading on the right, then the story. |
| Figures | `ProductFigures.tsx` | Three cards. Each rises 12 px and its number counts up over 1.1 s. |
| Result chart | `ResultChart.tsx` | See below. |
| Ingredients | `IngredientList.tsx` | A real table: name, what it does, a bar to scale (100% = full width) and the percentage. The active row is highlighted. Bars grow from the left 50 ms apart. Anchor `#ingredients`. |
| Gallery | `ProductGallery.tsx` | Up to 8 tiles, 4 across (2 on phones). Opens a lightbox with a counter, previous / next, ← → and Esc. Page scroll pauses while it is open, and focus moves to the close button and back to the tile afterwards. |
| How to use | `HowToUse.tsx` | Three columns under hairlines that draw themselves. |
| Pairs well with | `PairsSlider.tsx` | Native scroll-snap row lined up with the page column. With a mouse it drags (starts after 5 px, snaps to the nearest card, and the click that ends a drag does not open a card). Arrow buttons move one card and grey out at the ends. Pictures grow 2% on hover over 700 ms. |
| Floating bar | `FloatingPill.tsx` | Name, price and the "View in shop" button, fixed 20 px from the bottom. Slides in (12 px, 300 ms) once the hero has scrolled away; slides out at the call to action and stays out over the footer. |

**The chart** is drawn by hand in SVG, 1000 units wide (360 tall, or 720 when the box is narrower than ~550 px so labels stay readable).

1. **Axis.** The step is a fifth of the range rounded up to 1, 2, 2.5 or 5 × a power of ten. Gridlines run up to the first step at or above the highest value (4 to 6 lines). The baseline is solid, the rest dashed `2 10`.
2. **Curve.** Monotone cubic: each point's tangent is the harmonic mean of the slopes on either side (zero at a peak), so the line never overshoots a measured value.
3. **Entrance.** When 35% of the chart is on screen, the line draws itself over 1.4 s. Points appear 0.3 s + 0.4 s × i. The fill fades in after 0.8 s, and the guide line and tooltip after 1.1 s.
4. **Pointer.** The tooltip rests on the last point and moves to the point nearest the pointer, gliding over 0.6 s. Touch leaves it on the last point. The SVG carries all the values in its `aria-label`.

A result can use any x labels (weeks, hours, minutes) and any unit; see the sunscreen and mist toner.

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

Options per image slot: `zoom` frames the product closer (gallery close-ups), and `backdrop: "none"` draws it with only its shadows (the product page stage). Objects fit both the height and the width of their frame, so wide jars stay inside portrait crops.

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
| `SmoothScroll` | `motion/SmoothScroll.tsx` | Lenis (lerp 0.085) on GSAP's ticker. Links to a section of the page you are on (`#id`, `/#id`) scroll smoothly; the same links on another page load it at that section. |

## Phones, reduced motion and no JavaScript

- Internal links are plain `<a>` on purpose (the lint rule for `next/link` is off): every page loads fresh, so its story, shaders and reveals start from a clean state.
- **Phones** keep the story with a smaller wheel lower on the screen and shorter scroll per chapter; every other section stacks to one column. The header drops the clock and the call to action.
- **Reduced motion** (and no JavaScript): the story lays out as four ordinary blocks, the roller becomes one line of words, and the wheel is replaced by a still ring of round product tiles spaced evenly by arc length on an ellipse. Smooth scroll, reveals, counters and the marquee are off; the shader shows one still frame.
- All text is real HTML; the statement is the page's h1. Canvases are decorative or carry an `aria-label`.
- If scripts have not started 5 s after load, everything hidden for an entrance is shown anyway.
