---
title: Reference
description: Every BRUH Minecraft option with its default, the ports, where settings live, the panel tabs, offline behaviour, security, files and troubleshooting.
---

Look up any option, port, path or fix. Set options under **Settings › Apps › BRUH Minecraft ›
Configuration** (**Settings › Add-ons** before Home Assistant 2026.2). Entities, events and services are on
[Home Assistant Integration](/bruh-minecraft/home-assistant/).

## Configuration options

### Required

| Option | Default | What it does |
|--------|---------|--------------|
| `eula` | `false` | **Set to `true` to start** (or accept it in the first-run wizard). Accepts the [Minecraft EULA](https://www.minecraft.net/eula). |

### Server type & version

| Option | Default | What it does |
|--------|---------|--------------|
| `server_type` | `paper` | `paper`, `purpur`, `folia`, `vanilla`, `fabric` or `forge`. Paper is recommended; BRUH Sight needs Paper or Purpur. |
| `minecraft_version` | `LATEST` | `LATEST`, `SNAPSHOT`, or pinned (`1.21.4`, `26.2`). For Paper and Folia, `LATEST` means the newest version with a **stable** build. A **new** world starts on the newest version. An existing world keeps its version (and gets newer builds of it) until you select **Upgrade this world** on the Add-ons tab. |
| `auto_update_server` | `true` | Re-resolve the server jar on every start. A failed check logs a warning and starts the installed server. |
| `active_world` | `default` | Which world is live (1–32 of `A–Z a–z 0–9 _ -`). Usually set by **Switch** on the Worlds tab. |

### Memory & JVM

| Option | Default | Notes |
|--------|---------|-------|
| `memory_mb` | `2048` | 512–65536, used as both `-Xms` and `-Xmx`. The app warns (log and panel) when less than about 2 GB would be left for the host. |
| `use_aikar_flags` | `true` | The widely used G1GC tuning for Minecraft. |
| `extra_jvm_args` | `""` | Your own extra JVM flags. |

| Players | `memory_mb` |
|---------|-------------|
| 4 | 2048 |
| 10, with plugins | 4096 |
| 20 or more, heavy | 6144–8192 |

**Tune for my hardware** on the Dashboard suggests a value for your machine.

### Backups & restarts

| Option | Default | Notes |
|--------|---------|-------|
| `auto_backup` | `true` | Back the world up on a schedule. |
| `backup_interval_minutes` | `60` | 5–1440. |
| `backup_keep_count` | `48` | 1–500. Archives past this number are deleted. Git snapshots past it [thin out with age](/bruh-minecraft/worlds/#back-up-a-world). |
| `backup_use_git` | `true` | `true` = git snapshots storing only changes; `false` = `.tar.gz` archives. |
| `auto_restart_on_crash` | `true` | Restart the server when it exits unexpectedly, including when the system kills it for memory. The wait grows from 10 seconds to 5 minutes, and it gives up after 10 restarts in an hour. A **Restart** you ask for brings it back either way (app 1.21.0 and later). |
| `auto_restart_schedule` | `""` | A cron expression in Home Assistant's time zone, such as `0 4 * * *` for 4 AM daily. The server warns players in chat a minute and ten seconds ahead, saves, and restarts. Blank: no scheduled restarts. App 1.21.0 and later. |

### Connection handling

| Option | Default | Notes |
|--------|---------|-------|
| `auto_kick_ghost_sessions` | `true` | When a new login is refused with "You are already connected", kicks the hung session so the retry succeeds. |
| `auto_quarantine_duplicates` | `true` | Moves duplicate plugin jars, and jars built for a newer Minecraft than the server runs, to `plugins/.quarantine/` at start. Moved, never deleted. |

Connection throttle and idle timeout are per-world `server.properties` keys (`connection-throttle`,
`player-idle-timeout`) on the **Properties** tab.

### Bedrock cross-play

| Option | Default | Notes |
|--------|---------|-------|
| `enable_bedrock_support` | `true` | Install Geyser + Floodgate so Bedrock clients can join. |
| `geyser_auth_type` | `auto` | `auto` picks `offline` when the active world's `online-mode` is off, else `floodgate`. `floodgate`, `online` and `offline` force it. |
| `geyser_mtu` | `1400` | 576–1492. Drop to `1200` if iOS hangs on "Connecting…". |

See [Bedrock Players](/bruh-minecraft/bedrock/).

### Plugins

Besides the [Add-on browser](/bruh-minecraft/addons/), you can tick popular plugins or list your own
URLs. Only `paper`, `purpur` and `folia` load plugins.

**One-click plugins.** A ticked plugin is fetched from Modrinth at every start: the newest build
**for your server's Minecraft version** (a release build when there is one), or skipped with a
warning when there is none.

- Dependencies switch on with them. `install_essentialsx_chat` brings `install_essentialsx`, and
  `install_viabackwards` brings `install_viaversion`.
- Unticking does **not** remove the jar. Remove it on the Add-ons tab.

| Option | Default | Plugin | What it does |
|--------|---------|--------|--------------|
| `install_viaversion` | `true` | ViaVersion | Newer clients can join |
| `install_viabackwards` | `true` | ViaBackwards | Older clients can join |
| `install_essentialsx` | `false` | EssentialsX | Homes, `/tpa`, warps, kits, `/heal` |
| `install_essentialsx_chat` | `false` | EssentialsXChat | Chat formatting and group prefixes |
| `install_luckperms` | `false` | LuckPerms | Permissions and groups |
| `install_worldedit` | `false` | WorldEdit | In-game mass block editing for builders |
| `install_coreprotect` | `false` | CoreProtect | Who placed or broke what, and rollback |
| `install_griefprevention` | `false` | GriefPrevention | Golden-shovel land claims |
| `install_mcmmo` | `false` | mcMMO | Nothing: mcMMO is not on Modrinth. Use a custom URL |
| `install_chestsort` | `false` | ChestSort | Sorted chests and inventories |
| `install_veinminer` | `false` | VeinMiner | Break a whole vein at once |
| `install_spark` | `false` | Spark | Nothing: Paper and Purpur have it built in from Minecraft 1.21 on. Run `/spark` |

**Custom URLs.** For anything else:

```yaml
plugins:
  - url: https://example.com/Essentials-2.21.2.jar
    name: Essentials.jar          # optional: the file name in plugins/
  - url: https://example.com/ViaVersion.jar
```

- Every entry needs its `url:`. Home Assistant refuses a plain address.
- A bad URL is skipped with a warning and never blocks startup.
- Unchanged jars are not downloaded again.
- A jar deleted on the panel comes back on the next start while its URL or tick is still set.

:::tip
GitHub `releases/latest/download/X.jar` URLs only resolve when the asset is named exactly `X.jar`.
Versioned file names need a pinned URL.
:::

The [Command Generator](/bruh-minecraft/command-generator/) builds commands for these plugins with a
form and a copy button.

### Other

| Option | Default | Notes |
|--------|---------|-------|
| `rcon_password` | `""` | The password for RCON on port 25575, which the panel and the integration use. Leave it blank and the app generates a 32-character one and keeps it in `/data/panel/rcon.secret`. From app 1.21.0, RCON listens only on `127.0.0.1` on Paper, Purpur and Folia; on the other server types it is on your network. |
| `enable_ha_integration` | `true` | Deploy the `bruh_minecraft` integration and its bridge. |
| `announce_ha_events` | `true` | Lets Home Assistant post in chat with `bruh_minecraft.say` and the Broadcast notify entity. Off, both are refused and the sensors and other services keep working. App 1.21.0 and later. |
| `log_level` | `info` | `trace` to `fatal`; the app's own log, not the server's. |

## Ports

| Port | What | Needed? |
|------|------|---------|
| 25565/tcp + udp | Minecraft Java Edition | For anyone joining from Java |
| 19132/udp | Minecraft Bedrock, through Geyser | With `enable_bedrock_support` on: phones, tablets, consoles and Windows Bedrock |
| 24454/udp | Simple Voice Chat | Only with that plugin installed |

The app runs with host networking (Bedrock LAN discovery needs it), so these answer on the host's
own address. The management panel (8099) answers only through Home Assistant.

## What's set where

| What | Where | Scope |
|------|-------|-------|
| How the app runs: EULA, server type and version, memory, backups, Bedrock, plugin ticks and URLs, log level | The **Configuration** tab | Every world |
| How a world plays: `server.properties` | The **Properties** tab | Per world |
| Players, ops, whitelist and bans | The **Players** tab (each world's JSON files) | Per world |
| Add-ons | The **Add-ons** tab (`.bruh-addons.json`) | Per world |

Each world's `server.properties` starts with defaults on first boot, then it is yours. Difficulty,
game mode and whitelist apply live, and the rest on the next restart. The app rewrites its own keys
at every start (the port, RCON, query, status and a few stability keys such as `max-tick-time`),
keeps `enforce-whitelist` equal to `white-list`, and in offline mode keeps
`enforce-secure-profile` off.

Experimental features (Mojang's *feature packs*) go in `initial-enabled-packs`, comma-separated,
keeping `vanilla`. They affect only **newly generated** worlds, so create a fresh world with the pack
enabled.

## Panel tabs

| Tab | What it does |
|-----|--------------|
| **Dashboard** | Status, players online, uptime, the memory the server holds on this machine, TPS with a healthy/degraded/struggling badge, **Tune for my hardware**, quick chat and a quick command, and brAIn's **Companion** card. A banner warns when the server log cannot be heard |
| **Console** | The live, colour-coded server log, and a command box (no leading slash needed) |
| **Players** | Whether the whitelist is on, with one button to change it. While it is off, it names everyone who has played here and is not listed. **Add these *N* and turn it on** adds them first, and **Turn on without them** leaves them off. If a name cannot be added, the whitelist stays off and the panel says which. Everyone who has joined or is listed, online or when last on, with **Make operator** and a **More** menu for **Kick** (while online) and **Ban…** or **Pardon**. **Whitelist** is a button on the row while the whitelist is on, and under **More** while it is off. Operator, kick and ban ask first. What [waits for a player's next join](/bruh-minecraft/home-assistant/#change-something-for-a-player-who-is-off) is listed too, each with **Cancel** |
| **Properties** | The active world's `server.properties` |
| **Add-ons** | Everything in the world and whether it needs a restart, server software and updates, and the Modrinth browser. See [Add-on Browser](/bruh-minecraft/addons/) |
| **Backups** | Snapshots and archives by day, with Restore. See [Worlds & Backups](/bruh-minecraft/worlds/) |
| **Worlds** | Switch, create, rename, import, download, delete, and featured worlds |

| Header control | What it does |
|----------------|--------------|
| **Backup** | Backs the active world up now |
| **Restart** | Restarts the Minecraft server only, not the app. It applies changed memory, JVM, crash-restart and Bedrock options; another world, server type or version needs a restart of the app |
| **Stop** | Stops the server. It stays down until you start the app again |
| **Update** | Shown only when something newer is waiting. **Update Paper** (or your server type) downloads the newer build, loaded at the next restart; **Minecraft x.y** opens **Upgrade this world** on the Add-ons tab |
| Version · changelog | Opens the release notes. It reads *"Updated since you last looked"* after an update |

On a phone the header buttons fold into a **Server** menu.

![The Console tab: Auto-scroll, Clear, a command box with Send, and the live log with joins, chat, an advancement, a save and one warning line in amber](./images/panel-console.webp)

![The Dashboard on a phone: a Server menu in the header, the tabs, the Status card with players online, the Performance card with TPS and Tune for my hardware, and Quick chat](./images/panel-dashboard-phone.webp)

## Offline behaviour

The server starts with no internet once it has been online once. When the download servers cannot be
reached at start, the app reuses the cached server jar, plugins, Geyser and Floodgate. Settings,
players, backups, the panel and the Home Assistant integration work as usual. The very first start
needs internet.

## Security

- **The panel only answers requests that arrive through Home Assistant.** It refuses any connection
  that is not from the Supervisor or the machine itself. Two paths stay public: `/pack/<name>`, which
  players' games fetch resource packs from, and `/api/health`.
- **AppArmor is on.** Plugin jars run with the server's full authority, so the container is confined.
- **Add-on downloads are verified** against the SHA-512 Modrinth publishes.
- **A watchdog** polls `/api/health` and restarts a hung panel.
- **The RCON password is in your configuration folder.** Minecraft reads it from each world's
  `server.properties`, so a Home Assistant backup that includes the configuration holds it, as does a
  copy of `/config/minecraft-worlds/`. The app's own backup leaves out its copy and the console log,
  and the zip from **Download** has no password in it. After giving somebody your backup or that
  folder, set a new `rcon_password` and restart the app.

## Where data lives

| Path | Contents |
|------|----------|
| `/config/minecraft/` | Link to the active world |
| `/config/minecraft-worlds/<world>/` | Full server root per world |
| `/config/minecraft-backups/<world>/` | Git snapshots or archives, per world |
| `/config/resource-packs/` | Uploaded resource packs |
| `/config/www/minecraft/` | Pictures of the companion's finished builds |
| `/config/.bruh_minecraft/` | The Home Assistant bridge |
| `/config/custom_components/bruh_minecraft/` | The integration |
| `/data/server-cache/` | Cached jars |
| `/data/panel/` | Panel state, RCON secret, console log |

## Troubleshooting

### Won't start

| Symptom | Fix |
|---------|-----|
| `EULA not accepted yet` | Finish the wizard, or `eula: true`. |
| `address already in use: 25565` | Stop whatever else listens on 25565 (another server, or a second copy of this app). The app uses host networking and always sets `server-port=25565`, so the port cannot be remapped. |
| Out-of-memory crashes | Raise `memory_mb`, and check the host has room (the app warns). |
| The Dashboard says *smooth · memory set too high* | The server keeps up, but `memory_mb` is more than fits beside everything else on the machine. Select **Tune for my hardware**. |
| A plugin warning, then it continues | A bad URL in `plugins:`. Fix or remove it. |
| A one-click plugin did not appear | No Modrinth build exists for your Minecraft version; the log names it. |
| A plugin moved to `plugins/.quarantine/` | A duplicate, or built for a newer Minecraft. Install a build for your version. |

### Connection

| Symptom | Fix |
|---------|-----|
| Cannot connect from the internet | Forward `25565/tcp` for Java and `19132/udp` for Bedrock. Never forward `8099` or `25575`. |
| Opening the panel by IP shows `forbidden: open this panel from Home Assistant` | This is intended. Open it from the sidebar. Each refusal is in the app log. |
| "Please log into Xbox" | Set the world's `online-mode` to **Off** on **Properties** (home network only). |
| iOS hangs on "Connecting…" | `geyser_mtu: 1200`. |
| "You are already connected" | The ghost-session kicker clears it; or kick from **Players**. |
| Bedrock not in the Friends tab | Same subnet/VLAN? Add the server by IPv4 and port 19132. |

### Performance and the world

| Symptom | Fix |
|---------|-----|
| TPS sensors unavailable | TPS is only reported by Paper, Purpur and Folia. |
| Sagging TPS | Lower view distance (8) and simulation distance (6) on **Properties**; run `/spark profiler start` to find the cause (built into Paper and Purpur from Minecraft 1.21 on). |
| The Dashboard says the feed may miss chat | A plugin or script changed the join or chat format so joins are not being heard. The `world_feed` sensor carries the reason. |
| The companion's bubble never shows | BRUH Sight needs Paper or Purpur; the app log says when it is not answering. |

### Where to look

| Log | Where |
|-----|-------|
| Start-up errors | The app's **Log** tab. Set `log_level: debug` and reproduce for more detail |
| Live server log | The panel's **Console** tab |
| Full server log | `/data/panel/console.log` |

File issues at <https://github.com/bruhautomation/BRUH-HA-Apps/issues>.
