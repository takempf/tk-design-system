# tk-design-system

Base UI components for React 19, themed entirely through CSS custom properties, with
view-transition motion and dithered WebGL "trapper keeper" scenery. Grown out of tk-ai.

```sh
npm install
npm run dev        # the playground — http://localhost:5180
npm run build      # the library → dist/ (an ES module per source file, the stylesheets, .d.ts)
npm run check      # biome
npm run typecheck
```

## Using it in another app

```sh
npm install ../tk-design-system        # or a git URL; run `npm run build` in here first
```

```tsx
import 'tk-design-system/fonts.css';      // the faces the themes name
import 'tk-design-system/fonts-kr.css';   // optional: Korean in the bundled face
import 'tk-design-system/styles.css';     // every theme; or core.css + themes/grove.css
import { Theme, SceneryBackdrop, Button, Select } from 'tk-design-system';

export function App() {
  return (
    <Theme scope="document" name="grove">
      <SceneryBackdrop />
      <Button variant="primary">Enter the wood</Button>
    </Theme>
  );
}
```

Peer dependencies are React and React DOM 19. Base UI, zustand and the Fontsource
packages come with the package, and so does Geist Serif.

**What an app ships.** `dist/` keeps one ES module per source file, and only the
stylesheets have side effects, so an app's bundler puts each component in the chunk
that uses it and leaves out the ones nothing imports. `styles.css` carries every theme,
for an app that switches between them; an app that wears one imports `core.css`, then
`themes/<name>.css`, and ships no other theme's rules. Korean is `fonts-kr.css`, apart
from `fonts.css`: its faces are some 80 KB of CSS, more than the rest together. Import it
with `fonts.css` for Hangul in Noto Sans KR from the first paint, load it once the page is
up to keep that CSS off the first paint, or leave it out for the system's Korean face.

**Type.** Every face is a variable font: Geist and Geist Mono (base), Archivo
(labels — its width axis runs 62–125%, narrowed with `--tk-type-label-stretch`), Instrument
Sans (Grove, also width-variable), Newsreader (Paper display), with Noto Sans KR and Noto
Color Emoji as the shared `--tk-font-fallback`. All come from Fontsource but Geist Serif,
which ships in `src/fonts` under its OFL license. Stacks end only in a generic family, so
with `fonts-kr.css` loaded nothing depends on what the OS has installed. Narrowing is always `font-stretch` on a
width axis: `--tk-type-label-stretch` for labels, `--tk-display-stretch` for headings.

**Serif.** For reading — a story, dialogue, long prose — the `.tk-serif` text style sets
Geist Serif (`--tk-font-serif`). It has one weight (400) and no italic, so the style sets
that weight and lets bold and italics inside it be synthesized. Size and leading are the
text's own, so it pairs with a role or with prose: `tk-type-body-lg tk-serif`,
`tk-prose tk-serif`.

## How it fits together

```
src/
  styles/tokens.css      every token, on :root and every [data-tk-theme]
  themes/*.css           grove, bureau, lounge, paper, dancheong — token overrides (+ anything beyond)
  styles/components/*    one class per part: .tk-button, .tk-list-item, .tk-prose, …
  styles/type.css        text utilities: .tk-type-*, .tk-ink-*, .tk-nums-*, …
  components/            thin typed wrappers over @base-ui/react parts
  motion/                morph(), <Morph>, <Reveal>, <Decipher>, wipe()
  scenery/               the WebGL renderer, scenes, <SceneryWindow>, <SceneryBackdrop>
  raster/                a software renderer for small dithered solids (the spinner's)
  theme/                 <Theme>, theme registry
playground/              the proving grounds: every component, its source, every theme
```

**Styling is CSS, not JS.** Components render Base UI parts with a stable `tk-*` class
and style off Base UI's data attributes (`[data-highlighted]`, `[data-starting-style]`,
…). Everything lives in cascade layers — `tk.reset, tk.tokens, tk.base, tk.components,
tk.themes, tk.utilities` — so any unlayered CSS in your app overrides it without
`!important`. Utilities come last, so a text class beats a component's own type.

**Themes are token blocks.** `tokens.css` declares the full set on `:root` *and* on every
`[data-tk-theme]`, so a nested theme starts clean rather than inheriting its parent's
leftovers. A theme only states what differs. Tokens cover color, type, shape (radius,
`corner-shape: bevel` for Grove's cut-stone corners, knob shape), motion (durations,
separate fade/move/morph easings, entrance offset/scale/blur) and scenery.

| Theme    | Feel                                                                       |
| -------- | -------------------------------------------------------------------------- |
| `base`   | tk-ai: neutral dark surfaces, off-white fills, teal focus, red labels and radios |
| `grove`  | dark cozy forest: phthalo, orange-red ember, pale lavender; runic bevels, misty slow motion |
| `bureau` | brutalist concrete and red wayfinding; fades flicker like a fluorescent tube |
| `lounge` | a chat app after hours: ink-indigo panes, blurple controls and focus, soft red-orange labels; wide heavy headings, popouts on soft shadows, a small spring |
| `paper`  | light: warm stock, serif display, typewriter labels; scenery prints as a negative |
| `dancheong` | light and dark: painted eaves made plain. Ink on hanji by day, the same pigments on ink-black lacquer by night; verdigris (noerok) to press, vermilion labels, the pigments as hues; Hangul deciphers; Korean scenery |

### Writing a theme

```css
[data-tk-theme='tide'] {
  --tk-bg: #0b1622;
  --tk-primary: #f28c6a;
  --tk-accent: #7fc8c3;        /* focus, links, tags */
  --tk-accent-2: #f28c6a;      /* labels, keywords */
  --tk-red: #f47a7d;           /* … orange, yellow, green, teal, blue, purple, pink */
  --tk-radius: 999px;          /* pill controls… */
  --tk-radius-popup: 20px;     /* …but menus stay soft squares */
  --tk-scenery-scene: 'aurora';
  --tk-scenery-ink-0: oklch(0.135 0.018 248); /* … ink-1..4, ember */
}
```

Then `<Theme name="tide">` (a subtree) or `<Theme scope="document" name="tide">`.
Scoped themes keep a matching empty container on `<body>` for popups, so a menu opened
inside a Paper panel is Paper even on a Grove page.

### Light and dark

Most themes are one scheme (`themes[i].schemes` says which). A theme can come in both by
declaring `color-scheme: light dark` and writing each color as a `light-dark()` pair,
scenery inks included; Dancheong does. It then follows the system, unless `scheme` pins
one: `<Theme name="dancheong" scheme="dark">` (the attribute is `data-tk-scheme`, on
`<html>` for a document theme). A Dancheong nested inside a pinned one keeps its scheme.
Scenery re-inks when the scheme changes, whichever way it changes.

```css
[data-tk-theme='tide'] {
  color-scheme: light dark;
  --tk-bg: light-dark(#f2ece2, #0b1622);
  --tk-scenery-ink-0: light-dark(oklch(0.95 0.01 80), oklch(0.135 0.018 248));
  &[data-tk-scheme='light'] { color-scheme: light; }
  &[data-tk-scheme='dark'] { color-scheme: dark; }
}
```

### Color

A theme's color comes in four groups, and everything else is derived from them:

- **Surfaces and ink:** `--tk-bg`, `--tk-surface…`, `--tk-fg…`, `--tk-border…`,
  `--tk-primary…`, `--tk-highlight…`. `--tk-bg-pattern` lays background layers over
  `--tk-bg` on the page itself, fixed while the page scrolls; it is `none` unless a
  theme rules the page, as Dancheong does with diagonal dots on the body text's lines.
- **Two accents:** `--tk-accent` for focus and interactive color, and `--tk-accent-2`
  for wayfinding. `--tk-label` (eyebrows, tab indicators) defaults to the second.
- **Eight standard hues:** `--tk-red`, `-orange`, `-yellow`, `-green`, `-teal`,
  `-blue`, `-purple`, `-pink`. Each theme tunes them to one lightness, so all of them
  read as text on `--tk-surface`: pastel on the dark themes, printing inks on Paper.
- **Status:** `--tk-success`, `--tk-info`, `--tk-warning` and `--tk-danger` default to
  green, blue, yellow and red. Each has a `-soft` fill (`--tk-accent-soft` and
  `--tk-accent-2-soft` too).

Syntax colors are drawn from these (see Code), so a theme that retunes its hues
retunes its code too.

## Type

Text comes in eleven roles. Each is six tokens (`--tk-type-<role>-font`, `-size`,
`-weight`, `-leading`, `-tracking`, `-stretch`; the label role adds `-transform`) and a
`.tk-type-<role>` class that sets them. The playground's Type page shows every role in
the active theme, with its measured size, leading, weight and face.

| Role | Built from | For |
| --- | --- | --- |
| `display` | display face, `--tk-text-4xl` (4.5rem) | a page's opening line |
| `h1`–`h4` | display face, `3xl`, `2xl`, `xl`, `lg` | headings; `<h1>`–`<h4>` take them without a class |
| `body-lg`, `body`, `body-sm` | sans face, `lg`, `md`, `sm` | running text; the document is `body` |
| `caption` | sans face, `xs` | figures, timestamps, fine print |
| `label` | label face, narrowed and uppercase | eyebrows (`<Eyebrow>` uses it) |
| `code` | `--tk-code-font` at `--tk-code-text` | code in running text |

Roles are built on the primitives above them in `tokens.css` (faces, the `--tk-text-*`
scale, weights, leadings, trackings), so a theme changes every role at once through a
primitive, or one role through its own token:

```css
[data-tk-theme='tide'] {
  --tk-font-display: var(--tk-font-serif); /* every heading role */
  --tk-type-h1-size: var(--tk-text-4xl);   /* only h1 */
}
```

Utilities that combine with any role:

- **Ink:** `.tk-ink-muted`, `-subtle`, `-bright`, `-label`, `-accent`, `-success`, `-info`,
  `-warning`, `-danger`.
- **Numbers:** `.tk-nums-tabular`, `.tk-nums-oldstyle` and `.tk-fractions` each set one
  part of `font-variant-numeric`, so they stack. The Fontsource subsets keep few OpenType
  features: tabular figures are in every bundled face, fractions only in Geist, Geist Mono
  and Archivo, and old-style figures only in Geist Serif.
- **Small caps:** `.tk-small-caps` (all small caps, for acronyms). No bundled face has
  them, so the browser draws them from scaled capitals.
- **Truncation:** `.tk-truncate` cuts one line with an ellipsis; `.tk-clamp` stops after
  `--tk-clamp-lines` lines (3 by default).

**Prose.** `.tk-prose` sets long-form text, such as rendered markdown: block spacing
(`--tk-prose-gap`, `--tk-prose-heading-gap`), a measure (`--tk-prose-measure`, 68ch),
reading leading, and lists, quotes, tables, rules, figures, inline code and `<kbd>` styled
like their components. Add `.tk-serif` for the serif.

## Components

`Button` · `Toggle`/`ToggleGroup` · `Menu` · `Tooltip` · `Popover` · `Dialog` ·
`AlertDialog` · `Field`/`Fieldset` · `Input`/`InputAction` · `Textarea` · `InlineInput` · `Checkbox` · `Switch` ·
`Radio`/`RadioGroup` · `Slider` · `Select` · `Combobox` · `Tabs` · `SideNav` · `Accordion` ·
`Collapsible` · `Progress` · `Meter` · `Toaster`/`toasts` · `Panel` · `Eyebrow` ·
`Badge` · `Kbd` · `Separator` · `Stack` · `Code` · `CodeBlock` · `CodeEditor` ·
`Loading`/`Skeleton`/`Spinner`/`SpinnerIcon` (the spinner is a low-poly solid tumbling,
lit and dithered in `--tk-spinner-ink-1…3`, by default the text it sits in at rising
strength; `SpinnerIcon` is the bare one for a control that already says it's busy, as
`Button`'s `loading` and a `'loading'` toast use) · `Image` (a picture that holds its
place while it loads, then fades or dithers in) ·
`Icon` (utility icons, 46 animal glyphs, plus geometric marks —
dot, circle, square, triangle, diamond and nested pairs — at one stroke weight
and one optical size) · `Logo` (the tk mark, solid in `currentColor`, sized by height;
also shipped as a file at `tk-design-system/logo.svg`).

**Animals.** Forty-six abstract marks suggest an animal through a fold, fork,
arc, or simple mass. The core six (`rabbit`, `squirrel`, `rabbit-solid`,
`raven-flight`, `owl-solid`, `stag-solid`) are followed by forty studies:
paired treatments of bull, fox, raven, stag, wolf, bear, cat, lynx, ram, horse,
bat, snake, fish, whale, turtle, frog, moth, beetle, octopus and crane.

They share the utility icons' 16×16 grid, `currentColor`, and theme stroke.
Most use one path; occasional structural lines use 55% of `--tk-icon-stroke`,
following the tapered nested marks. Lines through solids (including the owl's
chest) are masked out, so the background shows through on any surface. Use
`<Icon name="raven-flight" />`; add `label` when the icon needs an accessible
name. The exported `animalNames` lists the core six, then the forty other
designs in pairs. The playground's Glyphs page shows every mark at 40px.

Compound components mirror Base UI's anatomy; their `Popup` part bundles the portal and
positioner. Every part accepts Base UI's props, `render`, and state-function classNames.

`Input` takes `variant="underline"`: no box, only a line to write on, for a value that
reads as text where it sits (a name in a row) rather than as a form. It also takes
`start` and `end`, which go inside the box before and after the text: a prefix such as
`https://`, a unit, or `InputAction` buttons (icon buttons that match a combobox's
clear button, with a `loading` spinner). The slots are centred on the box at any size,
and the input's text trails off before reaching them. With either slot, the box wraps the
input, and a string `className` styles the box. Keep passing a slot that fills only
sometimes, as `null` when it is empty, so the input isn't replaced. `Select` takes
`variant="stealth"`: closed, it is only the value and a down chevron, set in the text
around it, and it opens into the usual list. `Select` also takes `renderValue` (what the
closed trigger shows of the choice: a flag in place of a language's name, say) and
`renderItem` (what each row shows); typing still jumps to a row by its label.
`Icon name="grip"` marks a drag handle; `Icon name="globe"` a website.

`InlineInput` inherits the typography of its parent and wraps in place as it is edited.
Pass `value`, `onCommit`, and an `aria-label` for the editor. Double-click the text
or activate it with the keyboard to edit. Enter or blur commits a changed value,
and Escape discards the draft. Use `placeholder` to label an empty value visually.

`Combobox` comes in two variants. Both take `items`, or `groups` to show items under
headings, and accept `clearable` (a button that clears the value), `virtualized` (render
only the rows in view, for long flat lists), `limit`, `readOnly`, `required` and `name`.

- **Searchable select** (the default). A trigger that opens over itself into a list, the
  trigger itself turning into the search field. `multiple` checks off several options; the list stays open and the trigger
  lists them. Typing highlights the first match, so Enter takes it. `variant="stealth"`
  sets the trigger in the text around it, like a stealth `Select`, and `renderValue` and
  `renderItem` work as they do on `Select`; the search still matches labels.
- **Editable field** (`variant="input"`). The user types straight into the field.
  `multiple={false}` picks one value, and the field shows its label. Otherwise the selected
  values are removable chips: Backspace removes the last one, and Left arrow moves into
  them. Plain strings and `{ value, label }` objects need no converters; other shapes take
  `itemToStringLabel`/`itemToStringValue`. Suggestions open once `minQueryLength`
  non-whitespace characters are typed (one by default; `0` opens them on click). `browsable`
  adds a chevron that opens every suggestion, as does the down arrow. `filter={null}` takes
  `items` as already filtered, for results searched remotely; pair it with `loading` (the
  field's icon spins) and `status` (announced above the list). `onCreate` adds a row that
  offers to create the query when nothing is called exactly that. `onSubmit` handles Enter
  when no suggestion is highlighted. `renderItem` and `renderChip` take rich content; the
  component still owns styling, positioning, keyboard navigation, dismissal and removal.
  Cancel `onValueChange`'s event details to use a result as an action (such as opening a
  tab) instead of selecting it. `start` and `end` take `InputAction` buttons or text, as
  an `Input`'s do: `start` after the field's icon, `end` between clear and show-all.

The playground has a demo for each: grouped multiselect, single field, chips, remote search,
creatable (with a dialog), ten thousand virtualized rows, and a form with validation.

`SideNav` is a side menu: `SideNav.Root` (the `<nav>`), `SideNav.Group` (items under an
optional `label`, set in the label face) and `SideNav.Item` (a link, with an `icon` that
`iconColor` can tint). One marker glides to the current page, the item with
`aria-current="page"`, and the label under it inverts, even mid-glide. `active` sets that
attribute; a router's link sets it itself, so `render={<NavLink to="/people" />}` needs no
`active`. Items are `<a>`s unless `render` says otherwise. `collapsed` makes the nav an icon
rail: labels move into tooltips (they stay readable to screen readers) and group headings
thin to rules. `numbered` counts the items 01, 02, … down the whole list. The playground's
own section list is one.

`Image` is a picture that holds its place while it loads, so nothing moves when it lands.

```tsx
<Image src={photo.url} alt="The ridge at dusk" ratio="3 / 2" reveal="dither" />
<Image src={face.url} alt="Ada" shape="circle" color={face.average} style={{ width: '3rem' }} />
```

- **Its frame** is what you size: with `ratio` (`3 / 2`, `'4 / 3'`), numeric `width` and
  `height`, or CSS. `shape="circle"` makes it a square, round frame for a face. `fit="contain"`
  shows the whole picture in place of cropping it. `className` and `style` go to the frame;
  everything else (`src`, `srcSet`, `sizes`, `loading`, lazy by default) goes to the `<img>`.
- **Until it's in,** the frame shows a wash, after a beat so a quick load never flashes it,
  with light crossing it in the dither's cells. The light runs down the page's diagonal, so
  it crosses a grid of pictures in turn. With `color` (the picture's average, as image services report it),
  it shows that at once; with `preview` (a tiny copy, as a data URL), it shows the copy
  blurred. When `src` changes, the old picture stays until the new one is in.
- **Then it arrives** as `reveal` says. `fade` (the default) rises in on the fade clock, so it
  flickers in Bureau. `dither` develops it cell by cell, from the upper left, in the grain of
  the theme's scenery. `none` just shows it. A picture the browser already had shows at once,
  as does every picture under reduced motion.
- **If it can't load,** `fallback` (a picture mark by default; initials suit a face) keeps its
  place, read out under the picture's `alt`.
- **Tokens:** `--tk-image-fade-duration`, `--tk-image-dither-duration`,
  `--tk-image-dither-pixel` and `--tk-image-dither-bayer` (the scenery's, by default),
  `--tk-image-sweep-ink` and `--tk-image-preview-blur`.

`Slider` waits on a touchscreen. A touch reaches it only once the finger moves along the
track, or lifts as a tap, so a scroll that starts on a slider scrolls the page. A touch
that lands while the page is still flinging only stops the fling. Mouse and pen are
unchanged. `useTouchScrollGuard(axis)` gives any other control that starts on
`pointerdown` the same rule: put its ref on the control or a parent, and let the browser
pan across the axis in CSS (`touch-action: pan-y` for `'x'`). `guardTouchScroll(element,
axis)` does the same without React.

## Code

```tsx
<Code>tokenize(code)</Code>                                   {/* inline */}

<CodeBlock code={source} language="tsx" title="Lantern.tsx"
  lineNumbers highlightLines="6-8" />                          {/* read */}

<Field.Root>
  <Field.Label>Script</Field.Label>
  <CodeEditor value={code} onValueChange={setCode} language="python" maxLines={20} />
</Field.Root>                                                 {/* write */}
```

- `CodeBlock` has a copy button (`copyable`, `onCopyCode`), `lineNumbers` with a
  `startLine`, `highlightLines` (`"2,5-7"` or an array) and `wrap` for soft-wrapping.
  Line numbers are generated content, so selecting the code never copies them.
- `CodeEditor` is a plain textarea laid exactly over its own highlight, so typing,
  selection, undo and IME all stay native (spellcheck and autocorrect are off). Tab
  indents and Shift+Tab outdents; Escape then Tab moves focus on. Enter keeps the indent
  and opens a line inside a bracket pair. It grows from `minLines` to `maxLines`, then
  scrolls. Inside a `Field.Root` it is the field's control.
- Highlighting is built in and synchronous, with no dependencies: JS/TS/JSX, CSS, HTML
  and XML, JSON, shell, Python and diff. `tokenize(code, language)` returns lines of
  `{ kind, text }` tokens. `registerLanguage(names, grammar)` adds a language: a grammar
  is an ordered list of `[kind, RegExp, inside?]` rules, compiled into one pass.
- Token kinds (`comment`, `keyword`, `string`, `number`, `constant`, `function`, `type`,
  `tag`, `attribute`, `property`, `variable`, `regex`, `operator`, `punctuation`, `meta`,
  `inserted`, `deleted`) are styled by `--tk-code-<kind>` tokens. Any element with
  `data-token="<kind>"` picks them up, so another highlighter's output can use the
  theme's colors too. Frame tokens: `--tk-code-bg`, `-fg`, `-border`, `-gutter`,
  `-caret`, `-selection`, `-line-bg`, `-line-marker`, `-font`, `-text`, `-leading`,
  `-tab-size`.

## Motion

The rules every component follows — nothing appears from nothing, a popup is its trigger
elsewhere, every trigger part has a counterpart — are in [MOTION.md](MOTION.md). This is
the API.

```tsx
morph(() => setOpen(true), { type: 'open', scope: 'card' });

<Morph name="card" active={!open} scope="card"><Panel>…</Panel></Morph>
<Morph name="card" active={open} scope="card"><Panel>…</Panel></Morph>
```

- `morph(update, { type, scope })` runs the update (synchronously, via `flushSync`)
  inside `document.startViewTransition`. It works with any state source — React state,
  an external store, or a Base UI popup's open state.
- `<Morph>` shares a name between two states; the browser carries one into the other.
  `fit="text"` keeps letters at true size while they travel; `fit="icon"` scales and turns
  one glyph into another without dimming between them.
- `<Reveal>` grows in on mount, shrinks away on unmount, slides when siblings move;
  `directional` follows `forward`/`back` types.
- `scope` keeps a local change local: names only exist for the morph that asks for them,
  so opening a popup never captures (or covers) the rest of the page.
- A part nested in another stays on top of it while both travel, as the page paints them.
  The browser on its own stacks the old state's parts first, so a box that only the new
  state has would cover text arriving into it.
- A popup is its trigger's container in another place. The trigger's container and the
  popup's share one view-transition name (`fit="container"`), and opening and closing are
  morphs between the two: the frame (fill, edge, focus ring, corners) moves and resizes from the
  trigger's box to the popup's, its look turning as it travels, and nothing inside it
  stretches. The content holds still on the page; the frame uncovers the popup's and covers
  the trigger's. While open, the trigger is hidden, because it is the popup.
- Whatever shows on both sides shares a second name and travels between its two places
  above the frame: a select's value and its row, a select's chevron and its row's check, a
  combobox's placeholder and its search field, a menu button's label and the menu's first
  row.
- `Select`, `Combobox` and `Menu` open over their trigger, so the frame grows out of the
  trigger around the list and none of the trigger's parts is shown twice.
  - `Select` lays the chosen row exactly on the trigger: its label on the value and its
    check (value lists mark the chosen row at its end) on the chevron, which turns into it.
    The frame only grows up and down. Choose another row and its label and check fly home,
    the check turning back into the chevron.
  - `Combobox` lands its search field on the trigger, laid out the same: the trigger made
    editable, with its clear button and chevron unmoved (the chevron closes it). The
    placeholder stays put in the field, or the value slides onto its row in the list.
  - `Menu` makes the button's own label the popup's first row (pressing it closes), with the
    items below, or above when there is no room. Submenus open beside their row as usual.
  - The editable `Combobox` keeps its field in use, so the field's outline is the
    container. Open, the suggestions are the field grown: laid over it, seen through a
    window as tall as it, and carried on below (or above) as the list, with one edge and
    one ring round the whole. Closing, they shrink back into the outline; the ring stays if
    focus does and fades if it leaves. A chip picked from the list flies out of its row into
    the field while the other chips and the input make room, and when chips wrap onto
    another line the field glides to its new height. A removed chip fades where it stood as
    the rest close up.
- `useLayoutMorph(signature, layer?)` does that for any live layout: after each change of
  `signature`, children marked `data-tk-layout="<key>"` glide to their new places, and the
  element given `frame` glides to its new height. A newcomer fades in, or sets out from
  the element passed to `from(key, element)`. A leaver fades where it stood. Nothing is
  captured, so the elements stay usable and typing never waits. `CodeEditor` uses a frame
  alone, to grow and shrink a line at a time:

  ```tsx
  const chips = useLayoutMorph(tags.join('\n'), usePortalContainer());
  <div ref={chips.frame} className="field">
    <div ref={chips.ref} style={{ position: 'relative' }}>
      {tags.map((tag) => <Tag key={tag} data-tk-layout={tag} />)}
    </div>
  </div>
  // before adding a tag picked from a list:
  chips.from(tag, rowLabel);
  ```
- `Popover`, `Dialog` and `AlertDialog` grow out of their trigger wherever they open.
  `Origin` makes a larger element the container (a card holding the trigger), and
  `SharedElement name="…" side="trigger" | "popup"` carries an icon, picture or title
  across above it (it scales; `fit="text"` keeps letters at their size). A popup with no
  trigger on the page, opened from elsewhere, rises in on its own. Tooltips and submenus
  don't morph.
- Changes made through Base UI (the trigger, Escape, an outside press, `actionsRef`) morph.
  A controlled `open` that the parent changes on its own can't morph, and neither can
  anything in a browser without view transitions: there the trigger and its popup
  crossfade where they stand. `willMorph()` says which a change made now will get.
- `usePopupMorph` and `PopupMorph` build the same for any popup:

  ```tsx
  const popup = usePopupMorph({ open, onOpenChange });
  <PopupMorph.Provider value={popup.state}>
    <Base.Root open={popup.open} onOpenChange={popup.setOpen}
      onOpenChangeComplete={popup.onOpenChangeComplete}>
      <PopupMorph.Trigger><Base.Trigger>
        <PopupMorph.Part side="trigger"><span>{label}</span></PopupMorph.Part>
      </Base.Trigger></PopupMorph.Trigger>
      <PopupMorph.Popup><Base.Popup>
        <PopupMorph.Part side="popup" when={isChosen}><span>{label}</span></PopupMorph.Part>
      </Base.Popup></PopupMorph.Popup>
  ```

  Everything moves on `--tk-duration-morph` and `--tk-ease-morph`.
- `<Decipher>` deciphers its text when it changes (`initial` on mount too). Each word
  glitches in: a share of its letters cycle through the theme's glyphs (shapes in Grove,
  digits in Bureau), faint in their ink, and settle one by one. Tokens set it all:
  `--tk-decipher-glyphs`, `-share` (0.35 of the letters), `-flicker` (a glyph every
  120ms), `-duration` (settled within 650ms; slower in Grove, quicker in Bureau),
  `-ink` (the text's own color) and `-strength` (55%). `share: 1`, `flicker: 45ms` and
  `strength: 100%` scramble every letter. The playground's Motion page has a lab for them.
- `<DecipherStream active={streaming}>` does the same for text still arriving, such as a
  model's reply, each word once as it lands. While `active`, the last word waits until
  it's whole (`wholeWords`), so it never scrambles again with each letter. The block
  around it wraps greedily (`text-wrap-style: auto`), since `pretty` would move earlier
  words to new lines as each one lands. Inside a markdown renderer,
  `useStreamDecipher(streaming)` says when to decipher and
  `decipherChildren(children, deciphering)` deciphers a component's text; give its
  paragraphs `text-wrap-style: auto` too. `enabled={false}`
  shows the text plainly. `readDecipher(element)` reads the settings where text sits.
- `useSmoothText(text, { cps })` reveals text that arrives in bursts at an even pace,
  catching up when it falls far behind: `{ text, done }`.
- `<RollingNumber value={n} />` rolls to a new value like an odometer: only the digits
  that change move, each sliding through the digits on its way (up as the number grows,
  9 turning over to 0; down as it shrinks), all landing together, green or red
  (`--tk-green`, `--tk-red`) until a moment after. Screen readers hear only the new value.
- `wipe(update, origin)` swaps the theme behind a circular reveal (Bureau scans instead).

All of it respects `prefers-reduced-motion`.

## Scenery

```tsx
<Panel>
  <SceneryWindow />                       {/* the theme's scene, fixed to the viewport */}
  …
</Panel>
<SceneryWindow scene="stones" attachment="local" style={{ '--tk-scenery-bayer': 4 }} />
<SceneryBackdrop />
```

One renderer serves the page. Per scene it ray-marches a low-resolution frame, blurs it,
auto-exposes it toward `--tk-scenery-key`, gradient-maps it onto the theme's five inks
and Bayer-dithers it on a grid fixed to the screen. Scenes mark emissive spots in alpha;
those dither into the sixth ink, `--tk-scenery-ember`. Windows only copy crops of the
finished frame, so many windows cost the same as one, and with `fixed` attachment the
picture holds still while the page scrolls over it (scrolling also nudges the camera).

Scenes: `trapper` (tk-ai's original), `grove`, `stones`, `monolith`, `canopy`,
`contour`, `aurora`, and three Korean ones: `peaks` (the sun, moon and five peaks of the
screen behind the Joseon throne, with waterfalls, pines and a rolling sea), `dancheong`
(looking up under a temple's eave corner: banded rafter ends, lotus roundels, lanterns)
and `bojagi` (a ramie patchwork cloth hung in a window). Each is a GLSL file defining `vec4 render(vec2 fragCoord)` on top
of `scenery/shaders/prelude.glsl`; add one by adding to `scenes`.

Knobs, all CSS: `--tk-scenery-scene`, `-attachment`, `-ink-0…4`, `-ember`, `-bayer` (2/4/8),
`-pixel`, `-softness`, `-key`, `-tone-low`, `-tone-high`. Global pause/speed/parallax/debug
live in a zustand store (`setScenerySettings`, `useScenerySettings`).

## Browser notes

WebGL2, view transitions with types, `:active-view-transition-type()`, Web Animations
on view-transition pseudo-elements and CSS nesting are needed for the full effect (current Chrome, Edge,
Safari). WebKit paints a view transition's destination in place as well as in its
snapshot, so a morphing container's destination is cut to the moving frame and the two
coincide. `corner-shape: bevel` is Chromium-only for now; elsewhere corners are simply
rounded. Without WebGL2, windows fall back to a flat ink. Without view transitions,
changes apply at once: popups and their triggers crossfade in place, and layout morphs
(plain Web Animations) still glide.
