---
title: Entities and events
description: Every sensor, binary sensor, button, to-do list and other entity brAIn's integration adds, the insight-job sensors, and the events it fires with their payloads.
---

## Sensors

| Entity | State | Section |
| --- | --- | --- |
| `sensor.brain_memory_facts_learned` | Count of facts | [Learning](#learning-sensors) |
| `sensor.brain_memory_last_learned` | The most recent fact | [Learning](#learning-sensors) |
| `binary_sensor.brain_memory_questions_waiting` | On while a question waits | [Learning](#learning-sensors) |
| `binary_sensor.brain_needs_you` | On while a decision waits | [Needs you and status](#needs-you-and-status) |
| `sensor.brain_status` | The panel's status word | [Needs you and status](#needs-you-and-status) |
| `sensor.brain_findings_open_findings` | Open findings count | [Findings](#findings-sensor) |
| Session Usage, Weekly Usage, and their Resets At | Account usage | [Usage limits](#usage-limit-sensors) |
| Usage tracker | `ok` or the reason | [Usage tracker](#usage-tracker-diagnostic-sensor) |
| `sensor.brain_system_health` | `ok`, `degraded`, `failed` | [Health](#health-sensors) |
| `binary_sensor.brain_system_assist_healthy` | Voice pool health | [Health](#health-sensors) |
| `sensor.brain_house` | What the house is doing | [House](#house-sensor) |
| Buttons, AI Task, BRUH Browser, insight jobs | | [Other entities](#buttons-ai-task-and-other-entities) |
| `todo.brain_system_to_do` | To Do | [To-do list](#to-do-list) |

### Learning sensors

| Entity | Reports |
|--------|---------|
| `sensor.brain_memory_facts_learned` | How many things brAIn knows |
| `sensor.brain_memory_last_learned` | The most recent fact, with the text as an attribute |
| `binary_sensor.brain_memory_questions_waiting` | **Questions waiting**: on when brAIn has a yes/no question for you, with the questions and their ids as attributes. An install that had the older *Waiting on you* sensor keeps its entity id. |

A `brain_learned` logbook event fires for every new fact. See [Events](#events).

### Needs you and status

| Entity | What it is |
|--------|-----------|
| `binary_sensor.brain_needs_you` | On while anything waits for a decision. The same number as the badge on Insights. |
| `sensor.brain_status` | The panel's status line: `watching`, `paused` (with when it is back), `needs_restart`, `signed_out` or `degraded`, with the sentence as an attribute. |

### Findings sensor

`sensor.brain_findings_open_findings` exists so automations and dashboards can use the findings count.

| | |
| --- | --- |
| **State** | The open count |
| **Attributes** | The severity split (`critical`, `serious`, `warning`, `info`), the finding texts (first 20), and `newest` |
| **Unavailable** | Until the add-on has written its first mirror to `/config/.brain/findings_state.json`. That tells a fresh install apart from a clean house. |

### Usage-limit sensors

Your real Anthropic account usage, the same numbers as **claude.ai › Settings › Usage**. A tracker asks Anthropic's usage endpoint shortly after each Claude run finishes and otherwise every 30 minutes. The sensors read the tracker's file every 30 seconds.

| Sensor | Tracks | Key attributes |
|--------|--------|----------------|
| Session Usage | Percent of the current 5-hour session window used | `resets_at`, `data_source`, `last_updated` |
| Session Usage Resets At | When the 5-hour window resets | `utilization` |
| Weekly Usage | Percent of the rolling 7-day window used | `resets_at`, `data_source`, `last_updated` |
| Weekly Usage Resets At | When the 7-day window resets | `utilization` |

:::caution
These need an **OAuth / subscription login**, not an `ANTHROPIC_API_KEY`. With an API key, or before you sign in, they stay **unavailable**.

They also go unavailable during a run of 429s from the usage endpoint. The tracker backs off for 1, then 2, then 4 hours, and a reading older than two hours is not shown. The reason is on the **Usage tracker** sensor below, and `brain doctor` reports it too.
:::

### Usage tracker diagnostic sensor

The **Usage tracker** sensor never goes unavailable, so it can explain why the four above are.

| State | Meaning |
| --- | --- |
| `ok` | The figures are current |
| `no_oauth_token` | Not signed in with a subscription |
| `api_key_has_no_usage_limits` | An API key bills per token and has no subscription window. Not a failed sign-in |
| `http_401` | The sign-in was refused |
| `http_429` | The usage endpoint's own rate limit, not your account's usage. The `detail` attribute says so |
| `network_error` | The endpoint could not be reached |
| `stale` | The last reading is too old to trust |
| `not_running` | The tracker is not running |

A failed poll records `last_error` and `next_attempt_at` beside the reading it left showing.

### Health sensors

| Entity | What it is |
| --- | --- |
| `sensor.brain_system_health` (`sensor.brain_usage_limits_health` on an older install) | brAIn's verdict on itself: `ok`, `degraded` or `failed`, with the reason and the switch to look at as attributes. It never goes unavailable; if the add-on has stopped publishing, that is the state. While it is not `ok`, Home Assistant's **Repairs** carries the reason. A credential waiting for its next refresh does not degrade it. |
| `binary_sensor.brain_system_assist_healthy` | Voice-assistant pool health, with worker count, the pre-warmed spare and last-request latency as attributes. |

### House sensor

`sensor.brain_house` is what brAIn thinks the house is doing right now.

| | |
| --- | --- |
| **State** | `home`, `away`, `asleep`, `waking`, `guests`, or `unknown` |
| **Attributes** | `sentence`, `rooms_in_use`, `unusual_together`, `because`, `coming_up`, `published_age_minutes` |
| **Refresh** | Every few minutes. It never goes unavailable: a missing or stale reading is `unknown` with a `reason` attribute. |

It is context for brAIn's own looks. A wrong *away* never makes a leak alarm or a protected device less important.

### Buttons, AI Task and other entities

| Entity | What it is |
|--------|-----------|
| `button.brain_system_run_house_checks` | **Run house checks**, the same as `brain.check` |
| `sensor.bruh_browser_status`, `binary_sensor.bruh_browser_waiting_on_you` | With BRUH Browser installed: the current errand, and whether it is waiting on you |
| *Run now* button, one per insight job | Runs that job now |
| `ai_task.brain_system_ai_task` | brAIn as Home Assistant's **AI Task** entity (Home Assistant 2025.7 and later): `ai_task.generate_data` gets a read-only answer, checked against the structure you asked for |
| `sensor.<job>_insight` | One per insight job. See [Insight jobs](#insight-jobs) |

On Home Assistant versions that support it, other assistants can also ask brAIn what it has measured (what is normal for an entity, what it remembers, what caused a change) through Home Assistant's own LLM API, limited to what you expose to them.

### To-do list

`todo.brain_system_to_do` (`todo.brain_system_brain` on an install that had it before) is **To Do** in Home Assistant's To-do panel and app.

- It holds the cards you added to To Do, and anything added with `brain.add_todo` or typed in the app.
- Ticking one off is **Done**. Deleting one takes it off the list and lets brAIn raise the problem again.
- A card brAIn is still asking about is never on it.

Cards waiting on you also appear in Home Assistant's **Repairs**, with the same answers. [Notifications →](/brain/notifications/)

## Insight jobs

Scheduled reports rendered to sensors. Create one from **Settings › Devices & Services › brAIn › Add Service › Insight job**. Templates, scheduling and dashboard recipes: [Automations & Insight Jobs](/brain/automations/#insight-jobs).

| Where | What |
| --- | --- |
| `sensor.<job>_insight` attributes | `preview` (first lines), `markdown` (full report), `card_yaml` (ready-to-paste card) |
| *Run now* button, one per job | Runs that job now |
| `brain_insight_complete` event | Fires after every run with `name`, `entity_id`, `success`, `preview` |

## Events

| Event | Fires | Payload |
|-------|-------|---------|
| `brain_finding` | Once per **newly filed** finding, never for a re-report | `finding`, `severity`, `entity_id`, `fixable`, `source`, `ts` |
| `brain_learned` | Once per fact filed into memory, and once per forget | `fact`, `source` |
| `brain_insight_complete` | After every insight-job run | `name`, `entity_id`, `success`, `preview` |
| `brain_case` | A finding opens on Needs you | `case_id`, `kind`, `claim`, `severity`, `status`, `entity_id`, `fixable`, `source` |
| `brain_case_ended` | That finding leaves the list, whichever ending it got | `case_id`, `kind`, `claim` |
| `brain_change` | brAIn changed something in the house (a fix landed) | `case_id`, `claim`, `entity_id` |
| `brain_task_complete` | A `brain.run_task` or `brain.ask` task finished | `task_id`, `status` (`completed` or `failed`), `error` on a failure |

- `brain_finding` still fires beside `brain_case`, so automations written against it keep working. Trigger on it for anything beyond the built-in push that `findings_notify_service` gives you.
- Snooze is not an ending. A snoozed case fires no `brain_case_ended` and comes back without a new `brain_case`.
- `brain_finding` and `brain_learned` also carry `name` and `message` fields phrased as sentences, so they read properly in the logbook.
