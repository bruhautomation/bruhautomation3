# Design and motion

Documentation is read, not admired. Design work on this site has two different jobs, and
they get different amounts of freedom.

| Surface | Job | Freedom |
| --- | --- | --- |
| A docs page (a guide, a reference) | Get out of the way of the words | Almost none. Starlight's layout, the site's tokens, no decoration. |
| A landing page (an app's overview, the home page) | Show what the thing is in ten seconds | Real. One strong idea, built from the product itself. |

## Docs pages

- Body text stays within Starlight's content width. Do not widen it: lines over about 80
  characters are slower to read.
- Hierarchy comes from headings and spacing, not from boxes. If a section needs a card to
  look important, the heading is wrong.
- One picture that shows the real thing beats three decorative ones. Screenshots are
  cropped to the part being discussed, in both themes when the UI differs, as `.webp`.
- No animation in the reading column, other than what answers the reader's own action
  (a tab switching, a details opening, a copy button confirming).

## Landing pages

Start from the subject, not from a template. brAIn's overview works because its hero types
a real question and shows the real answer: the demo is the product. For a new landing page,
find the equivalent: the print coming off the printer, the light show following the song,
the label being designed.

Before building, write a four-line plan and check it against the page you would have made
for any other app. If it is the same page with the nouns swapped, change it.

- **Colour**: Starlight's variables plus the app's own accent or two. Define them once as
  custom properties with a light-theme override, as `site/styles/brain.css` does.
- **Type**: the site's type. Size and weight carry the hierarchy.
- **Layout**: one sentence describing the idea.
- **The one memorable thing**: spend the boldness in one place and keep the rest quiet.

Signs a page was assembled rather than designed, to avoid unless the content truly calls for
them: a grid of identical rounded cards with the same shadow; an all-caps tracked label over
every heading; one word of the headline in a gradient; numbered markers (01, 02, 03) on
things that are not a sequence; "→" on every link; a big number with a small label and
nothing behind the number.

Copy on a landing page follows `writing.md` even more strictly. A claim there is a number
that can be checked against the app ("70 house checks"), or it is cut.

## Motion

The rules the site already follows (`site/styles/brain.css`, `site/components/brain/Motion.astro`).
Keep to them:

1. **Nothing is hidden unless the script that reveals it has run.** Start states live under
   a class the script puts on `<html>`. With scripts off, or the script failing, the page
   shows everything.
2. **Reduced motion is respected in full.** With `prefers-reduced-motion: reduce`, nothing
   is hidden, nothing loops, and demos are shown finished.
3. **Only `transform` and `opacity` animate.** Never a property that changes layout: the
   page must not move under someone who is reading it. Reserve the space first.
4. **One orchestrated moment a page.** A hero that plays once is a moment. Every section
   sliding up as it scrolls in is noise; if a reveal is used, it is short (under 0.7s),
   subtle (a few pixels), and happens once.
5. **Motion that explains beats motion that decorates.** A chart drawing its line, a
   progress bar filling, a prompt being typed and answered: each shows how the thing
   behaves. A floating blob shows nothing.
6. **Loops are slow, small, and stop.** Pause when off screen (IntersectionObserver) and
   when the tab is hidden. Nothing loops beside text the reader is meant to read.
7. **Hover effects go inside `@media (hover: hover)`** so they do not stick after a tap.
8. **Theme changes apply in one frame.** No transition on colours that the theme toggles.

## Fast

A static Starlight page starts fast. The work is not making it slow.

- No client framework for something CSS or forty lines of script can do. A component with
  no interaction ships no JavaScript at all: keep it that way.
- Heavy things load when needed: the three.js viewer only on pages with a model, and only
  when it scrolls into view. A script for one app's pages loads on that app's pages only.
- Images go through `astro:assets` so they are resized, converted and given dimensions.
  Width and height on every image: an image without them shifts the page as it loads.
  Screenshots as `.webp`. A hero image is loaded eagerly; everything else lazily.
- No web font beyond what the site already ships. No third-party script without a reason
  written beside it in `astro.config.mjs`, as the existing ones have.
- Measure rather than assume, on the built site (`npm run build && npm run preview`), with
  Lighthouse through the pre-installed Chromium. Watch layout shift and blocking time on a
  landing page after adding anything to it.

## Page transitions

Starlight is a multi-page site: every navigation is a full page load, which is already
quick. Cross-page animation has two routes:

- **Native cross-document view transitions** (`@view-transition { navigation: auto; }` in
  CSS). No JavaScript, no change to how pages load, ignored by browsers without support,
  and switched off under reduced motion with one media query. This is the route to try
  first. Keep it to a short cross-fade of the content column, with the sidebar and header
  given their own `view-transition-name` so they hold still.
- **Astro's client router.** Starlight does not support it officially. It turns the site
  into a single-page app, and scripts that run once per page load (the theme toggle, the
  sidebar's saved state, Pagefind, the pending switch, the 3D viewer, Motion) each need
  reworking. Do not add it for a fade.

Either way, test: back and forward, a link to an anchor, the sidebar keeping its scroll
position, search, and the theme toggle on the second page visited.

## Easy to navigate

- A reader lands on a deep page from a search engine. Every page must make sense on its
  own, and say in its first lines what it is part of.
- Sidebar labels are short enough not to wrap, and no two are the same.
- Fewer, fuller pages beat many thin ones: brAIn's docs went from 77 pages to 16 and got
  easier to use. Split a page when two different readers want its halves, not when it is
  long. A long page with good headings has a table of contents and one search hit.
- The first screen of an app's docs offers the three things people come for: what it is,
  how to install it, and where the reference is.
- Search is how most people navigate. It indexes titles, headings and descriptions most
  heavily, so write those in the words a reader would type.
