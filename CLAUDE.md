# Velvet & Crumb: cute 3D cake shop website (brief V2)

A tiny adorable 3D clay-and-icing cake shop inside an elegant patisserie magazine. Must still work well
on a cheap Android phone on slow internet. When beauty and speed conflict, keep the idea and draw it a
lighter way. Never drop a feature; if one seems impossible, say so and suggest an alternative first.
The owner is a beginner: simple words, one small step at a time.

Story: tiny 3D shop, scroll opens doors, kitchen, chef decorates, signature cakes, design your own,
WhatsApp order, chef makes THEIR cake, video card and surprise link unlock.
Three big moments get the most care: entering the kitchen, cutting a cake, blowing out candles.

## Owner details (src/config/shop.ts)
- Repo: https://github.com/VinudaSasmitha/Velvet-Crumb.git
- Name: Velvet & Crumb. WhatsApp: 94740614273 (every order goes here). Currency LKR, `Rs. 12,500`
- Design samples: `reference/` (inspiration only, no copying). Empty so far.

## Stack
Astro static; Preact islands (TSX); TypeScript strict (6.x, @astrojs/check rejects 7); nanostores +
@nanostores/preact (approved); tokens.css + CSS Modules; Three.js imported directly and loaded later;
Canvas 2D; Web Audio; Vitest + Playwright; GitHub Pages via Actions. Check versions, don't recall them.
Not allowed: React Three Fiber, physics engine, GSAP, Lottie, UI kits, icon packs, stock video, backend.
Ask before adding any other runtime dependency. Every link and asset respects `base`.

## Commands
- `npm run dev` / `npm run check` / `npm test` / `npm run build`
- `npm run test:e2e -- --trace off`
- `npm run preview -- --ignore-lock` (flag keeps it in the foreground for agents)

## Folders (one component per file, under about 200 lines)
src/config: shop, pricing, cakes, occasions, templates | styles: tokens, global | layouts
components: layout/ (Header, Footer, SoundToggle, PastryCursor), hero/ (Entrance, Hero, CategoryBanner),
kitchen/ (KitchenSection, KitchenCaptions), signature/ (CakeGrid, CakeCard, SliceViewer, LayerLabels),
studio/ (CakeStudio, Step*, PriceSummary, ShareDesign, OrderForm), reward/ (RewardLocked,
ChefMakesYourCake, CardStudio, CardPlayer), gift/ (GiftBuilder, GiftScene, CandleControls)
three: core/ (renderer, loop, materials, quality, dispose), cake/ (buildCake, shapes, layers, slice,
frosting, inscription), toppings/, chef/ (buildChef, chefPoses), scenes/ (shopfront, kitchen,
cakeViewer, gift)
lib: deviceTier, scrollProgress, sound, price, whatsapp, designLink, cardRenderer, recorder,
blowDetector, storage | pages: index, gift | scripts/makePosters | tests | reference

## Design
Cream #FBF5EC (background), Blush #F2D5CF, Cocoa #3B2219 (text), Gold #B08A4A (lines only, never small
text), Berry #8E2F3F (main buttons only). Contrasty serif headings, sans body, script only for cakes and
cards; open licence, self-hosted. 3D: soft matte clay, chubby, thick rounded edges, glossy icing, small
imperfections. Motion: squash, stretch, soft bounce, settle; jiggle on tap; no constant spinning. 360px
first. Avoid purple gradients, glass cards, emoji as icons, generic welcome copy, repeated 3-card rows.
No invented reviews, awards, counts or logos.

## 3D rules
All models built in code. ONE WebGL renderer moved between sections. Matcap/toon with small generated
textures; painted blob shadows; no post-processing. Merge static geometry; instance sprinkles, flowers,
flour. Max 60 draw calls, 60k triangles (half on Lite). Render only on change. Dispose on close; recover
from lost context. Script makes posters of shopfront, kitchen stages and every cake (shown while 3D
loads, grid pictures, fallback). Chef: original young adult woman, chibi proportions, hat, apron with
gold button; blinks, breathes, tilts head, pipes, smiles, celebrates.
`buildCake(config)` from typed CakeConfig is used everywhere. Slices: split the 2D outline into wedge and
remainder, extrude each layer. Inscription: canvas texture on top; toppings never cover it.

## Budgets (compressed)
First load without 3D 180 KB (JS 50 KB, fonts 60 KB). 3D code 220 KB, after first screen. Gift page only
what it needs. Script font, Card Studio, gift code load on demand.
Lighthouse mobile: Perf 90+, A11y/Best/SEO 95+. LCP < 2.5 s, CLS < 0.05, TBT < 200 ms; smooth at 4x CPU.
Report only measured numbers and explain misses.

## Tiers (saveData, effectiveType, deviceMemory, cores, WebGL, reduced motion; unknown = Medium; step
## down under 40 fps)
| | High | Medium | Lite |
|---|---|---|---|
| Shop, kitchen | live 3D full | live 3D fewer props | layered posters, gentle motion |
| Pixel ratio | 1.75 | 1.25 | 1 |
| Flour | 60 | 25 | 6 CSS dots |
| Slice, studio | live | live | drawn on change |
| Video | 720x1280@30 | 540x960@30 | 540x960@24 |
Data saver: posters plus "Load 3D view" button stating size. No WebGL: drawn cake, ordering fully works.
Reduced motion: short fades, no camera travel, no pinned scroll. Text, links, prices work without JS.
One animation loop, one passive scroll listener, pause off screen/hidden. Versioned service worker.

## Checklist
- [x] Pastry cursor (mouse only; touch burst; text cursor in inputs; never blocks clicks)
- [x] Sound toggle (off by default; ambience, slice, whisk, pipe, chime; fades; hidden tab stop; saved)
- [x] Entrance <= 1.5 s, skippable, once per session: piped name, then lights; NOT DONE: chimney smoke (no chimney in the picture)
- [x] Hero: (rendered walk-in film instead of a draggable 3D shop) hanging-sign banners Custom/Signature visible at
      360x640; light tint follows local time over the evening picture
- [x] Kitchen: camera through doors, sticky ~2.5 screens, "Skip to cakes", chef pipes, scroll frosts
      cake, she smiles; flour; NOT DONE: mixer, oven glow (icing film instead)
- [x] 8 cakes, posters in grid, one live; "Cut a slice" hover + button: knife, squash, slice, crumbs;
      labelled layers, notes, price, drag to look; one open; "Make it yours"; optional real photo slot
      labelled "The real cake"
- [x] Studio: occasion (skippable), shape, size (1-4 kg + servings; Two-Tier from 3 kg), frosting, sponge,
      filling, "See inside", toppings, writing (24, fallback font, contrast); animations; price
      breakdown; saved; undo; "Start again"
- [x] Design link after #, no names/phones/addresses, validated, broken link -> default cake + message
- [x] Order form: name*, phone*, date* (min notice in config), pickup/delivery, area* if delivery,
      egg-free, allergies, notes; shop confirms allergies and delivery cost; never claim allergy-safe;
      open wa.me inside click; "Copy order" + number; "Your order is ready in WhatsApp. Press send there
      to confirm it."
- [x] Locked gift box; unlock on valid send click; on return chef decorates their cake ~5 s, skippable;
      remembered
- [x] Video card: 24 templates, name 20, greeting 90, 9:16 9 s with music, drawFrame(template, data, t), MP4 then
      WebM, PNG fallback, progress/cancel, Download + Share (fresh tap), watermark "Crafted with ❤️ at
      Velvet & Crumb" + address + build-time QR (test it scans), clear of Stories controls
- [x] /gift/: name + message after # (warn: anyone with link can read); box, dark room, candles; mic only
      after "Use my microphone" tap, privacy said first, on device, stop after; always "Tap to blow";
      confetti, card, "Design your own cake"; light; works in WhatsApp's browser
- [x] SEO, share image, favicon, true-only bakery data, escape user text, safe storage, no any/console
      errors/unused code, budgets reported, NOT YET live on Pages, beginner README

## WhatsApp message
"Hello Velvet & Crumb! I'd like to order a custom cake." / Name, Phone, Date, Delivery (area) / Occasion,
Shape, Size, Frosting, Sponge, Filling, Toppings, Writing: "..", Egg-free, Allergies, Notes /
"Estimated total: Rs. 8,350 (delivery not included)" / "See my cake: <link>"

## Sample data (mark as samples in config and README)
| Cake (1 kg) | Look | Layers bottom to top | Note |
|---|---|---|---|
| Blush Velvet | round, blush swirls, crumb rim | red velvet, cream cheese, red velvet, cream cheese | Soft cocoa with a gentle tang |
| Midnight Ganache | tall round, dark drip | choc sponge, ganache, choc sponge, ganache | Deep, silky, not too sweet |
| Strawberry Cloud | open sides, whole berries | vanilla, strawberry compote, cream, vanilla | Light, fresh and fruity |
| Lemon Meadow | square, pale yellow, flowers | lemon, berry compote, buttercream, lemon | Bright lemon, sweet berries |
| Pistachio Pearl | round, pistachio, pearls | pistachio, white choc cream, pistachio | Nutty, creamy, elegant |
| Ribbon Memories | square, pastel piped edges | pink, green, yellow butter sponge, buttercream between | A classic ribbon cake |
| Ceylon Love Cake | low square, golden, cashews | one semolina and cashew layer | Honey, cardamom and rose |
| Salted Caramel Hug | round, caramel drip, popcorn | caramel sponge, salted caramel, cream, caramel sponge | Buttery with a pinch of salt |

Prices: see `src/config/options.ts` (everyday bakery level since 23 December 2026; all samples).
Price tests: Heart 2kg Pastel Blush, Red Velvet, Cream Cheese, Strawberries, Gold Leaf = 8350.
Two-Tier 4kg Midnight Navy, Belgian Chocolate, Ganache, Macarons, Gold Leaf = 16300.

## Phases (branch build/cake-shop)
1 Foundation (done under V1; update number, tiers, WebGL), 2 3D look test (owner approves style),
3 Arrival, 4 Kitchen, 5 Signature cakes, 6 Studio, 7 Order and unlock, 8 Video card, 9 Candle surprise,
10 Polish. Each: check, tests, build; screenshots at 360 and 1440; budgets and Lite; commit; stop.
Ask before pushing, merging into main or changing repo settings.
Tests: price, message with special characters, design links incl. broken, storage failure, full journey
(design, order, unlock, card, gift link). Test widths 360, 390, 768, 1440.

## Visual direction change (2026-12-22, replaces the pastel 3D look for scenery)
Owner chose rendered pictures (Higgsfield) after sharing a screen recording: warm evening shop front, camera
through the door, steam, floating food on dark. Palette direction: charcoal, amber, orange, warm wood,
striped red awning. Shop/interior/chef/floating cake use still pictures with zoom/fade on scroll (no
video for now). Signature slicing and Cake Studio stay live code-built 3D. No credits spent without OK.
Owner liked the two test pictures (shopfront 9:16, interior 9:16); waiting for them to be attached,
because the picture host is blocked here and the owner declined allowing it. Do not ask again.

## Blender (2026-12-22, replaces Higgsfield for scenery)
Owner approved building scenery in Blender through the `bpy` package, free, no credits. See
`blender/README.md`. Steps: 1 shop front, 2 walk through the door, 3 chef and floating cake, 4 put
them on the website, then the remaining phases. Owner then said "all do": show each step,
then carry on without waiting. Still ask before credits, pushing or merging.

## State (2026-12-22)
Site built on `build/cake-shop`, never pushed (the owner uploads it). Colours live in `src/styles/tokens.css` (night, wood,
amber, awning red). Prices and FAQ facts are still samples. Marketing: `marketing/make.py`.

## Owner's changes, 2026-12-22 evening (replace older lines above)
- No film at all: the owner said a video feels flat. The entrance is a live 3D shop: `three/scenes/liveShop.ts`, `three/shop/*`,
  started by `lib/entrance.ts`. Models and painted light come from `blender/web_*.py` (files in `src/assets/shop3d`). The camera
  follows `blender/walk_in.py`, so the still picture turns into the live shop without a jump. Weak phones, data saver and reduced
  motion get a "Come inside" button; no WebGL keeps the still picture.
- One canvas for the page (`three/core/shared.ts`). Entrance, slice viewer, studio and chef take turns by moving it.
- Studio choices are printed on a cream card (colours set at `.panel` in Studio.module.css). Shapes are drawn as small iced cakes
  by `studio/MiniCake.tsx`.
- Every part of the 3D cake is a button (`three/cake/touch.ts`, `studio/PartMenu.tsx`). New meshes need `userData.kind`.
- Own shapes: `studio/ShapeMaker.tsx`, `lib/ownShape.ts`, id `own-` + 24 letters. Always look shapes up with `shapeFor(id)`.
- A cake has `layers` (2 to 7, sponge and colour each, bottom first) and `fillings` between them. Old links still open.
- Music is real files in `src/assets/music`, made by `music/make_tunes.py`. It is on from the start (`startMusic`), with the first tap where the browser insists.
- Fonts: Berkshire Swash headings, DM Sans body. Pointer: piping bag in `layout/TouchSprinkles.astro`.

## Bigger studio and surprise film (owner asked, 2026-12-22; replaces the smaller lists above)
- Studio: 100+ shapes (`src/config/shapes.ts`, maths in `src/lib/outlines.ts`), 500 g to 6 kg, builds (classic, tall, two, three tier),
  any icing colour + second colour, finishes, borders, 11 sponges, 9 fillings, 34 toppings, 13 own characters, age number.
  Never add licensed film/cartoon characters: customers send a sample photo on WhatsApp instead.
- Every choice animates in `src/three/scenes/baking.ts`: layers drop, icing runs down, toppings land one by one.
- WhatsApp message lists every price line. Old two-tier shape is now `build: 'two'`.
- Card: 9 s with music. `src/config/cards.ts` has 24 styles, 10 borders, 6 bursts, 12 tunes; background, words, border colours free.
  The gift link carries name, message, cake design and look. Traditional tunes used are out of copyright.

## Owner's changes, 2026-12-23 (newest, wins over lines above)
- After the walk the page scrolls to `#signature` by itself (`moveOn` in `lib/entrance.ts`): 3.2 s, cancelled by any tap, key or scroll.
- The counter has 40 cakes: `config/cakes.ts` (8, own look) + `config/readyCakes.ts` (32 studio designs), joined in `config/counter.ts`.
  Prices always come from `totalPrice(design)`. Search, filters and sorting: `lib/counter.ts`, `lib/find.ts`, `config/kinds.ts`.
- "What are we celebrating?": `shop/Celebrate.astro`, `lib/celebrate.ts`, `config/days.ts`. No 3D canvas there, only pictures.
- "Order this cake" in the slice viewer puts the design in the studio and opens the order form (`$ordering`, `velvet:order`).
- Never name another bakery on the site.
- Every choice shows on the 3D cake at once. Only the very first cake is baked layer by layer (`scenes/baking.ts`); a new shape, size,
  height or layer is simply there with a wobble. Do not bring the long baking back on every click: the owner found it slow.
- Every card on the counter has "Customize" (a `#cake=` link). `openSaved` opens it on the Shape step and Undo brings the old cake back.
- The shop's music goes quiet while a card tune or film plays (`velvet:tune`).
