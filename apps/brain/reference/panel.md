---
title: The panel and its settings
description: brAIn's tabs, every section of ⚙ Settings, the settings the panel stores itself, the token budget, which model does which job, and the phone layout.
---

## The panel

brAIn has one sidebar entry.

| Tab | Section | What it is | |
|-----|------|-----------|---|
| **Morph UI** | Home | The Morph dashboard, while it is on in ⚙ › Features | [Morph](/brain/morph/) |
| **Insights** | **Cards** | Your insight cards, the deep review and suggested cards | [Insights](/brain/insights/) |
| | **Needs you** | Every decision waiting on you, and To Do | [Needs you](/brain/needs-you/) |
| | **History** | What you answered: Snoozed, Ignored, Done, Set aside by brAIn | [Needs you](/brain/needs-you/#history) |
| **Ask** | Chat / Classic | Claude Code as a chat or a true terminal | [Ask](/brain/terminal/) |
| **Memory** | **Knowledge** | Every fact brAIn holds, the memory document, and a Teach box | [Memory](/brain/memory/) |
| | **Timeline** | What the house is doing now, and what caused each change | [Timeline](/brain/activity/) |
| | **House book** | How this house works, chapter by chapter | [Upkeep](/brain/upkeep/#the-house-book) |

The number on Insights is how many cards are waiting on you. Old links to the Findings, To-do, Proposals, Upkeep or Ideas panes open Insights. An old link to History opens Insights › History.

### ⚙ Settings

| Section | What's in it |
| --- | --- |
| **Features** | The [four switches](/brain/features/). |
| **Dashboard** | The Morph dashboard's own settings, history and code changes (while it is on). |
| **Account** | Signed in or not, **Recheck**, **Sign in again**, **Sign out**, and sharing the login with the other BRUH apps. |
| **Model & usage** | The model and how hard brAIn thinks, this session's and week's usage, your plan, **Automatic insights** and the share of each 5-hour session they may use, and how insight cards get their data and refresh. |
| **Permissions** | *Ask first*, *Act* or *No limits*; **Talk it through in chat**; house rules; which face Ask opens in and how many conversations keep a live process. |
| **Notifications** | What deserves a notification, in your words, and **Say urgent problems aloud**. |
| **Cameras & calendars** | Which cameras brAIn may look through on its own, and which calendars it may read. |
| **Personality** | The name, spoken voice and personality, and the assistant's own sections. [Learning →](/brain/learning/#shaping-who-it-is) |
| **Instructions** | What brAIn tells Claude, and your own additions. |
| **Diagnostics** | **Run all tests**, what is wrong right now, how right each kind of report has been, the measurements, the overnight check, who can reach the house, and **Report a problem**. [Deep Check & Rehearsal →](/brain/doctor/) |
| **Developer** | **Rehearse the house checks**, **Keep copies of card runs** ([capture](/brain/corpus/#capture)), and the [development loop](/brain/development-loop/)'s repository, token, streams and limits. |
| **Guide** | The full documentation, searchable and offline. |
| **Minecraft** | The companion's settings, shown only with BRUH Minecraft installed. |

![⚙ › Model & usage: "brAIn is working normally.", this session's and this week's usage bars, the Claude subscription picker, the model choice (CLI default, Opus, Sonnet, Haiku), how hard brAIn thinks (Light, Normal, Generous), the Automatic insights switch with its share of each 5-hour session, and the insight card settings](../images/settings-usage.webp)

### Panel settings

Stored by the panel, not the Configuration tab. They take effect without a restart.

| Setting | Values | Default | What it does |
|---------|--------|---------|--------------|
| `auto_enabled` | on / off | on | **Automatic insights**: the master pause for all scheduled work. Pressing something always runs. |
| `plan` | `pro`, `max5`, `max20` | `pro` | Your Claude plan, used only to estimate a session window when there is no real figure to read. |
| `budget_percent` | 5–100, or no limit | 25 | How much of each 5-hour session scheduled work may spend. |
| `thinking` | `light`, `normal`, `generous` | `normal` | Steps every job's model tier down where a wrong answer is cheap, or up where reasoning counts. |
| `dangerously_skip_permissions` / `yolo_mode` | on / off | off | The *Act* and *No limits* levels in ⚙ › Permissions. |
| `talk_first` | on / off | off | Send what would become a draft to the chat instead. |
| `terminal_ui` | `chat`, `classic` | | Which face Ask opens in. |
| `chat_model` | a model id, or unset | unset | The chat's own model, picked from the chat. Unset follows `model`. |
| `chat_max_sessions` | 1–32, or no limit | no limit | How many conversations keep a live Claude Code process. With no limit, the quietest idle one is put to sleep when memory runs short; a message wakes it. |
| `gather_mode` | `search`, `snapshot` | `search` | How a card gets its data: a map plus read-only tools, or the whole house up front. |
| `refresh_mode` | `changed`, `always`, `never` | `changed` | When a scheduled card re-runs: only when what it reads has changed, on the timer alone, or never on a schedule. |
| `capture` | on / off | off | Record what the analyst was sent and answered, for the [corpus](/brain/corpus/). |

### Token budget

The usage pill in the top bar shows two windows: the 5-hour **session** and the **week**. Press it for the reset times and what the budget gates.

- Only the session is budgeted against. Scheduled work pauses at the budget; anything you press still runs.
- The figures are your real Anthropic account usage, so brAIn backs off when you use Claude elsewhere.
- They need the subscription sign-in. With an API key the session is an estimate and the week is not shown.

### Which model does which job

brAIn plans every Claude run by job, not by one global model.

| Tier | Jobs |
|---|---|
| **Haiku** | The first look at every signal, scene naming, playbook text, the memory consolidator, the morning brief, the action gate's question, a follow-up look at a fix, compiling a house rule |
| **Sonnet** | Insight cards, fix plans, the weekly report, study, rules from a sentence, curiosity, onboarding |
| **Opus** | Applying a fix, turning a sentence into an automation, the weekly report's one thing |
| **The top tier** | The **deep review** you press for on Insights, never from a timer |

The **thinking** dial shifts the tiers. A model typed into the `model` option overrides every job, except that a top-tier model on a job nobody pressed for runs on its planned model instead.

## Mobile

The panel is built for a phone:

- Every tab and button is at least 44px.
- No width collapses the tabs into bare icons.
- No text control is under 16px, so iOS Safari does not zoom in on focus.
- The **Ask** tab folds the top bar away while the software keyboard is up. **⤢** folds it away for good and brings it back.

In Ask's **Classic** face, a toolbar sits above the keyboard:

| Feature | Details |
| --- | --- |
| **21 keys** | `ESC`, `▾ Kbd`, `Tab`, `⇧Tab`, the four arrows, `PgUp`, `PgDn`, `^C`, `^D`, `^L`, `^U`, `/`, `@`, `#`, `!`, `\|`, `Paste`, `×`. No sticky modifiers. |
| **Swipe to scroll** | One-finger up/down (or the wheel on desktop) becomes PgUp/PgDn, so long-press text selection still works. |
| **Copying** | Works on iOS, including copying an OAuth URL out of the terminal. |
| **Add to Home Screen** | A full-screen launcher without Safari chrome. |
| **Voice dictation** | Turn off iOS **Voice Control** (Settings › Accessibility) to avoid double submission. |
| **Turn it off** | `enable_mobile_ui: false` |
