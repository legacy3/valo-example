# Rebuilding ValoDex — a step-by-step React lesson

Ten subprompts that rebuild the ValoDex skin browser from scratch, one
concept at a time. Each step hands Codex (or Claude Code) a short, scoped
instruction, produces something visible in the browser, and adds exactly
one or two new React ideas on top of the last step.

## How to use this

- Do this in a **fresh sibling project**, not inside this repo — e.g.
  `pallet/valodex-training`. This repo (`valo-example-2`) is the finished
  reference; peek at it if you get stuck, but resist copy-pasting until
  she's tried it herself.
- Run the steps **in order**, in the same project, one after another. Each
  step assumes the previous one's code already exists.
- After each step: run it, look at it together in the browser, then let her
  read the diff (`git diff`) before you explain what happened. Committing
  after every step (`git commit -am "step N: ..."`) makes this easy and
  gives you a clean before/after to point at.
- Paste each **Subprompt** into Codex/Claude Code verbatim. The
  **Concepts** and **Talking points** underneath are for you, not the AI —
  that's what you use to explain the result to her.

Prerequisites: Node.js, pnpm, and a terminal she's comfortable typing into.
No Riot account, no API key — `valorant-api.com` is free and public.

---

## Step 1 — Scaffold + first render

**Subprompt:**
```
Scaffold a new Next.js app called valodex-training using pnpm,
with TypeScript, Tailwind CSS, ESLint, the App Router, a src/ directory,
and the default import alias.
Then replace the homepage with a simple page that renders a big
"ValoDex" heading and a smaller "Your Valorant skin collection"
subtitle underneath, centered, on a dark background using Tailwind classes.
Start the dev server.
```

**Concepts:** project scaffolding, what `pnpm dev` actually runs, JSX looks
like HTML but is JavaScript, Tailwind utility classes instead of separate
CSS files.

**Talking points:** This is the "hello world" moment — show her that
editing `page.tsx` and saving instantly updates the browser (hot reload).
Point out that a React component is just a function that returns markup.

---

## Step 2 — Fetch real data on the server

**Subprompt:**
```
Turn the Home component in src/app/page.tsx into an async function.
Inside it, fetch https://valorant-api.com/v1/weapons?language=en-US
(no API key needed), read the JSON response, and look at its data
array — each entry is a weapon with a skins array.
Render an unordered list of the displayName of every skin belonging
to data[0] (the first weapon).
Don't worry about styling or TypeScript types yet, just get real
data on the screen.
```

**Concepts:** Server Components can be `async function`s directly and
`await fetch()` with no extra setup; exploring an unfamiliar JSON shape
before using it; `.map()` to turn an array into JSX; React needs a unique
`key` on list items.

**Talking points:** No backend was written, yet real data from the
internet is on screen. Ask her to open the Network tab and find the
request — it's a plain HTTP call, nothing magic.

---

## Step 3 — Shape the data (types + normalization)

**Subprompt:**
```
Create src/types/valorant.ts with a Skin type: id, name, weaponId,
weaponName, imageUrl (string | null).
Create src/lib/normalize-skins.ts exporting a function
normalizeWeaponsData that takes the raw data array from the weapons
endpoint, loops over every weapon and every one of its skins, and
returns a flat Skin[] using the clean type above — but skip any skin
whose contentTierUuid is null (that's how the API marks the
"Standard <Weapon>" placeholder entries nobody wants to see).
Use this function in page.tsx instead of the raw loop from Step 2,
and render all the skin names alphabetically.
```

**Concepts:** TypeScript types describe the *shape* of data; why you
transform third-party JSON into your own types instead of passing it
straight into your UI; pure functions (same input → same output, no side
effects); filtering junk out of a dataset once, in one place.

**Talking points:** Show her the raw weapon JSON has ~40 fields we don't
care about — the `Skin` type is us deciding what our app actually needs.
The `contentTierUuid === null` trick is a good example of "read the real
data first, then write the rule" instead of guessing.

---

## Step 4 — Componentize + real images

**Subprompt:**
```
Create src/components/skin-card.tsx exporting a SkinCard component
that takes a skin: Skin prop and renders a small card: the skin's
image (next/image, or a plain <img> if that's simpler for now), its
name, and its weapon name underneath.
Some skins have imageUrl: null — show a plain gray box instead of a
broken image in that case.
Replace the <ul> in page.tsx with a responsive CSS grid of
SkinCards, one per skin.
```

**Concepts:** extracting a component; props are just function arguments;
composition (the page renders many `SkinCard`s); conditional rendering
with a ternary; images need a fallback for missing data.

**Talking points:** This is the visual "wow" moment — the app suddenly
looks like a real product instead of a list of text. Good place to talk
about why we didn't put all this markup directly in `page.tsx`: reuse and
readability.

---

## Step 5 — Client interactivity: search

**Subprompt:**
```
The grid needs to react to typing, which means it needs to run in
the browser, not just on the server.
Create src/components/skin-browser.tsx with "use client" at the
top, move the grid-rendering code there, and give it a skins: Skin[]
prop.
Add a text input above the grid backed by a useState string, and
filter the skins (case-insensitive match on skin.name) before
rendering the grid.
Update page.tsx to just fetch and normalize the data, then render
<SkinBrowser skins={skins} />.
```

**Concepts:** the Server/Client Component boundary and why `"use client"`
exists; `useState`; a controlled input (`value` + `onChange`); a component
re-renders automatically when its state changes.

**Talking points:** This is the first genuinely *interactive* React
moment — typing filters a thousand-plus cards instantly with no page
reload. Ask her: "where does the filtered list live?" (nowhere — it's
recalculated every render from `skins` + the search text.)

---

## Step 6 — More controls: weapon filter + sort

**Subprompt:**
```
Install shadcn/ui (pnpm dlx shadcn@latest init, then
pnpm dlx shadcn@latest add select).
In SkinBrowser, add a shadcn <Select> listing "All Weapons" plus
every unique weapon name found in the skins prop, filtering the
grid to that weapon when chosen.
Add a second <Select> to sort the visible skins by Name A–Z or
Name Z–A.
Bundle the search text, selected weapon, and sort choice into one
filters state object (one useState call) instead of three separate
ones, updating it with object-spread ({ ...filters, weaponId: value }).
```

**Concepts:** bundling related state into one object; updating state
immutably (spread instead of mutating); deriving a unique list from an
array; using a component library (shadcn) instead of hand-rolling a
`<select>`.

**Talking points:** Good moment to ask "why not three separate
`useState`s?" — there's no wrong answer, but bundling previews the
`filters` object the real app uses. Point out the Select still needs the
underlying value to be *some* piece of state — component libraries don't
remove that.

---

## Step 7 — Collection tracking with a custom hook

**Subprompt:**
```
Add two small icon buttons on every SkinCard: one to mark a skin
"owned", one to add it to a "wishlist".
Store the owned/wishlisted skin IDs (not full skin objects) in
localStorage under one key, via a custom hook useCollection() in
src/hooks/use-collection.ts exposing isOwned(id), isWishlisted(id),
toggleOwned(id), toggleWishlist(id).
Marking a skin owned should automatically remove it from the
wishlist.
Refresh the page afterward and confirm the marks survive the
reload.
```

**Concepts:** custom hooks (a function named `use...` that bundles
reusable stateful logic); `localStorage` only exists in the browser, not
during server rendering — a first taste of the SSR/client split biting
back; persisting state across reloads; updating an array immutably
(add/remove one id).

**Talking points:** Refreshing the browser and seeing the hearts still
filled in is the payoff here — "the app remembers you." If you want to go
one level deeper, open Application → Local Storage in dev tools and show
her the raw JSON sitting there.

---

## Step 8 — A modal detail view with variants

**Subprompt:**
```
Add a shadcn <Dialog> (pnpm dlx shadcn@latest add dialog) that
opens when a skin card is clicked — except clicking the
owned/wishlist icon buttons should still just toggle them, not
open the dialog.
Inside the dialog show the skin's full-size image, name, weapon
name, and the same owned/wishlist buttons.
If the skin has more than one chroma (color variant) in the raw
API data (skin.chromas), show them as small clickable thumbnails
below the image; clicking one swaps the big preview image via a
piece of state local to the dialog (selectedChromaId).
```

**Concepts:** modals as a UI pattern; stopping a click from also
triggering its parent's click handler (`event.stopPropagation()`);
component-local state that doesn't need to live in a parent; conditionally
rendering an entire section only when there's something to show.

**Talking points:** Ask her where `selectedChromaId` should live — in the
dialog, not the page — and why (nothing else needs it, and it should reset
each time a different skin is opened).

---

## Step 9 — Derived stats + a random loadout

**Subprompt:**
```
Add a stats bar showing "<owned> / <total> owned — <percent>%
complete" with a thin progress bar — compute the percentage
directly from the owned IDs and total skin count on every render,
don't store it in state.
Then add a "Random Loadout" button opening a dialog that picks one
random owned skin for each of: Classic, Ghost, Sheriff, Spectre,
Vandal, Phantom, Operator, Melee — showing "No owned skin" for any
slot with nothing owned — plus a Reroll button to pick again.
```

**Concepts:** derived vs. stored state (never duplicate something you can
just calculate); a pure random-selection function kept separate from the
component; reusing the Dialog pattern from Step 8; `Math.random()`.

**Talking points:** Ask her "why isn't the percentage a `useState`?" — a
good rule of thumb: if you can compute it from something you already have,
it shouldn't be its own state. This is also a nice moment to show a
genuinely fun feature falling out of combining everything so far.

---

## Step 10 — Production polish

**Subprompt:**
```
Three last real-world touches.
First, add src/app/loading.tsx with a grid of skeleton placeholders
so the page doesn't look broken while data is loading.
Second, wrap the fetch in page.tsx in a try/catch and show a
friendly "Couldn't load skin data" message with a retry button if
valorant-api.com is unreachable.
Third, with 1000+ cards mounted at once the page can start to feel
sluggish — install @tanstack/react-virtual and only render the
roughly 50 cards actually visible in the viewport at a time, using
its window virtualizer.
```

**Concepts:** loading states; handling failure of a service you don't
control; performance at scale and why virtualization exists (fewer DOM
nodes = faster browser); "a real app has edge cases beyond the happy
path."

**Talking points:** Before/after Step 10c, open dev tools' Elements panel
and count how many `SkinCard`s exist in the DOM while scrolled to the
middle of the page — over a thousand before, ~50-80 after. That's a
concrete, visible payoff for an abstract idea ("virtualization").

---

## After Step 10

She's rebuilt the whole app and hit: Server vs. Client Components,
`useState`, controlled inputs, custom hooks, `localStorage` + SSR,
derived state, component composition, and a real performance optimization
— in that order, each motivated by a visible need rather than introduced
in the abstract. Compare her version against `valo-example-2` and talk
through anything that diverged.
