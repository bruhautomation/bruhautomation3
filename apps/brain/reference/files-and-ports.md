---
title: Files and ports
description: Where brAIn keeps its data, the ports it uses, its health and diagnostics endpoints, the edit journal behind undo, file ownership, dashboard card files and debug logs.
---

## Where data lives

| Path | Contents |
|------|----------|
| `/config/CLAUDE.md` | Auto-generated install context |
| `/config/.brain/memory/memory.md` | **The memory document**: plain markdown, yours to edit |
| `/config/.brain/memory/voice.md` | The summary of at most 2 KB used in voice prompts (derived) |
| `/config/.brain/memory/inbox/` | Candidate facts awaiting consolidation |
| `/config/.brain/` | IPC bridge: request/response queues, sessions, logs |
| `/config/.brain/usage_limits.json` | Cached account usage for the sensors |
| `/config/.brain/situation.json` | What the house is doing now; what `sensor.brain_house` reads |
| `/config/.brain/findings_state.json` | The findings mirror, republished on every change; what the sensor, event and push read (`/data` is invisible to Home Assistant) |
| `/config/.brain/diagnostics.json` | The diagnostics payload mirror |
| `/config/.brain/logs/{assist,automation}-YYYYMMDD.log` | Per-request debug logs |
| `/config/.brain/ui/house.css`, `house.js` | Optional changes to brAIn's own page, written by brAIn when you ask |
| `/config/.brain/features.json` | The four Feature switches, as published |
| `/config/custom_components/brain/` | The HA integration |
| `/config/morph/` | The Morph dashboard, a git repository: its file, card types, dashboards brAIn may change, and `LEARNED.md` |
| `/config/www/brain/` | Insight HTML for [dashboard cards](#dashboard-cards) |
| `/data/findings.json` | The findings work list itself (the mirror above is derived from it, never read back) |
| `/data/chat/` | The chat tab's scrollback, one capped file per conversation. Claude Code owns the real conversation, so losing it never costs context |
| `/data/chat-trash/` | Deleted chat conversations, where the toast's Undo restores from (time-limited and capped) |
| `/data/capture/` | Captured analyst runs, when `capture` is on: redacted as written, the newest 50, excluded from backups |
| `/data/terminal-credential` | ttyd's generated Basic-auth password |
| `/data/run-sources.jsonl` | Which face (voice, consolidator, study, chat…) started each conversation; keeps machine runs out of your Chats list |
| `/data/.brain/edits/` | The edit journal `brain undo` restores from |
| `/data/` (add-on volume) | OAuth credentials, persistent packages |
| `/share/brain/corpus/` | Where **Export** copies one capture. The only route out of the add-on |
| `/share/brain/reports/` | The redacted file `brain report` writes, and the problem files listed in ⚙ › Diagnostics › **Report a problem** |

## Ports

| Port | What | Needed? |
|------|------|---------|
| 8099 | The ingress panel. Also reverse-proxies `/terminal/`. | Internal; ingress handles it. |
| 7681 | ttyd, direct access to the terminal. | **Unpublished by default.** Assign a port in the add-on's **Network** panel to reach it from your LAN (for a kiosk or a bookmarked full-screen terminal). |
| 8098 | The assist worker pool's internal API. | Internal only. |
| 8096 | The Morph dashboard's service health check, on loopback only. | Internal only; never published. |

A published terminal port answers the LAN with no Home Assistant login in front of it, the exposure described in [GHSA-gh5m-4m97-c95h](https://github.com/home-assistant/core/security/advisories/GHSA-gh5m-4m97-c95h). That is why 7681 ships off.

ttyd always requires HTTP Basic auth, published or not: user `brain`, with a password generated into `/data/terminal-credential` and printed in the add-on log. The panel presents it on every proxied request, so you never see a prompt through ingress.

## Transport & health

**Voice transport.** In fast mode the worker pool serves an internal HTTP API on **port 8098**, token-authenticated through the shared `/config` volume. The integration prefers it: there is no file polling, and replies stream so speech starts at the first sentence. If the API is unreachable, both sides fall back to the file protocol. The integration reads the port from the endpoint file the pool publishes.

![File-based IPC fallback flow](../images/ipc-flow.svg)

**`/api/health`** is the endpoint the Supervisor watchdog polls. It also reports which background daemons are running (worker pool, listeners, usage tracker, memory consolidator, study watcher, ttyd) and when the last consolidation pass landed. That part is informational only: one dead daemon never fails liveness, so the watchdog cannot restart-loop the add-on over it. `brain doctor` reads it and compares it with its own view.

### Diagnostics endpoints

All on the ingress panel (8099), reachable from the terminal over loopback.

| Route | What it does |
|-------|--------------|
| `GET /api/diagnostics` | The whole bundle: versions, options, the run journal's last day, store counts, the health verdict, which checks could not run and why, the last deep check and rehearsal, the shadow-mode lines, and the capture counts. No prompts, no replies, no entity states. Same payload as `/config/.brain/diagnostics.json` and Home Assistant's **Download diagnostics** button |
| `POST /api/doctor/deep` | Start a deep check. A second caller gets the run that is already going |
| `GET /api/doctor/deep` | The stages as they land, and the last run's verdict |
| `POST /api/doctor/rehearse` | Start a rehearsal. Without `{"consent": true}` it answers `428` with the exact list of what it would create, and writes nothing |
| `GET /api/doctor/rehearse` | The rehearsal's progress and last scores |
| `GET /api/capture` | One row per captured run: when, what, how many findings, how many endings label them |
| `GET /api/capture/{run id}` | One whole capture, exactly as it is on disk |
| `POST /api/capture/{run id}/export` | Copy that capture to `/share/brain/corpus/` |
| `DELETE /api/capture/{run id}` | Remove it |

## Undo

brAIn does not back up your configuration. Home Assistant's own backups do that. brAIn keeps an **edit journal**: before a file under `/config` is written, its previous contents are snapshotted to `/data/.brain/edits/`.

```bash
brain undo                # list recent edits, newest first
brain undo 3              # revert edit #3
brain undo --all-today    # revert everything Claude changed today
```

| | |
| --- | --- |
| **Kept for** | `edit_journal_days` (default 14), and capped by total size |
| **Never snapshotted** | `secrets.yaml` |
| **A fix from [Needs you](/brain/needs-you/#plan-apply-and-undo)** | Has its own **Undo** on the card, which puts back the files it edited and lists the service calls it made. **Restore** puts those devices back. |
| **An old `/config/.git`** | Left alone. brAIn never writes to it; delete it yourself if you do not want it. |

What is and is not covered: [The CLI › Undo](/brain/cli/#undo).

## File ownership

Home Assistant saves `automations.yaml`, `scripts.yaml` and `scenes.yaml` as root, which can leave them read-only for Claude. brAIn hands them back by itself:

- at startup;
- before Claude edits a file it cannot write, or runs a command that names one;
- about once a minute for the files the editors rewrite.

This covers `/config`, `/addon_configs`, `/share`, `/media` and `/addons` while each is mounted. Claude is told never to ask you for `sudo` or `chown`.

`brain own <path…>` (or `brain own -r <folder…>`) does the same on demand. It never touches `.storage`, `.cloud`, brAIn's credentials, `secrets.yaml` or the recorder database. [The CLI › brain own](/brain/cli/#files-claude-cannot-write-brain-own)

## Dashboard cards

Put any insight on a dashboard from **Share** under its **⋯**: pick the dashboard and view, and brAIn adds the card. For a dashboard kept in YAML, the same dialog gives you the YAML to paste:

```yaml
type: iframe
url: /local/brain/energy-<your-card-token>.card.html   # or .html for just the chart
aspect_ratio: 110%
```

| | |
| --- | --- |
| **Where the files are** | Mirrored into `/config/www/brain/`, which Home Assistant serves at `/local/…`. Same origin as every dashboard, so cards work on HTTP, HTTPS and Nabu Casa with no port mapping. |
| **Two files per card** | `…card.html` is the whole card (heading, answer, numbers and chart, with the chart in a sandboxed frame). `….html` is the chart alone, which dashboard cards made before 2.8 point at. |
| **Freshness** | The card shows the latest run and reloads every 15 minutes. |
| **The token** | A per-install random secret in the file name. The mirror holds only insight HTML: no API, no credentials, no controls. Anyone with the exact URL can view that insight, so treat the token like a dashboard-level secret. |

## Per-request debug logs

Every Assist and automation request is logged with channel, prompt size, model, the speed path it took (`warm`/`spare`/`cold`/`…+fallback`), duration and a response preview.

```bash
tail -f /config/.brain/logs/assist-$(date +%Y%m%d).log
tail -f /config/.brain/logs/automation-$(date +%Y%m%d).log
```

Set `log_level: debug` before reproducing a bug for the most detail.
