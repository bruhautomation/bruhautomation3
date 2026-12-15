---
title: Actions
description: An index of the brain.* actions an automation or script can call, with fields and who may call each, and links to where every group is documented in full.
---

brAIn registers eleven services of its own, plus `brain.minecraft_job` (used by BRUH Minecraft's companion) and the **102 [Power Tools](/brain/power-tools/)** admin services.

| Service | What it does | Fields | Admin only |
| --- | --- | --- | --- |
| `brain.send_prompt` | Send a prompt and wait for the response | `prompt`, `model` (`default`, `sonnet`, `opus`, `haiku`), `timeout` (10–600 s, default 120) | No |
| `brain.run_task` | Run a task in the background, with an optional notification | `prompt`, `model`, `notify`, `notify_entity`, `timeout` (default 300), `tools` (`full` default, `house`, `read_only`, `minecraft`) | For `tools` wider than `read_only` |
| `brain.ask` | Ask a question and get the answer as response data | `question`, `schema`, `tools` (`read_only` default, `house`, `full`, `minecraft`), `timeout` | For `tools` wider than `read_only` |
| `brain.run_insight` | Run one insight job now, or all | `name` (omit for all) | No |
| `brain.intent` | Say one thing to happen next time. Returns at once; a card lands on Needs you | `sentence` | Yes |
| `brain.study` | Study the home. Returns at once; results arrive in memory | `topic` (omit for whatever has gone stalest; built in: `naming`, `presence`, `energy`, `climate`, `devices`, `automations`, `lighting`) | Yes |
| `brain.add_memory` | Teach it a durable fact | `fact`, `confidence` (`high`, `medium`, `low`), `source` (default `service`) | Yes |
| `brain.answer_question` | Answer one of brAIn's open questions, the same as Yes or No on Needs you | `question` or `ts`, `answer` (must start with yes or no), `source` | Yes |
| `brain.add_todo` | Put something on To Do | `text` | No |
| `brain.check` | Run the house checks now. Returns at once | none | No |
| `brain.clear_conversation` | Reset conversation memory | `conversation_id` (omit for all) | No |

`tools` sets what a task may touch: `read_only` is Home Assistant's read-only tools, `house` adds every Home Assistant tool including control, `full` adds the shell, file edits and the web. `minecraft` is for requests typed in BRUH Minecraft's chat and never reaches a house service.

## Where each group is documented in full

| Group | Actions | Documented in full |
| --- | --- | --- |
| Ask Claude | `brain.ask`, `brain.run_task`, `brain.send_prompt`, `brain.run_insight`, `brain.study`, `brain.intent`, `brain.clear_conversation` | [Actions › Ask Claude](/brain/actions/#ask-claude), [Automations & insight jobs](/brain/automations/) |
| brAIn's own lists | `brain.check`, `brain.add_todo`, `brain.answer_question`, `brain.add_memory` | [Actions › Talk to brAIn's own lists](/brain/actions/#talk-to-brains-own-lists) |
| Pause, nudge and cycle | `brain.turn_on_for`, `brain.turn_off_for`, `brain.list_holds`, `brain.cancel_hold`, `brain.step`, `brain.cycle` | [Actions › Pause, nudge and cycle](/brain/actions/#pause-nudge-and-cycle) |
| Repairs, updates and upkeep | `brain.list_repairs`, `brain.install_updates`, `brain.set_polling`, the backup actions | [Actions › Repairs, updates and upkeep](/brain/actions/#repairs-updates-and-upkeep) |
| Triggers and conditions | | [Actions › Triggers](/brain/actions/#triggers), [Conditions](/brain/actions/#conditions) |
| Areas and floors | | [Power Tools › Areas & Floors](/brain/power-tools/areas-and-floors/) |
| Labels | | [Power Tools › Labels](/brain/power-tools/labels/) |
| Entities | `set_device_class`, `show_switch_as`, `stop_showing_switch_as`, `set_sensor_display` and the rest | [Power Tools › Entities](/brain/power-tools/entities/) |
| Devices and integrations | | [Power Tools › Devices & Integrations](/brain/power-tools/devices-and-integrations/) |
| Helpers | | [Power Tools › Helpers](/brain/power-tools/helpers/) |
| Zones and persons | | [Power Tools › Zones & Persons](/brain/power-tools/zones-and-persons/) |
| Blueprints and statistics | | [Power Tools › Blueprints & Statistics](/brain/power-tools/blueprints-and-statistics/) |
| Dashboards | | [Power Tools › Dashboards](/brain/power-tools/dashboards/) |
| Users | | [Power Tools › Users](/brain/power-tools/users/) |
| Diagnostics and repairs | | [Power Tools › Diagnostics & Repairs](/brain/power-tools/diagnostics-and-repairs/) |
| Backups, energy, networks and more | | [Power Tools › Backups, Energy, Networks & More](/brain/power-tools/system/) |

## Examples

```yaml
# Send a prompt and wait for the response
action: brain.send_prompt
data:
  prompt: "What entities are offline?"
  timeout: 120
  model: haiku        # optional per-call override

# Run a task in the background, with optional notification
action: brain.run_task
data:
  prompt: "Check today's error log and summarise the issues"
  notify: true
  notify_entity: notify.mobile_app_phone   # omit for a persistent notification
  model: haiku        # optional per-call override
  timeout: 300
  tools: read_only    # full (default) | house | read_only

# Run one or all insight jobs now
action: brain.run_insight
data:
  name: "Daily Briefing"   # omit to run all

# Do one thing next time. Returns immediately; the card lands on Needs you.
action: brain.intent
data:
  sentence: "Turn the porch light off when the guests leave"

# Study the home. Returns immediately; results arrive in memory.
action: brain.study
data:
  topic: "energy"          # omit to study whatever has gone stalest

# Teach it something durable
action: brain.add_memory
data:
  fact: "The garage fridge is meant to run 24/7"
  confidence: high         # high | medium | low
  source: "spouse"         # optional; default "service"

# Answer one of brAIn's open questions
action: brain.answer_question
data:
  question: "Is the garage fridge meant to run 24/7?"   # or ts: <id from the Questions waiting sensor>
  answer: "Yes, it holds the overflow from the kitchen."  # must start with yes or no

# Ask a question and get the answer as DATA an automation can branch on
action: brain.ask
data:
  question: "Which rooms are below 18 °C right now?"
  schema:                    # optional: the shape the answer must fit
    type: object
    properties:
      rooms: { type: array, items: { type: string } }
    required: [rooms]
  tools: read_only           # read_only (default) | house | full
response_variable: cold      # cold.data.rooms is a list

# Put something on To Do (the same list as todo.brain_system_to_do)
action: brain.add_todo
data:
  text: "Replace the hallway smoke alarm battery"

# Run the house checks now
# (also the "Run house checks" button on the brAIn System device)
action: brain.check

# Reset conversation memory
action: brain.clear_conversation
# data: { conversation_id: "..." }   # omit to clear all
```

Notes on behaviour:

- **`brain.ask`** returns `response` (text) and, when you pass a `schema`, `data`: the object Claude produced, validated against the schema first.
- **A failed task raises an error** naming the reason (an expired sign-in, a timeout). Your automation never receives an apology as if it were the answer.
- **Admin-only services** are the ones whose output every later run reads, or that can act. `brain.send_prompt` is open because it is the voice level Assist already gives any user.
- **`brain.answer_question`**: a yes files the question as something brAIn knows. A no closes it, and anything after the no is kept as a correction. An answer that does not start with yes or no is refused. Open questions and their ids are on the **Questions waiting** sensor.
- **`brain.intent`** returns a card on Needs you: a one-off, or a standing rule simulated against your history, including when brAIn will not arm it. Nothing is written until you accept. See [Rules & one-offs](/brain/intents/).
- **`brain.add_memory`** refuses the sources `correction`, `confirmed` and `person`, which are kept for the homeowner's own answers.
- **`brain.check`**: two calls a few seconds apart are one pass.

The Power Tools include the four that change [what a device shows as](/brain/power-tools/entities/#what-a-device-shows-as): `set_device_class`, `show_switch_as`, `stop_showing_switch_as`, `set_sensor_display`.
