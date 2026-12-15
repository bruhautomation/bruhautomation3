---
title: Options
description: Every brAIn add-on configuration option with its label, type and default, two starting presets, and when Home Assistant needs a restart.
---

Set these in **Settings › Add-ons › brAIn › Configuration**. The defaults work as shipped.

- **Also in the panel.** ⚙ › Model & usage writes `auto_refresh_hours`, `history_days`, `history_keep_runs`, `history_keep_days`, `model` and `generation_timeout_minutes` back to the add-on, and ⚙ › Permissions writes `dangerously_skip_permissions`. Both screens show the same value.
- **Setup's first screen** asks for a notify service and quiet hours. The panel stores that answer as a fallback under the add-on options, so it takes effect at once. An entry on the Configuration tab always wins.

## Faces

| Option | Label | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `enable_terminal` | Terminal | bool | `true` | Run the classic terminal on the Ask tab. Off runs brAIn as insights and voice only. |
| `enable_insights` | Insights tab | bool | `true` | Show the insight cards and let them regenerate on schedule. Off stops every scheduled Claude run. **Needs you stays** either way: the house checks cost nothing and still file there. |
| `auto_launch_claude` | Start Claude in the terminal | bool | `true` | Open Claude Code when you open the classic terminal. Off gives a plain shell with `claude` available. |
| `auto_generate_context` | Write CLAUDE.md for your config | bool | `true` | Keep `/config/CLAUDE.md` up to date with a summary of your entities, areas and integrations, so Claude starts every conversation knowing your home. |
| `enable_ha_mcp_server` | Home Assistant tools | bool | `true` | Give Claude tools for states, services, the registry, history and templates. Off leaves Claude able to read your files but not your house. |
| `enable_mobile_ui` | Mobile terminal toolbar | bool | `true` | An arrow-key and modifier toolbar for the classic terminal on phones and tablets, plus the iOS dictation fix. |
| `dangerously_skip_permissions` | Let brAIn act without asking | bool | `false` | Off, the terminal and the chat ask before Claude runs a command, edits a file or changes something in Home Assistant. On, they stop asking. The same switch as ⚙ › Permissions › *Act*. [Details](#let-brain-act-without-asking). |

### Let brAIn act without asking

| | |
| --- | --- |
| **Off (default)** | The terminal and the chat ask before Claude runs a command, edits a file or changes something in Home Assistant. Only reading is pre-approved. |
| **On** | Both stop asking, and the action gate stops asking its own model what you meant. |
| **Still guarded when on** | brAIn's Home Assistant tools refuse your protected entities. So do plain shell service calls and YAML edits that name one. The tripwire, brAIn's own deny-list and your house rules still decide. A conversation about a card still asks before it changes Home Assistant. |
| **Not checked when on** | A shell command that reaches a protected entity some other way. A change a shell command makes cannot be undone with `brain undo`. |
| **Never applies to** | Apply runs, voice or background runs. |
| **Takes effect** | With no restart. A new terminal session and the chat's next message pick it up. An open terminal session keeps its setting until you end it with `/exit`. |

⚙ › Permissions also has a third level, **No limits**, which is a panel setting, not an option. brAIn may then do anything without asking, protected entities and house rules included. [Permissions & Safety →](/brain/safety/#three-permission-levels)

## Voice and automation

| Option | Label | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `enable_assist_integration` | Voice assistant | bool | `true` | Register brAIn under Settings › Voice assistants as a conversation agent. |
| `enable_automation_integration` | Automation tasks | bool | `true` | Let automations hand brAIn a job with `brain.run_task`. Also answers `brain.ask`, AI Task, and Morph's Tell and learning loop. |
| `assist_fast_mode` | Fast voice responses | bool | `true` | Keep warm Claude processes ready so voice answers in about a second. Uses more memory. |

What a voice agent may reach is set on the agent, under Settings › Devices & services › brAIn › the agent › Configure: *Voice assistant* (only what you expose to Assist, the default), *Whole house* or *Full admin*. [Voice →](/brain/voice/)

## Memory and learning

| Option | Label | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `learning` | Learn about your home | bool | `true` | The starting position of ⚙ › Features › **Learning loop**. Read once, on the first start of a version with the switch. After that the switch decides and this option does nothing. [The four switches →](/brain/features/) |
| `memory_injection` | Use memory in answers | bool | `true` | Include what brAIn has learned in its prompts. Off keeps the document but stops it informing answers. |
| `memory_max_kb` | Memory size limit | 1–64 | `32` | How large the memory document may grow. Not a speed setting: voice reads a separate 2 KB summary. |
| `study_timeout_minutes` | Study session timeout | 2–120 | `30` | How long a study session may run before it is stopped. |
| `ask_why` | Ask why you did something | bool | `true` | Once a day at most, one Claude run works out why somebody did something by hand, and records it or asks one short question on Needs you. Three a week at most, never twice about the same thing, never about locks, alarms or where anybody is. |

## Notifications

| Option | Label | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `findings_notify_service` | Send new findings to | string | *(empty)* | A notify service, such as `notify.mobile_app_your_phone`. Empty means no phone messages. Needs you, Repairs and the events work either way, and safety alarms go to Home Assistant's notifications. [Notifications →](/brain/notifications/) |
| `findings_notify_min_severity` | Notify from severity | `info` \| `warning` \| `serious` \| `critical` | `critical` | Only cards at or above this are pushed. `critical` keeps your phone for a leak, a freeze, a hub that stopped answering. `serious` also pushes a dying battery once. |
| `notify_quiet_start` | Quiet hours start (hour, 0-23) | string | `22` | From this hour only urgent messages ring your phone. The rest are held and arrive as one message when the quiet ends. Leave both empty, or set them the same, to notify at any hour. |
| `notify_quiet_end` | Quiet hours end (hour, 0-23) | string | `7` | When held messages are delivered, in your home's timezone. Anything fixed or dismissed overnight is dropped. |
| `morning_brief` | Send a morning brief | bool | `false` | One short message a day at the hour your home starts moving, only when there is something to say. Each one sent costs a Claude run. |
| `morning_brief_hour` | Morning brief fallback hour (0-23) | string | `7` | Used until brAIn has measured your own hour (about two weeks), or if your days are too irregular to have one. |
| `weekly_report` | Send a weekly report | bool | `false` | One message a week: what the house used, what was found and answered, what brAIn learned, and the one thing worth doing. A week with nothing in it sends nothing. |
| `weekly_report_day` | Weekly report day | `monday` … `sunday` | `sunday` | Which day it goes out. A report that missed its hour still goes out later the same day. |

## House checks and policy

| Option | Label | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `checks_interval_hours` | House checks every (hours) | 0–168 | `6` | How often the [house checks](/brain/checks/) run. They read Home Assistant and the Supervisor directly and never call Claude. `0` turns the schedule off; `brain check` still runs them by hand. |
| `self_healing` | Fix three things overnight | bool | `false` | Once a night, inside quiet hours, up to three repairs: start an add-on set to run at boot that is stopped, ping a dead Z-Wave node, reload an integration that failed to set up. Nothing else, and never a protected entity. [Self-healing →](/brain/self-healing/) |
| `protected_entities` | Protected entities | list | `[]` | Entities brAIn may never act on, from any face. One entity id per line (`lock.front_door`) or a whole domain (`alarm_control_panel.*`). They can still be looked at. [Protected entities →](/brain/safety/#protected-entities) |

## Insight cards

| Option | Label | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `auto_refresh_hours` | Refresh insights every | 0–168 | `24` | How often scheduled cards regenerate. `0` leaves you to regenerate by hand. |
| `history_days` | History to analyse | 1–30 | `7` | Days of history handed to a card run. More gives better trends and uses more per run. |
| `history_keep_runs` | Keep past versions | 0–200 | `40` | Previous versions kept per card. |
| `history_keep_days` | Discard versions after | 0–365 | `30` | How long past versions are kept. |
| `model` | Claude model | string | *(empty)* | A model id, such as `claude-sonnet-5`, to run **every** job. Empty lets brAIn choose per job. [Which model does which job](/brain/reference/panel/#which-model-does-which-job) |
| `generation_timeout_minutes` | Insight timeout | 2–30 | `8` | How long one card run may take before it is abandoned. |

## ESPHome

| Option | Label | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `esphome_dashboard_url` | ESPHome dashboard address | string | *(empty)* | Only when your ESPHome dashboard is not the ESPHome add-on (which brAIn finds by itself), e.g. `http://esphome.local:6052`. Editing device files never needs it; validating, compiling, installing and logs do. |
| `esphome_ha_token` | Home Assistant token for ESPHome | password | *(empty)* | A long-lived token from a Home Assistant administrator, needed to build and install through the ESPHome add-on on a current Home Assistant. Stored like every option, so it is in your backups. |

## Music Assistant

| Option | Label | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `music_assistant_url` | Music Assistant address | string | *(empty)* | Only for a Music Assistant server Home Assistant is not connected to. Empty uses the server Home Assistant uses, with its sign-in. |
| `music_assistant_token` | Music Assistant admin token | password | *(empty)* | Optional. With an admin's long-lived token brAIn can also manage providers and server settings. It is in backups, so use one you can revoke. |

## Undo and access

| Option | Label | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `edit_journal_days` | Keep undo history for | 0–365 | `14` | How long to keep the snapshots taken before Claude edits a file, so `brain undo` can put them back. `0` disables snapshots. |
| `access_share` | Access /share | bool | `true` | Read and write Home Assistant's share folder. |
| `access_media` | Access /media | bool | `true` | Read and write your media folder. |
| `access_backup` | Read backups | bool | `true` | Read (never write) the backup folder. |
| `access_addon_configs` | Access other add-on configs | bool | `true` | Read and edit other add-ons' configuration folders. A wide door. |
| `access_addons` | Access local add-ons | bool | `true` | Read and edit add-ons you are developing locally. |
| `additional_directories` | Extra folders | list | `[]` | Extra paths to mount, one per line. |
| `persistent_apk_packages` | Alpine packages to keep | list | `[]` | Alpine packages reinstalled on every start. |
| `persistent_pip_packages` | Python packages to keep | list | `[]` | Python packages reinstalled on every start. |
| `log_level` | Log level | `trace` \| `debug` \| `info` \| `notice` \| `warning` \| `error` \| `fatal` | `info` | How much brAIn writes to the add-on log. `debug` also turns the terminal's own websocket logging on. |

The add-on's **Network** settings hold one optional port, **7681**: the classic terminal's direct address, unpublished by default and password-protected either way. [Ports →](/brain/reference/files-and-ports/#ports)

## Recommended presets

### Quiet — terminal only

```yaml
enable_terminal: true
enable_insights: false
enable_assist_integration: false
enable_automation_integration: false
```

### Everything on

```yaml
findings_notify_service: notify.mobile_app_your_phone
morning_brief: true
weekly_report: true
protected_entities:
  - lock.front_door
  - alarm_control_panel.*
```

Then switch on what you want in ⚙ › Features.

## When to restart Home Assistant

| Scenario | Restart? |
|----------|----------|
| First install | **Yes**. Home Assistant must load the new custom component |
| Add-on version upgrade | **Yes**. Updated Python files need reloading (a notification and a repair appear) |
| Add-on restart, same version | No |
| Config option changes | No. They are read when the add-on starts |

:::tip[Update not showing up?]
The Supervisor re-pulls add-on repositories only periodically. To pick up a release now: **Add-on Store › ⋮ › Check for updates**.
:::
