# Writing

## The voice

The site already has one. Match it; do not import a house style from somewhere else.

- **Plain, short, declarative.** "It asks before it changes anything." One idea a sentence.
- **Concrete over impressive.** "70 house checks read the whole house every six hours", not
  "comprehensive monitoring". A number, a name or an example beats an adjective every time.
- **Say what it does before how to set it.** The reader decides whether to keep reading in
  the first two lines.
- **Honest about limits.** If it is experimental, needs a backup first, or does not work on
  32-bit boards, say so where the reader will hit it, not in a footnote.
- **Second person for the reader, first person for Ben.** "Restart Home Assistant once."
  "Mine sits about 55 inches up." A project guide is one person showing what they built.
- **Present tense, active voice.** "brAIn snapshots the file", not "the file will be
  snapshotted".
- **Explain the why when a step looks optional or odd.** "Print the 15° first" is better
  with its reason attached.

Do not write: praise for the product ("powerful", "seamless", "robust", "blazing"), filler
("simply", "just", "of course", "it's worth noting", "in order to"), promises about ease
("easy", "effortless": the reader who is stuck reads that as their fault), a closing summary
that repeats the page, or a question as a heading when a statement would do.

## Words

| Write | Not | Because |
| --- | --- | --- |
| **Select** a button on a screen | click, press | Works for mouse, touch and keyboard |
| **Tap** only when it is a phone | | |
| **Settings › System › Backups** | Settings > System -> Backups | Bold, with `›`, exactly as the screen spells it |
| app (for a Home Assistant add-on) where the site already does | switching between "add-on", "app" and "integration" for one thing | Follow the page you are editing and Home Assistant's current word |
| `code font` for anything typed, named in YAML, or a file path | bold or quotes for those | |
| the name on the button | a paraphrase of it | The reader searches the screen for the word you wrote |

Spelling: follow the page you are editing. The site is mixed between British and American
spelling; do not convert a page in passing, and do not mix within one.

Use one name for one thing through a page and across pages. If the app calls it a "finding",
it is never also an "alert", an "issue" and a "notification".

## The four kinds of page

Decide which one you are writing before you start. Most bad pages are two of these mixed
together: a tutorial that stops to list every option, or a reference that argues.

| Kind | The reader says | Shape | On this site |
| --- | --- | --- | --- |
| **Tutorial** | "Show me it working" | One path, start to a result they can see. No choices, no alternatives, no theory. Every step has a visible outcome. | `quickstart.mdx`, a project build guide |
| **How-to** | "I need to do X" | Title is the task. Assumes the basics. Steps only; branches are allowed where the reader's situation differs. | `automate.mdx`, `voice.mdx` sections |
| **Reference** | "What exactly is the value of Y" | Tables and lists in the order of the thing itself (the options screen, the alphabet). Complete, terse, no narrative. Every row has the default and the unit. | `reference/` |
| **Explanation** | "Why does it work like this" | Prose. Context, trade-offs, what was tried. No steps. | `under-the-hood.mdx`, `safety.mdx` |

A consolidated page may hold sections of different kinds. Keep each section one kind, and
give it a heading that will survive as an anchor: other pages, the apps themselves and old
URLs link to these.

### Tutorial and how-to shape

1. A one-paragraph lede: what they will have at the end and roughly how long it takes.
2. **What you need**: a short table. Versions, hardware, accounts. Nothing surprising later.
3. The steps, in `<Steps>`. Each step: the action in bold, then what happens. One action a
   step. The thing to copy is in a code block with a `title`.
4. **Check it worked**: what they should now see. A tutorial without this leaves the reader
   unsure they are done.
5. Where to go next: two or three links, not a sitemap.

Put a warning before the step it applies to, never after.

### Reference shape

One table per group, with the same columns throughout: name, what it does, default, allowed
values. If a value has consequences ("turning this off stops the usage sensors"), that goes
in the row. Generate from the source where you can, and say in a comment which file it was
read from so the next edit checks the same place.

### Project guide shape

Follow `projects/tablet-wall-mount/index.mdx`: a two-sentence opening that says what it is
and why it is good, photos, **What it does** as bolded benefit bullets, the decision the
builder must make first, parts, printing, assembly in `<Steps>`, then `ProjectFiles`.
Category and tags live in the folder's `README.md`, never in the page.

## READMEs (GitHub)

A README answers, in this order, with nothing above the first answer but the name:

1. **What is it**, in one sentence a stranger understands, and one picture or GIF if it has
   a face.
2. **Why would I want it**: three to five concrete things it does.
3. **Install**: the shortest path that works, copy-pasteable, with the one prerequisite that
   catches people.
4. **Use**: the smallest real example.
5. **Where the full docs are**: a link to the site, not a copy of it.
6. Status and limits (experimental, platforms), then contributing and licence.

Badges only if they tell the reader something they will act on. No table of contents under
about two screens. The README and the site must not both be the source for the same fact:
the README carries the pitch and the install, the site carries the rest.

## Changelogs

Keep a Changelog order: Added, Changed, Removed, Fixed, Security, empty ones left out.
Write each line for the person using the thing: lead with a bolded plain statement of what
is different for them, then what was wrong if it was a fix. "**Labels print at the right
length.** A 62 mm roll was read as 54 mm" beats "fix roll width calc". Internal refactors
are not entries.

## Descriptions and titles

- `title` is what the page is, in the reader's words, under about 40 characters. It is the
  H1, the sidebar label unless overridden, and the search result.
- `description` is one or two full sentences saying what the page lets you do. It is the
  search snippet, the link preview and what an AI assistant reads first. Write it last.
  Quote the whole value if it contains a colon.
- Headings are sentence case, statements, and specific enough to be useful alone in the
  table of contents: "Updating" not "More".

## Writing for people and for machines

Assistants now read these pages as often as people do, and the same habits serve both:
answer in the first sentence under a heading, keep facts in body text rather than only in a
picture or an aside, give every image real alt text, and prefer a table for anything with
more than two attributes.
