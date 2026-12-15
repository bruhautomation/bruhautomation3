---
title: Permissions and privacy
description: What each channel into brAIn may touch and how that is enforced, the per-agent voice settings, and what leaves your machine, is confined or stays out of backups.
---

## Permissions architecture

| Channel | Mechanism | Default access |
|---------|-----------|----------------|
| Interactive terminal and chat | Prompts for anything but reading, plus the action gate (unless *Act* or *No limits* is chosen in ⚙ › Permissions) | Everything; you approve actions |
| Voice / conversation agents | The agent's reach (*Voice assistant*, *Whole house*, *Full admin*) and its Blocked services | *Voice assistant*: exposed entities, their own services, HA tools only |
| Automation tasks | The task's `tools` (`full`, `house`, `read_only`). Wider than `read_only` needs an administrator | `full`: MCP, shell, file edits, web |
| Card rendering (snapshot mode) | `--disallowedTools "*"` | **No tools at all**. It renders what it was handed |
| The analyst: insight runs, study sessions, typed questions | An explicit allow-list **and** an explicit deny-list | **Read-only** HA tools; nothing that can change the house |
| **Plan and Apply** | A read-only plan first. **Apply** carries out exactly those steps, most of them by the panel itself, and any Claude run is held to the approved change. Never on a schedule | Only what you approved |

The last three are the panel's own Claude paths, and only Plan and Apply can change the house.

- **The analyst has two lists** because `--allowedTools` only governs what runs without a prompt. A headless run cannot be prompted, so an unlisted tool would fail instead of being forbidden. Every MCP tool is in exactly one list.
- **Background channels never use `--dangerously-skip-permissions`.** Their pre-approvals live in a separate headless settings file.
- **`/config/.claude/settings.local.json`**, which the terminal and the chat read, pre-approves only reading Home Assistant.
- **The action gate** stands in front of every acting call in the chat and the terminal. It decides from your own words, never from text brAIn read. Your `protected_entities` and house rules apply beneath it.
- **Everything runs as a non-root user** (UID 1000), limited to `/config`, `/data` and the enabled access options.

The homeowner's view: [Permissions & Safety](/brain/safety/). The order of checks: [What every action passes](/brain/how-brain-controls-ha/#what-every-action-passes).

## Voice assistant (Assist)

Select **brAIn** as a conversation agent in **Settings › Voice Assistants**. Guide: [Voice Assistant](/brain/voice/).

| Per agent | Details |
| --- | --- |
| **Reach** | *Voice assistant* (default), *Whole house* or *Full admin*. A *Voice assistant* agent may use only an entity's own services on entities you expose, so it cannot restart Home Assistant or create a login however a sentence is misheard. |
| **Blocked services** | New agents start with the administration services ticked: restarts, host shutdown, `update.install`, `recorder.purge`, `shell_command.*`, `backup.create` and the `brain.*` registry tools. |
| **Model** | New agents default to Claude Haiku. `Default` inherits the terminal's model. |
| **Name and personality** | Set per agent. |
| **Conversation memory** | `brain.clear_conversation` resets it. Omit `conversation_id` to reset all. |

## Privacy & security

- **What leaves your machine.** Home data is sent to Anthropic's API only when you ask for something or a run you scheduled fires.
- **Location.** Person GPS coordinates are never included in snapshots, only zone/state and areas.
- **Visualizations** render in sandboxed iframes (`sandbox="allow-scripts"`). They cannot touch your HA session, cookies or the panel.
- **Access.** The panel is reachable only through HA Ingress (admin users). The terminal port ships [unpublished and password-protected](/brain/reference/files-and-ports/#ports).
- **AppArmor.** A profile confines the container by denying the host-escape set: no mounting, no kernel modules, no raw sockets, no kernel tunables, no Docker socket, no ptracing out of the profile. brAIn rates **6/6** on the add-on store's security scale.
- **Backups.** `backup_exclude` keeps the OAuth credential, the terminal password, the chat scrollback, captures and the notification delivery ledger out of Home Assistant backups. Restoring a backup costs you one sign-in.
- **Secrets.** `secrets.yaml` is never snapshotted into the edit journal, and credentials are never read, written or included in any snapshot.
