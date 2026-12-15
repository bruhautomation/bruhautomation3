---
title: MCP tools and CLI
description: The groups of tools brAIn's MCP server gives Claude, and the brain and ha terminal commands with their subcommands.
---

## MCP server tools

The built-in MCP server gives Claude **120 tools** against your live install. The tool-by-tool tables, with who may use each, are on [MCP Tools](/brain/mcp/). `brain doctor` verifies them on your system.

| Group | Examples |
| --- | --- |
| Read your home | `get_entity_state`, `get_registry`, `get_history`, `get_camera_snapshot` |
| Automations and scripts | `get_automation_trace`, `get_automation_config`, `search_related` |
| Measurements | `what_is_normal`, `room_physics`, `habits`, `simulate_automation` |
| Act on the house | `call_service` (with `return_response` for [Power Tools](/brain/power-tools/)), `control_light`, `timed_action` |
| What a device shows as | `set_device_class`, `show_switch_as` |
| Other BRUH apps | `print_label`, `bright_show`, `bambu_print`, `garden_status` ([brAIn and the BRUH apps](/brain/apps/)) |
| ESPHome and Music Assistant | `esphome_install`, `music_assistant_play` |

## CLI

Two commands in the terminal. Full tables, flags and examples: [The CLI](/brain/cli/).

| `brain` | What it does |
| --- | --- |
| `memory` | `add`, `list`, `edit`, `forget`, `inbox`, `consolidate`, `hypotheses` (`guesses`), `confirm`, `reject`, `log`, `history`, `undo`, `clear`, `export`, `import` |
| `findings` | `list`, `fix`, `apply`, `cancel`, `undo`, `done`, `wrong`, `ack`, `snooze` |
| `learn [topic]` | Run a study session |
| `ask "<question>"` | One question, answered as text |
| `undo [n]` | List and revert Claude's file edits. `--all-today` |
| `own [-r] <path…>` | Make a file writable by Claude again |
| `check` | Run the house checks now. `list`, `--json` |
| `why [ask]` | What brAIn is curious about |
| `weekly [send]` | The week's report |
| `doctor` | Free diagnostic. `--json`, `--deep`, `--rehearse [--yes]`, `--sweep` |
| `eval` | `outcomes [--nightly]`, `first_look [--days --max-tokens --max-batches]` |
| `report [--no-names]` | One redacted file for a bug report |
| `devloop` | `status`, `run [stream]`, `look "<what to fix>"` |
| `tune "<asked>" "<answered>"` | Record how the assistant should be |
| `login [--status\|--share]` | Sign in to Claude; share the login |
| `help` | The full list |

| `ha` | What it does |
| --- | --- |
| `log` | `core`, `supervisor`, `host`, `addon <name>`, `errors`, `all`; `-f`, `-n N` |
| `reload <target>` | `automations`, `scripts`, `scenes`, `groups`, the helper domains, `core`, `all`, `check` |
| `check [path]` | Validate YAML. `--ha`, `--all`. Alias `yaml` |
| `context` | Regenerate `/config/CLAUDE.md` |
| `entity` | `get`, `set`, `list`, `search` |
| `service` | `call <domain>.<service> [--data] [--response]`, `list [domain]` |
| `addon` | `list`, `info`, `restart`, `stop`, `start`, `logs`, `options` |
| `notify "msg"` | `--title`, `--target` |
| `share` | `push`, `pull`, `ls` |
| `login [--status]` | Same as `brain login` |
| `help` | The full list |

Also on `PATH`: `persist-install apk|pip <pkgs>`, with `list` and `remove`.

`brain doctor` is free and never calls Claude. `--deep` (about five Claude turns) and `--rehearse` (one analyst run) never run on a timer. Both are also in the panel: **Run all tests** in ⚙ › Diagnostics and **Rehearse the house checks** in ⚙ › Developer. [Deep Check & Rehearsal](/brain/doctor/)
