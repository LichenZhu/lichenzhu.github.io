# lichenzhu.github.io

Personal academic homepage. Plain static HTML, CSS, and a small amount of
vanilla JavaScript — no build step, no dependencies, no framework.

```
index.html                  homepage — about, recent news, selected publications
publications.html           full publication list
news.html                   full news archive, grouped by year
experience.html             education, experience, honours
404.html                    not-found page (GitHub Pages serves it automatically)
robots.txt                  crawler rules; blocks the named AI training bots
sitemap.xml                 two URLs; bump <lastmod> when you publish changes
assets/
  css/style.css             all styling (one file, sectioned + commented)
  js/main.js                mobile nav, image viewer, BibTeX copy, news toggle, scroll-spy
  js/demos.js               the paper demos on publications.html, built on first open
  js/field.js               the live lattice, switched off: kept, loaded by no page
  images/logos/             Duke / XJTLU / Liverpool marks
  images/profile/           profile photo
  images/publications/      paper figures: <name>.webp (480px list copy) + <name>-lg.webp
  images/demos/             frames cut from the papers' figures for the demos
  files/Lichen_Zhu_CV.pdf   CV
  favicon.svg
data/publications.json      every paper, once; tools/build_pubs.py writes it into the pages
tools/
  build_pubs.py             publications.json -> publications.html + the homepage list
  check.py                  consistency checks; run before every commit
  stamp.py                  dates each page's corner stamp and the sitemap from git
  thumbs.py                 480px list copies of the paper figures (needs Pillow)
  og_card.py                renders the link-preview card (needs Chrome + Pillow)
.github/workflows/check.yml runs tools/check.py on every push and pull request
.nojekyll                   serve files verbatim, skip Jekyll processing
```

## Local preview

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Use a server rather than opening the file
directly, so relative asset paths behave exactly as they will once deployed.

## Design system

Dark-first. `assets/css/style.css` declares the complete dark palette as custom
properties on `:root`; the light theme is a single
`@media (prefers-color-scheme: light)` block that overrides those properties and
nothing else. To retune either theme, edit token values — no rule below section 1
of the stylesheet needs to change. There is no manual toggle; the site follows
the reader's system setting.

**Text is ink or body, and body is close to ink.** Body copy is `#262b33` on
white (14.2:1) and `#ccd3dd` on the dark page (13.2:1). It used to be a
mid-grey (`#474e5c`, and `#a5adbb` on dark) with a lighter `--muted` grey for
every date, venue, author list and label, and a page set mostly in grey read
as timid. Hierarchy now comes from size and weight: headings and names in
`--ink` at 600, roles and dates in `--ink` at 500, everything else in
`--body`. `--muted` still exists, darkened, but only for decoration (the
Academic Service bullet, the scrollbar on hover); no text uses it. Don't
reach for it to make something "secondary"; make it smaller instead.

Three typefaces, three jobs, no overlap — all variable, all **self-hosted**
from `assets/fonts/`, about 120 KB of latin subsets between them:

- **Display** — EB Garamond. The name, page titles, section titles, and the CEI
  unit name in the banner. The choice is institutional, not decorative: Duke's
  own wordmark is set in Garamond LT 3, and EB Garamond is the Garamond in
  Duke's brand palette (it is what `brand.duke.edu` serves as its web serif),
  so the unit name beside the wordmark is drawn in the same letterforms as the
  mark. A Garamond's x-height runs ~15% shorter than a grotesque at the same
  em, which is why `--t-display` exists as a separate step.
- **Sans** — Inter. Prose, UI, and every paper title.
- **Mono** — JetBrains Mono, in two places only: the band headings (mono caps,
  see below) and BibTeX. It used to set every piece of data as well: badges,
  news dates, timeline ranges, honour years, tags, the CV date, the corner
  stamp. Twenty small mono labels, most of them grey, made the page read like
  a terminal printout, so in December 2026 they all moved to Inter. Where
  figures have to line up (a column of dates, a year against the right edge)
  they take Inter's tabular figures instead: the second rule group in
  section 2 of the stylesheet. Don't bring mono back for a new piece of
  metadata.

The files are Google's own woff2 subsets with Google's own `unicode-range`
values, served from this origin instead. Three reasons, in order of weight: a
stylesheet from another host is a render blocker on infrastructure this site
does not control, and costs a DNS lookup and a TLS handshake with two extra
hosts before a glyph arrives; Google Fonts logs the visitor's IP, and a reader
of an academic page should not be announced to an ad company for it; and a
`preload` only helps for same-origin files, which is why `inter-latin` and
`eb-garamond-latin` are preloaded in every head.

`latin-ext` is shipped but never fetched — no page needs a glyph from it yet,
and `unicode-range` means the browser will only pull it if one appears. Every
stack still degrades to system faces, so deleting `assets/fonts/` and the
`@font-face` block leaves a working, if plainer, site.

**The type scale is closed.** `--t-micro` through `--t-display`, and `--lh-*` /
`--tr-*` for line height and tracking, are declared in section 1 and every rule
picks from them. They replaced 31 ad-hoc font sizes and 12 line heights that had
accumulated one iteration at a time. If a new size seems necessary, the scale is
probably wrong — change the token, not the rule.

**Inline links are coloured, not underlined.** A paragraph of prose with four
underlined names in it reads as fencing, so `.prose a` carries the link colour
plus `font-weight: 500`, and the underline appears only on `:hover` /
`:focus-visible`.

For that to work the colour has to be a *link* blue, not a dark navy. Duke Blue
`#012169` is only a small luminance step from the body colour, so an unlined link set
in it just reads as slightly darker text — which is exactly what happened the
first time. `--accent-ink` on the light theme is therefore `#0f62c9`: same hue
family as the banner, 5.8:1 on white, and unmistakably a link. For scale,
jonbarron.info uses `#1772d0` unlined and yueqianlin.com uses `#39c`.

Strict WCAG 1.4.1 wants 3:1 between link and surrounding text before colour may
carry the distinction alone, and on this palette that is unreachable in either
theme: no blue clears 3:1 against the body colour while still clearing 4.5:1
against the page. Since body copy went near-black the gap is 2.45:1 on light
(it was 1.44:1 against the old grey), and on dark `--accent-ink` moved from the
pale `#a6cbff` to a more saturated `#78b4ff` so it stays a link next to the
brighter body copy (1.43:1, 9.3:1 on the page). The weight and the
hover/focus underline are the second cue. Don't drop either.

**The homepage opens straight on About**, level with the top of the photo.
For a while a greeting sat above it ("👋 Hi there! Welcome to my homepage."),
and it was taken out in December 2026: it said nothing the name in the
sidebar and the first sentence of About ("I am Lichen (Julian) Zhu…") do not
already say, and none of eight peer homepages checked (Barron, Yueqian Lin,
Tri Dao, Yang Song, Shunyu Yao, Tianyu Gao, Songyou Peng, Chris Donahue)
opens with one. Don't add it back.

**The homepage is kept compact.** Sections are 56px apart and a heading sits
20px above what it heads (`.section` padding 1.75rem, `.section-head` margin
1.25rem); news items are 0.4rem apart at `--lh-normal`. It used to be 80px and
32px, and at 1440×900 the first screen ran out halfway down the news. Now it
holds About, all six news items and the Selected Publications heading. The
last section has no bottom padding, so the page ends on the list, not on air. The
layout's top padding (2.75rem) is shared by every page and is also the
sidebar's sticky offset, so the rail starts and stays in exactly one place.

**Band headings are mono caps at `--t-title` (17px) in `--ink`**, over a
hairline — Education, Research Experience, Peer-Reviewed, and the homepage's
own section titles. They were 12px in `--muted`, which left the organisation
names inside them (20px ink serif) outweighing their own heading about five
to one.

The fix was the size and the colour, not the typeface. Mono caps is where
this page gets its technical register; an attempt at the display serif here
traded the timidity for something blander. At 17px the caps and the tracking
govern a 20px serif name beneath them without borrowing the serif's
authority. Resist the two obvious "more technical" moves — an accent bar down
the left, a `//` prefix — because accent already means *interactive* and
*ongoing* here, and a third meaning dilutes all of them.

The one label left, "Research Interests" over the tag row, is 14px semibold
`--ink` in the text face. It was 12px grey mono caps, which read as a form
field rather than a statement.

Section headings on the homepage are the title followed by a hairline that runs
to the right edge, with an optional link ("All news →") pinned to the far end.
Inner pages use a `.page-head` (large title + lede) instead, and `.group-title`
for the bands within.

**Education cards** carry three lines in three voices, so the stack cannot
collapse into one block: the institution in the display serif
(`.edu-org`, 20px, `--ink`), its school in the UI face (`.edu-school`, 13px,
`--body`), and the degree below it (`.edu-degree`, 14px, `--ink`, weight
500). Organisation names in the Experience timeline (`.tl-org`) use the same
serif — proper nouns of institutions get the institutional voice, while paper
titles stay in the UI face.

**The institution marks are links** to each university, so `.tl-mark` is an
`<a>` rather than a `<span>`. The images keep `alt=""` — the institution is
named in the heading right beside them — which means the link has no text of
its own, so each one carries an `aria-label`. Drop that and you have three
nameless links. The accent border belongs on the mark's own `:hover` and
`:focus-visible` for the same reason it was taken off the card's hover: accent
means interactive here, and now the mark actually is.

**Colour on that page carries meaning, it is not decoration.** Green
(`--award`) marks a conference distinction — the Oral badge, and the hover
underline on the one award that links to its paper — while gold (`--gold`)
stays on `.edu-honour` for
"First Class Honours": a degree classification reads as a classic distinction
rather than a conference one, so it keeps its own token instead of following
`--award`. The accent marks what is ongoing: `.tl-when--now` on the current
role, matching the accent dot the timeline already puts beside it. Don't spend
any of the three on anything else here.

**Honours & Awards is set the way the CV sets it**: one line per award, all
in ink, the year flush right. The year lands on the same right edge as the
dates in the timeline above, so the page has one column of dates, not two.
The bold goes on the institution (Duke University, Xi'an Jiaotong-Liverpool
University, HumanSys 2026), the same rule as the sidebar, where Duke
University is bold and the role is not. Each line is
`<span class="honor-what">` for the text and `<span class="honor-year">` for
the year; the wrapper is what lets the year hold the first line's right edge
when the text wraps on a phone. Academic Service uses the same markup.

It is still a list and not a ledger. A version with a hairline per row, the
issuer on its own line and a mono figure column was tried once, because six
bullets looked flat next to the card grids and timelines above them, and it
was over-built. Of five peer
sites worth copying, four carry no awards section at all: Jon Barron puts them
as bold parentheticals on the papers, Songyou Peng and Chris Donahue put them
in the news feed, Lilian Weng has none. The one that does keep a section,
Tri Dao's, is plain one-line bullets — "Schmidt Sciences AI2050 Fellowship,
2025." Nobody builds a table for this.

The reason the list reads fine on their sites is that it is not carrying the
weight. The award is on the paper and in the news feed, and the list is the
footnote that repeats it. So **if this block ever looks flat again, the fix is
not in this block.** It is that an award is missing from `.news-list` or from
its paper's `badges` in `data/publications.json`. That is exactly what was
wrong here: the Best Paper Award existed only as a badge, with no news item.

The About prose is **not** a third place for it. Every peer bio checked
(Yueqian Lin, Tianyu Gao, Shunyu Yao, Barron, Yang Song) keeps to the same
shape: where you are and who advises you, what you work on, where you came
from — "Previously, I…". Here "what you work on" is carried by the Research
Interests tags directly under the prose, so the prose itself is two
paragraphs: who and where, then where from. It opens with the name, English
name included — "I am Lichen (Julian) Zhu" — and the JSON-LD carries
`alternateName: "Julian Zhu"` so a search for that name lands here too. None of them attach a paper's acceptance or award to
the description of the research; those live in News and Publications, one
scroll below. The only awards that reach a bio are career-level ones
(Barron's PAMI Young Researcher Award), and they get a plain sentence of
their own. A sentence like "the first of those received the Best Paper Award;
the second is to appear at WACV" was tried here and read as exactly what it
was: a results list wedged into a description.

**Academic Service** is its own block and is meant to stay one or two lines.
Its bullet shares the honours layout but takes a `--muted` dot, not the green
one: reviewing is a role, not a distinction, and the green is spent only on
distinctions.

**Duke.** The header *is* the institutional banner: the lab's lockup on the
left, navigation on the right, one bar. It stays navy in both themes because it
is institutional livery rather than page chrome, so every colour inside
`.site-header` is written against navy directly instead of against a token.

`assets/images/logos/cei-lockup.svg` is the official artwork, taken from
cei.pratt.duke.edu — wordmark, rule and unit name in one vector, already white.
**Don't rebuild it.** The banner used to, out of a PNG wordmark flipped with
`brightness(0) invert(1)`, a hand-drawn rule and the unit name in EB Garamond,
on the reasoning that Duke's wordmark is cut from Garamond LT 3. The real
lockup sets the unit name in caps in Duke's sans; the reasoning was sound and
the reconstruction was still wrong. `duke.png` remains for the Education chip,
where the wordmark does appear on its own.

The lockup is two marks in one file, so it carries two destinations:
`duke.edu` from the wordmark, `cei.pratt.duke.edu` from the unit name. They are
two absolutely positioned hotspots over the single image, split at 28% — the
dividing rect sits at x = 136.53 of a 488.54 viewBox — rather than two cropped
images, which would leave a fractional-pixel seam between the halves. The
`<img>` is decorative (`alt=""`) because the two links carry the names. There is
no hairline on hover (the owner asked for none); a hairline marks the half that
has keyboard focus. The banner no longer links home — `About` already does, and a
Duke lockup that lands on a personal homepage was the wrong promise anyway.

`--duke` is Duke Blue, `#012169`. It is far too dark to carry an
accent on a near-black page, so on the dark theme it stays as the deep plate —
the nav mark, the right end of the top bar — and the working accent is a bright
derivative. On the light theme Duke Blue *is* the accent directly. The 3px
`.duke-bar` fixed across the top of every page is the one piece of unambiguous
university branding; everything else is derived colour.

**Two voices.** `About` stays measured — it is what a prospective advisor or a
reader of your papers lands on. `Outside the Lab` is the one section written
loosely, and it is the only one that should be. Do not let the register bleed
between them.

**No call-to-action buttons.** The CV is a plain link in the sidebar rail,
alongside Email and GitHub — not a download button. This follows what the
best academic homepages actually do: Jon Barron's is `Email / CV / Bio /
Scholar / Twitter / Github` as slash-separated text with no button anywhere,
and Karpathy's is a bare icon row. A gradient CTA is a landing-page device;
on a researcher's page it reads as selling something. If you ever do add a
button, save it for an action that warrants one — booking a meeting, say.

Three effects carry the rest:


- **`.backdrop`** — a fixed dot grid plus one accent bloom, masked to fade out
  below the fold. Purely decorative, `aria-hidden`, `pointer-events: none`.
  It stays still on purpose: nothing animates behind text.
- **The column divider** — a sticky sidebar cannot carry a full-height border,
  so the rule between the two columns is drawn as `.layout::before`.
- **Scroll reveal** — `main.js` adds `.reveal` to a fixed selector list and an
  IntersectionObserver adds `.is-in`. The hidden state is gated behind the `js`
  class *and* backed by a sweep that un-hides anything still invisible on
  screen after load, so content can never be stranded at `opacity: 0`.
  **The sidebar is not on that list**, on purpose: it is identical on every
  page, and animating it on each navigation made the one thing that does not
  change look as though it had just arrived. Only the content column moves.

All three are disabled under `prefers-reduced-motion: reduce`.

## The live lattice (switched off)

**No page loads `assets/js/field.js` any more.** The backdrop is the static CSS
dot grid again, with no animation, no ripples and no response to the pointer.
The file is kept so the effect can come back without being rebuilt; switching
it back on is one line per page, after `main.js`:

    <script src="assets/js/field.js" defer></script>

(`/assets/js/field.js` in `404.html`.) `tools/check.py` treats the file as
referenced on purpose. Everything below describes the script as it was when
it was last live.

The 24px dot grid behind every page is redrawn on a canvas by
`assets/js/field.js` and made to respond, with a finer 12px lattice of grains
under it that only shows where something is happening. No labels, no
captions, no diagram: it is an atmosphere, not a figure.

- **Ripples.** A damped wave equation runs on the fine lattice. Moving the
  mouse drags a wake and a click drops a stone, and **those are the only ways
  a ripple starts.** The whole lattice rides the waves and grains light on
  the moving slopes, so a ripple reads as a ring of light. The edges of the
  window absorb waves instead of reflecting them.
- **Cursor.** Grains round the pointer light, lean away and link into a mesh.
  The glow is strong while the pointer moves and settles to a faint one about
  a second after it stops.
- **Trails.** Lit grains leave an afterglow that halves every 0.9 s. It is the
  one oblique nod to the research (memory that fades), and it has no label.
- **Opening.** On the first page of a visit the dots start scattered, lit, and
  fly home into the grid. It ends there, with no splash.

**Nothing ripples by itself.** An earlier version dropped a stone at the end
of the opening and let a few drops fall on their own while the page sat
untouched. It read as a click nobody made ("鼠标不在这个界面上…就会自动的
出现一个点有水波"), so both are gone. The same goes for a mouse that rests or
leaves the window and reappears far away: a move that comes more than 120 ms
after the last one and lands more than 40 px off is a jump, not a movement,
and makes no wake. A 20-second untouched-page test in real Chrome now shows no
ripple at all after the opening.

**How it treats text.** It answers the same everywhere: round a moving pointer
it is at full strength wherever the pointer is, over a paragraph or not, since
nobody reads while moving the mouse. Away from the pointer, and once it rests,
everything under text (the `TEXT` selector, measured on load, scroll and
resize, feathered over about 24px) shows at 40% with no mesh and no glow. So
a ripple dims under a paragraph and comes back on the other side, and nothing
bright sits behind what is being read. A drag with a button held (a text
selection) makes no glow. Cards and pictures are opaque and need nothing.

Two earlier versions of this file got it wrong, and the fixes are worth
keeping. Holding everything under text completely still left whole regions
(the paragraph, the sidebar, the publication list) dead to the mouse ("有的部分
就不联动了"). Lines drawn from a resting pointer to old traces meant nothing to
anyone ("莫名其妙") and are gone.

Why this and not a figure: six figures came and went (a wave surface, one
paper's chart, a latent-space cloud, a galaxy, a globe of places, a stream of
captioned video frames). The verdict on the last was "不要这么精准": the
homepage wants a feeling, not a project. This grid was the first version and
the one the owner found "有点意思".

Mechanics worth keeping:

- Canvas 2D, no WebGL and no shaders, so nothing can fail to compile.
- The loop stops as soon as nothing visible changes: about 2.5 s after the
  mouse stops, 6 s after a click (while the ring and its trail fade). The stop
  test counts only what can be seen; tests on raw wave height or on sub-pixel
  flicker kept it running for ten seconds and more.
- About 2 ms a frame at 1440x900 on a retina laptop with the pointer sweeping
  the screen and clicking, 3.3 ms at 2560x1440, 1 ms on a phone; 60 fps.
- The canvas is allocated at the tallest the viewport can get; only a width
  change rebuilds it (a phone's address bar fires resize on every scroll).
- Reduced motion or no JavaScript: no canvas, the static CSS grid stays.
- Touch: no cursor glow (a moving finger is a scroll); a tap drops a stone.
- Colours are `--field-lit`, `--field-hot`, `--field-alpha` and
  `--field-blend` (additive light on dark, ink on white).

## Pages, not scroll anchors

The top nav has three items — About, Publications, Experience. `news.html` is
deliberately not among them; it is reached from the homepage's "All news →"
link, and carries a "← Back to homepage" link (`.back-link`) above its title
since the nav offers no obvious way back. The CV is reached from the sidebar rail. Nothing in the nav is a `#` link. Each
page is a complete document — there is no build step and no templating, so the
shared shell is **physically duplicated in every page**:

- `<head>` (only title / description / canonical / og differ)
- the header and its nav list, with `aria-current="page"` on the current item
- the whole `<aside class="sidebar">`
- the footer

**If you change any of those, change them in all four pages.** The sidebar and
the nav list are the two that will bite you. A quick check after editing:

```sh
grep -c 'sidebar-links' index.html publications.html news.html experience.html
```

The homepage is deliberately the fullest page: about, the six most recent
news items, and the four selected publications, each with a link through
to the page that holds the rest. News comes before the papers because it is the
part that changes: a returning visitor meets what is new first. When you add a
news item, put it on `news.html` and mirror it into the homepage's `NEWS`
section if it belongs in the recent six.

**News is for milestones**: acceptances, awards, roles, things that happened.
A paper going up on arXiv is not news here; "X is on arXiv" and "Preprint
released" items were taken out, and the paper's own entry on
`publications.html` is where a preprint lives.

## How the homepage is laid out

Two columns inside `<div class="layout">`:

- **`<aside class="sidebar">`** — photo, name, affiliation, then one list: the
  location (Durham, NC, a plain row with a pin icon, not a link), contact
  links, and the CV. It is `position: sticky`, so it stays put while the right column
  scrolls. Below 820px it becomes a normal block above the content; below 720px
  it goes fully single-column.
- **`<main>`** — About, Recent News, Selected Publications. The inner pages use
  the same two-column layout, with a `.page-head` in place of numbered sections.

Everything personal lives in the sidebar or the footer, so the scrolling column
is nothing but substance.

## Editing content

Every section is wrapped in a banner comment, and the ones you will touch often
contain a boxed `TO ADD A ...` note with the exact block to copy.

| What | Where |
| --- | --- |
| Name, affiliation, photo | `index.html` → `SIDEBAR` |
| Location / Email / GitHub / LinkedIn / Scholar / CV links | `index.html` → `<div class="sidebar-links">` (location is the `.sidebar-place` row) and the footer |
| Biography | `index.html` → `ABOUT` |
| Research interest tags | `index.html` → `<ul class="tags">` |
| Selected publications | `selected` / `selected_order` in `data/publications.json`, then `tools/build_pubs.py` |
| Recent news (6 on the homepage) | `index.html` → `NEWS`, add a `<li>` at the top |
| Hobbies / personal voice | `experience.html` → `OUTSIDE THE LAB` |
| Institution logos | `assets/images/logos/`, shown in `experience.html` |
| Education entries | `experience.html` → `EDUCATION CARDS` |
| All publications | `publications.html`, grouped by status |
| All news | `news.html`, grouped by year |
| Education / experience / awards | `experience.html` |
| Profile photo | replace `assets/images/profile/lichen-zhu.jpg` (square) |
| CV | replace `assets/files/Lichen_Zhu_CV.pdf` (keep the filename) |

### Selected publications

The homepage lists its four papers exactly as `publications.html` does: one
`.entry` row each, figure left and text right (badges, title, authors, full
venue, Paper / BibTeX), stacked figure-on-top under 720px. The differences:
the homepage leaves out the summary, and its list carries
`.entry-list--compact`, which narrows the figure to 184px and tightens the
padding and the gaps between lines, so the four rows take about 790px instead
of 910px. Both come from the same function
in `tools/build_pubs.py`, so a paper cannot look different on the two pages.

This replaced a 2-up grid of cards that opened a dialog on click; the owner
wanted the plain list (December 2026), and the cards, the dialog and the cursor
glow were removed with it. The four are the three accepted papers plus Frame
Phase, set by `selected` and `selected_order` in `data/publications.json`.

### Conventions

- **Your name in an author list** goes in `<span class="author-me">L. Zhu</span>`
  so it renders darker and bolder than the co-authors.
- **Badges** come in three flavours: `badge` (accent, for accepted venues),
  `badge badge--muted` (neutral, for preprints and arXiv), and
  `badge badge--award` (green, for Oral, Spotlight, Best Paper).

  **They are not uppercased.** They used to be, and it overrode how each thing
  writes its own name — HumanSys came out HUMANSYS and arXiv came out ARXIV.
  Write the badge the way its owner writes it; EMNLP stays in capitals because
  it genuinely is an acronym. The section labels above them (`.group-title`,
  `.subsection-title`) do still uppercase, because those are labels rather than
  names.
- **BibTeX** goes in a `<details class="bibtex">` *inside* the `.entry-links`
  row — closed it is one more pill, open it takes a row of its own. It needs no
  JavaScript; `main.js` only adds the copy button, through one delegated click
  handler.

  **Equal contribution** is `"equal": true` on the authors who share it. The
  generator stars them and states the convention once above the first band on
  `publications.html`; the homepage carries its own copy as a footnote under
  the selected list (`.equal-note--foot`). Either way the legend goes on its own line, never trailing the author list.

  **Paste the text from `arxiv.org/bibtex/<id>`, do not write it by hand.** Only
  the two arXiv papers carry a block, because those are the only two with an
  authoritative entry to copy; a citation someone pastes into a paper must not
  be something this site guessed. Add the rest when the proceedings appear.
- **Missing links are fine.** Delete any `Paper` / `Code` / `Project` / `Demo`
  pill you don't have; the row is a flex container, so nothing else moves.
- **No teaser image?** Leave `figure` out of the paper in
  `data/publications.json`; the generator gives the row `entry--notease`.
- **Older news** is hidden behind the "Show earlier news" button: give the `<li>`
  `class="news-more"` and the `hidden` attribute.
- **Outside the Lab** runs full width: prose, then the `.interests` row, then
  the `.gallery`. **The interest icons are inline SVG** — no icon font, no extra
  request, `stroke="currentColor"` so both themes are handled for free, and
  `stroke-width="1.7"` to match the sidebar set. Draw a new one at 24×24 and
  check it at 15px before shipping: the first basketball had arcs so shallow it
  read as a crosshair at that size.
- **The gallery keeps two files per photo.** `<name>.webp` is a 440px thumbnail,
  lazy-loaded, and `<name>-lg.webp` is the 1200px version fetched only when a
  photo is opened — 160 KB on the page instead of 1.1 MB. Tiles are square with
  `object-fit: cover` because the set mixes landscape and portrait.
- **Each tile is a real `<a>` to the full image**, so with scripting off a click
  simply opens the file. `main.js` intercepts it and opens a `<dialog>`, which
  brings the focus trap, Escape and scroll lock along for free. To add a photo, drop both sizes in
  `assets/images/life/gallery/` and add one `<li>`.
- **Strip the EXIF.** Every photo here went through a fresh pixel buffer, so no
  camera data and no GPS ships. Phone photos carry coordinates.
- **Convert the colour profile first, then strip.** The fresh buffer drops the
  ICC profile along with the EXIF, and a browser treats an untagged JPEG as
  sRGB. Lightroom and recent iPhones export in Display P3, so stripping
  without converting shifts every colour. Run it through
  `ImageCms.profileToProfile(img, <embedded profile>, sRGB)` before the copy.
  `humansys-talk.jpg` came from a P3 Sony export, and that is how it was done.
- **A news item on `news.html` can carry a photo.** The homepage feed stays text
  only. Add a `<figure class="news-photo">` as the
  *third* child of the `<li>` — it is pinned to grid column 2 so it lands under
  the sentence, not under the date. Photos are normalised by height rather than
  cropped to a shared ratio, so landscape and portrait shots can sit in the same
  feed without anyone losing their head. **Two photographs on one entry**: add
  `news-photo--pair` to the figure and a second `<img>`. Because they are
  already height-normalised, a 3:4 portrait and a 4:3 landscape line up along
  both edges without either being cropped; the modifier only puts them in a row
  and lets them wrap on a phone. The `<figcaption>` is a place, in the
  text face at 13px. Run new photos through
  `assets/images/life/` at ≤900px on the long edge, quality 82, **and strip the
  EXIF** — phone photos carry GPS coordinates.
- **Teaser figures** live in `assets/images/publications/` and come in two
  kinds. Real figures exported from the papers are `<name>-lg.webp` at ~1500px
  on the long edge, quality 90 — WebP because these are dense diagrams whose
  text has to stay sharp, and a PNG of the same figure runs six times larger.
  **The lists load a 480px copy, `<name>.webp`**, made by `tools/thumbs.py`:
  a figure is drawn 184 to 216px wide there, and the full exports cost about
  100 KB each, so the homepage alone was fetching ~390 KB of figures to show
  them as thumbnails (now ~70 KB). `srcset` hands a phone, where the figure is
  nearly full width, the full export instead. **Clicking a figure opens the
  full export** in the same viewer as the gallery photos (`main.js` builds one
  `<dialog class="viewer">` on first use; with scripting off the link just
  opens the file). The rest
  are 16:10 SVGs drawn for this site, sharing a palette declared inline in each
  file: `#8892a0` for structure, `#3d8bf0` for the highlighted path, `#d98b6a`
  for the failure case.

  **Every figure sits on a white plate in both themes** (`--fig-bg`,
  `--fig-line`). A paper figure arrives with a white ground and dark text
  printed onto it, and often photographs inside — there is nothing to key out
  and no `invert()` that survives. Rather than let half the grid go white and
  half stay transparent, they all get the same plate. It also hides the
  letterboxing, since a 2.8:1 figure and a 1.2:1 figure blend into a ground the
  same colour as their own. Drop a new figure in at any aspect ratio;
  `object-fit: contain` handles the rest.

  A paper with no figure worth showing can carry its university mark instead:
  `class="fig-mark"` on the `<img>`, which adds the extra padding a logo needs
  so it reads as a mark rather than a block. `publications.html` does this for
  the undergraduate dissertation.
- **`.section-title` does not set `white-space: nowrap`.** It used to, and
  "Selected Publications" sets 264px at this tracking — with `.section-rule`
  already shrunk to nothing, the "All publications →" link was pushed 57px
  past the container at 390px and the homepage scrolled sideways. There is no
  breakpoint for this, and there should not be: the rule is `flex: 1` from a
  zero basis, so it surrenders its width first and the title wraps only at the
  widths where it truly cannot fit — below about 420px, and nowhere else.
- **The favicon** (`assets/favicon.svg`) is a Z built from two accent bars and a
  white diagonal — three shapes, so it survives 16px in a browser tab. The same
  mark is the tab icon only; the banner carries the lab's lockup instead.

## Institution logos

`assets/images/logos/` holds the four real marks:

| File | Source | Notes |
| --- | --- | --- |
| `cei-lockup.svg` | `cei-logo-white.svg` from cei.pratt.duke.edu | the banner lockup; white already, don't recolour or split it |
| `duke.png` | Duke wordmark, navy `#012169` | transparent PNG, cropped to the ink and downscaled to 720px |
| `xjtlu.png` | XJTLU shield | supplied as a white-background JPEG, cropped to the mark, downscaled to 360px |
| `liverpool.svg` | <https://www.liverpool.ac.uk/logo-size-test/> `full-colour.svg` | **`width`/`height` were added to the root `<svg>`** |

That last point matters. The file Liverpool serves declares only a `viewBox`,
and with no intrinsic dimensions its width collapses to nothing under
height-based sizing — the chip renders empty. If you ever re-download it, add
`width="566.9" height="144.7"` to the `<svg>` element again.

The three chip marks have wildly different proportions — a 2.3:1 wordmark, a 0.8:1
shield, a 3.9:1 lockup. They are handled like this:

- Each sits in a **white chip** (`.tl-mark`) of uniform height. All three are
  dark-on-light artwork, and a white chip is the only treatment that carries
  every one of them without recolouring somebody's trademark. On the dark theme
  the chip is held just under full brightness so it does not glare.
- Education is a **card grid**, not timeline rows. Each card carries its own
  logo row, so a 94px Duke chip and a 230px XJTLU + Liverpool pair never have to
  line up with each other — which is exactly what went wrong when they were rows.
- Marks are normalised by **height, not by box**. Wordmarks get 30px; add
  `tl-mark--tall` for a portrait mark like the XJTLU shield and it gets 42px, so
  every chip carries the same optical weight.

Logos use `alt=""` on purpose: the organisation name is in the heading directly
beneath, so alt text would just make a screen reader say it twice. The one in
`.duke-bar` is the exception — it carries `alt="Duke University"`, because there
is no adjacent text naming it.

**No middle dots.** `·` is not used as a separator anywhere. Where one piece of
metadata sits beside another — a place beside a date range, a review status
beside a venue — they are separate elements with space between them
(`.tl-place` / `.tl-when`, or two `.badge`s), not one string glued with
punctuation. Keep it that way when you add entries.

**No em dashes.** `—` does not appear in anything a reader or a crawler sees:
body text, `<title>`, `og:title`, `alt`, or the JSON-LD. Where a dash joined
two sentences, it is a full stop; where it introduced a consequence, a comma;
where it bracketed an aside, parentheses. Titles use a pipe:
"Publications | Lichen Zhu". En dashes in ranges ("Sep 2025 – Jul 2027",
"400–560 ms") are a different character and stay. Comments, the stylesheet
and this file are exempt, and `tools/check.py` enforces the rest.

## The corner stamp

Every page carries an "Updated YYYY-MM-DD" badge — pinned bottom-right on
desktop, and in the flow above the footer on a phone, where a fixed pill would
sit on top of the content.

There is no build step, so the date is written into each page. It used to be one
value copied into all five, which meant it said the same thing everywhere and
was wrong the moment a single page changed. `tools/stamp.py` reads the real date
out of git instead — the last commit that touched that file, or today if the
file has uncommitted changes, since that is the date the edit in progress will
land on:

```sh
python3 tools/stamp.py          # rewrite the stamps, the CV date and the sitemap
python3 tools/stamp.py --check  # report drift, change nothing, exit 1 if any
```

It maintains two other dates from the same source. The `Aug 2026` beside the
**Curriculum Vitae** link comes from the PDF's own git history — a CV with no
date on it could be three years old, which is why `tridao.me` prints "CV
(updated 01/2026)". And every `<lastmod>` in `sitemap.xml` is set from the page
its `<loc>` points at, so the three dates on this site can no longer disagree
with each other.

The script is a convenience, not a dependency: the site is complete without ever
running it. Run it as the last thing before a commit.

**Every publication entry has an `id`** (`memory-compression`, `absent-answer`,
`semantic-unit-aggregation`, `keyframe-sampling`, `stylevar`, `credit-risk`), so
a single paper can be linked to directly: `publications.html#absent-answer`.
Keep the id when you edit an entry — an id that changes is a link that breaks.

## Crawlers and structured data

- `robots.txt` follows one rule: **block training, allow reading.** Blocking a
  crawler that builds a training corpus costs nothing, because nobody finds a
  person through a training set. Blocking a crawler that fetches this page
  because a reader asked an assistant about it costs the whole point of the
  page. They are separate crawlers with separate names, so `ChatGPT-User`,
  `OAI-SearchBot`, `Claude-User`, `Claude-SearchBot`, `PerplexityBot`,
  `Perplexity-User` and `Gemini-Deep-Research` are named as allowed, while
  `GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended`, `Applebot-Extended`,
  `Bytespider` and the rest stay blocked.

  Two things to keep in mind when editing it. **Do not name `Applebot`** — it is
  already covered by the wildcard, and a parser that matches on prefix rather
  than on the longest name would let `Applebot-Extended` through on Applebot's
  rule. That exact bug was in the file for one commit. And **a blocklist is
  always one name behind** whatever launched last week; anything unnamed is
  allowed by `User-agent: *`.
- Each page carries `<meta name="robots" content="index, follow, noai, noimageai">`
  for agents that read markup rather than `robots.txt`.
- **The link preview is `assets/images/og-card.jpg`** (1200x630, set as
  `og:image` with `twitter:card` `summary_large_image` on every page). It is
  rendered from the site's own fonts, lockup and photo by
  `python3 tools/og_card.py`; re-run it after changing the photo, the role line
  or the research-interest tags, which the script keeps its own copy of. The
  square photo it replaced was cropped or shrunk to a thumbnail by most
  platforms. Platforms cache previews for days; LinkedIn's Post Inspector and
  Facebook's Sharing Debugger force a refresh.
- `index.html` ends with a JSON-LD `@graph`: a `Person`, a `WebSite`, and one
  `ScholarlyArticle` per selected paper. **Mirror any change you make to the
  selected publications there**, or search engines will see a stale list.

## Before you publish — things to check

- [ ] **News dates** were inferred from the CV; verify each one.
- [ ] **Author names** use the abbreviated CV form (`Y. Lin`). Expand them to
      full names if you prefer.
- [ ] **`sitemap.xml`** needs a new `<url>` for any page you add. The
      `<lastmod>` dates are handled by `tools/stamp.py`.
- [ ] **Corner stamps** — run `python3 tools/stamp.py` before committing.

## Publications come from one pool

Every paper used to be written twice — a card in `index.html` and an entry in
`publications.html` — with title, authors, venue, summary, figure, links and
BibTeX duplicated between them. `data/publications.json` is the single copy
now, and `tools/build_pubs.py` writes it into both pages between markers:

```sh
python3 tools/build_pubs.py          # rewrite the generated regions
python3 tools/build_pubs.py --check  # report drift, change nothing
```

**The pool holds data, not markup.** Every tag is produced by the generator:
a title is `title` plus an optional `url`, authors are
`[{name, me, equal}]` — `me` gets `.author-me`, `equal` gets the asterisk, and
the "* equal contribution" note appears by itself as soon as any author
carries one — and a venue is `{name, detail}`. The only tags left in the JSON
are inside `bibtex`, which is a verbatim code block, and `figure.cls`, the
escape hatch the one university mark uses.

To add a paper, add one object to `papers`, put its id in `order` where it
should appear, and run the script. `selected` (and `selected_order`) control
whether it also shows on the homepage — the homepage is a selection, not the
whole list, so adding a paper does not disturb it unless you ask.

**This is not a build step for the site.** What ships is still plain static
HTML, and a visitor never needs this to have run —
GitHub Pages serves the committed files. It is a build step for the *author*,
and `tools/check.py` fails when the pages and the pool disagree, so forgetting
to run it is a caught error rather than a silent one.

Only the regions between `<!-- GENERATED: ... -->` and `<!-- /GENERATED: ... -->`
are touched. Edit inside them and the next run overwrites you; everything else
on both pages is hand-written as before.

## Paper demos

Five papers on `publications.html` carry a **Try it** pill after BibTeX. It
opens a small hands-on version of the paper's main finding, so a visitor can
see the result in a few seconds instead of reading the abstract for it.

| Paper | What the reader does | Numbers from |
|---|---|---|
| Allergy (HumanSys 2026) | compresses the memory after or before the question arrives, then slides the budget until the allergy comes back | Table 1, Table 4, Fig. 1 |
| Frame phase | moves the 8-frame grid by a third of a step and watches the answer flip; compares four samplers already in deployment | Fig. 1, Fig. 2, Table 1B |
| Absent answer (EMNLP 2026) | answers a question whose right option was removed, then sees how often 11 models notice, in four settings | Table 1, Fig. 1, Fig. 5 |
| Keyframe sampling (WACV 2027) | picks the frame they would keep, then sees which one CLIP and the evidence score rank first; accuracy by frame budget | Fig. 1, Table 6 |
| Turn-taking | plays a handover between people and between two speech models, then answers A themselves and sees where they land | Table 1 |

The rules every demo keeps:

- **Every number is one the paper reports**, and each panel names the table or
  figure under it. What is drawn rather than measured (grid ticks, turn
  lengths, word timings) says so in the same line.
- **Images are the papers' own frames**, cut from the arXiv PDFs with
  `pdfimages` and saved as WebP in `assets/images/demos/`. The PDFs and the raw
  extractions are in `_source/papers/` and `_source/demos/`.
- **Nothing moves on its own.** Each change follows a click, a key or the
  slider; with reduced motion the transitions are off and the turn-taking
  playback jumps to its end.
- **The page pays nothing until someone asks.** The pill is a `<details>`, like
  BibTeX, and `demos.js` builds the panel the first time it opens. Without
  script the pills are hidden (`.js .demo`), since there would be nothing to try.
- **Publications page only.** `build_pubs.py` never puts a pill on the homepage.

To add one, write a builder in `demos.js`, register it in `DEMOS` under the
paper's id, and set `"demo": true` on the paper in `data/publications.json`. A
pill whose id has no builder removes itself. Styles are section 8c of the
stylesheet. The panel lays itself out by its own width with container queries,
because it sits in the text column beside the figure on a desktop and spans the
screen on a phone; `--good` and `--bad` are its two colours, for a fact kept or
an answer right, and a fact evicted or an answer wrong.

## Keeping the five pages honest

There is no template engine, so the head, banner, sidebar and footer are
repeated in every page. That is the one real cost of having no build step, and
it has bitten twice: the corner stamp was copied into all five and went stale,
and `.subsection-title` drifted away from `.group-title` until only one of them
still had its hairline.

`tools/check.py` is the cheap half of a template engine. It cannot assemble the
pages, but it refuses to let them disagree:

```sh
python3 tools/check.py
```

It checks that the four repeated blocks are identical once `aria-current` and
404's absolute paths are normalised away; that every local link resolves and no
asset is unreferenced; that no middle dot, em dash, placeholder or straight
apostrophe has crept into visible prose, including the text the demos write
from script; that every page parses, has exactly one `<h1>`
and skips no heading level; that the stylesheet's braces balance and no class
is declared without being used (a class a script adds counts as used); and
that the stamps, the CV date and the sitemap all agree.

GitHub runs the same script on every push to `main` and on pull requests
(`.github/workflows/check.yml`), so an edit made in the web editor or on
another machine is checked too. It does not hold back the deploy; a failure
shows as a red cross on the commit, and the log names the check that failed. It exits non-zero, so it can gate a commit.

The first run found that `404.html` had no `nav-toggle` — which meant that
below 720px, where `.nav-list` is `display: none` until the toggle opens it,
the error page had no navigation at all.

## Files that are not deployed

`_source/` holds the full-resolution originals — the photographs off the phone,
the figures exported from the papers, and in `_source/papers/` the arXiv PDFs
the rest were cut out of. It is git-ignored; the web-ready derivatives under
`assets/images/` are what ship. Keep it if you might re-crop or re-export,
delete it if you have the originals elsewhere.

To pull a figure out of a paper: `pdftoppm -r 400 -f <page> -l <page> -png
paper.pdf out` renders the page, then crop to the figure and save it as WebP at
about 1500px on the long edge, quality 90.

## If the site stops loading

`https://lichenzhu.github.io/` returning **"Site not found · GitHub Pages"** —
GitHub's own 404, about 9 KB, not the `404.html` in this repo — means Pages is
not serving the repository at all. It is not a content problem, and nothing in
here will fix it.

The usual cause is that the repository was made **private**. Pages is disabled
when that happens, and **making the repository public again does not turn it
back on**. Re-select the source by hand:

1. `https://github.com/LichenZhu/lichenzhu.github.io/settings/pages`
2. **Build and deployment → Source**: *Deploy from a branch*
3. **Branch**: `main`, folder `/ (root)` → **Save**
4. Give it a minute or two; the page then shows the live URL with a green tick.

To tell the two kinds of failure apart:

```sh
curl -sI https://lichenzhu.github.io/ | head -1     # 200 = Pages is running
curl -s  https://lichenzhu.github.io/ | grep -c 'Site not found'   # 1 = Pages is off
```

A 404 from *our* `404.html` is a broken link. "Site not found" is Pages itself.

## Deploying

The repository is served by GitHub Pages, so pushing to the default branch
publishes the site:

```sh
git add -A
git commit -m "Update site"
git push
```

Live at <https://lichenzhu.github.io/> within a minute or so. If Pages is not
enabled yet: repository **Settings → Pages → Source: Deploy from a branch →
`main` / `(root)`**.
