// The Minecraft command generator: the catalog of commands, a builder for each
// kind, the picker and the page around them, in that order. Bundled by the
// build. It used to be compiled in the reader's browser, which cost a 3 MB
// compiler download on every visit.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';

// ── data ────────────────────────────────────────────────────────────
const PLUGINS = [
  { id: 'vanilla',     name: 'Vanilla',         color: '#6cc24a', count: 0, desc: 'Java Edition 1.20+' },
  { id: 'essentials',  name: 'EssentialsX',     color: '#3d6cc7', count: 0, desc: 'Player utilities' },
  { id: 'worldedit',   name: 'WorldEdit',       color: '#f7c948', count: 0, desc: 'Region editing' },
  { id: 'worldguard',  name: 'WorldGuard',      color: '#e0463c', count: 0, desc: 'Region protection (add it on the Add-ons tab)' },
  { id: 'luckperms',   name: 'LuckPerms',       color: '#b194c9', count: 0, desc: 'Permissions' },
  { id: 'multiverse',  name: 'Multiverse',      color: '#4ad9d9', count: 0, desc: 'World management' },
  { id: 'mcmmo',       name: 'mcMMO',           color: '#2ec27e', count: 0, desc: 'RPG skills (its jar goes in plugins:)' },
  { id: 'coreprotect', name: 'CoreProtect',     color: '#7a3a9a', count: 0, desc: 'Block logging' },
];

const COMMANDS = [
  { id: 'give',    plugin: 'vanilla',    name: '/give',    desc: 'Give items to a player',           tag: 'OP', kind: 'give' },
  { id: 'summon',  plugin: 'vanilla',    name: '/summon',  desc: 'Summon an entity at a position',  tag: 'OP', kind: 'summon' },
  { id: 'tp',      plugin: 'vanilla',    name: '/tp',      desc: 'Teleport entities',                tag: 'OP', kind: 'tp' },
  { id: 'effect',  plugin: 'vanilla',    name: '/effect',  desc: 'Apply or clear status effects',    tag: 'OP', kind: 'effect' },
  { id: 'gamemode',plugin: 'vanilla',    name: '/gamemode',desc: 'Change a player’s game mode', tag: 'OP', kind: 'gamemode' },
  { id: 'weather', plugin: 'vanilla',    name: '/weather', desc: 'Set the weather',                  tag: 'OP', kind: 'weather' },
  { id: 'time',    plugin: 'vanilla',    name: '/time',    desc: 'Set or query the world time',      tag: 'OP', kind: 'time' },
  { id: 'tellraw', plugin: 'vanilla',    name: '/tellraw', desc: 'Send rich-text messages',          tag: 'OP', kind: 'tellraw' },
  { id: 'kill',    plugin: 'vanilla',    name: '/kill',    desc: 'Kill matching entities',           tag: 'OP', kind: 'kill' },
  { id: 'fill',    plugin: 'vanilla',    name: '/fill',    desc: 'Fill a region with a block',       tag: 'OP', kind: 'fill' },
  { id: 'heal',     plugin: 'essentials', name: '/heal',    desc: 'Restore health',                  tag: 'ESS', kind: 'simple', tmpl: '/heal {target}', params: ['target'] },
  { id: 'feed',     plugin: 'essentials', name: '/feed',    desc: 'Restore hunger',                  tag: 'ESS', kind: 'simple', tmpl: '/feed {target}', params: ['target'] },
  { id: 'fly',      plugin: 'essentials', name: '/fly',     desc: 'Toggle flight',                   tag: 'ESS', kind: 'simple', tmpl: '/fly {target}', params: ['target'] },
  { id: 'god',      plugin: 'essentials', name: '/god',     desc: 'Toggle invincibility',            tag: 'ESS', kind: 'simple', tmpl: '/god {target}', params: ['target'] },
  { id: 'we_set',   plugin: 'worldedit',  name: '//set',    desc: 'Fill selection with a pattern',   tag: 'WE', kind: 'we_set' },
  { id: 'we_replace',plugin: 'worldedit', name: '//replace',desc: 'Replace blocks within selection', tag: 'WE', kind: 'we_replace' },
  { id: 'we_pos1',  plugin: 'worldedit',  name: '//pos1',   desc: 'Set first selection point',       tag: 'WE', kind: 'simple', tmpl: '//pos1' },
  { id: 'we_pos2',  plugin: 'worldedit',  name: '//pos2',   desc: 'Set second selection point',      tag: 'WE', kind: 'simple', tmpl: '//pos2' },
  { id: 'lp_grant', plugin: 'luckperms',  name: '/lp user', desc: 'Manage a user’s permissions', tag: 'LP', kind: 'simple', tmpl: '/lp user {target} permission set {permission} true', params: ['target','permission'] },
];

const BLOCKS = [
  { id: 'grass_block',  cat: 'building', cls: 'tile-grass',     name: 'Grass Block' },
  { id: 'dirt',         cat: 'building', cls: 'tile-dirt',      name: 'Dirt' },
  { id: 'stone',        cat: 'building', cls: 'tile-stone',     name: 'Stone' },
  { id: 'cobblestone',  cat: 'building', cls: 'tile-cobble',    name: 'Cobblestone' },
  { id: 'sand',         cat: 'building', cls: 'tile-sand',      name: 'Sand' },
  { id: 'oak_log',      cat: 'building', cls: 'tile-log-side',  name: 'Oak Log' },
  { id: 'oak_planks',   cat: 'building', cls: 'tile-planks',    name: 'Oak Planks' },
  { id: 'oak_leaves',   cat: 'building', cls: 'tile-leaves',    name: 'Oak Leaves' },
  { id: 'glass',        cat: 'building', cls: 'tile-glass',     name: 'Glass' },
  { id: 'netherrack',   cat: 'building', cls: 'tile-netherrack',name: 'Netherrack' },
  { id: 'obsidian',     cat: 'building', cls: 'tile-obsidian',  name: 'Obsidian' },
  { id: 'water',        cat: 'building', cls: 'tile-water',     name: 'Water' },
  { id: 'lava',         cat: 'building', cls: 'tile-lava',      name: 'Lava' },
  { id: 'tnt',          cat: 'building', cls: 'tile-tnt',       name: 'TNT' },
  { id: 'diamond_ore',  cat: 'ores',     cls: 'tile-diamond',   name: 'Diamond Ore' },
  { id: 'emerald_ore',  cat: 'ores',     cls: 'tile-emerald',   name: 'Emerald Ore' },
  { id: 'gold_ore',     cat: 'ores',     cls: 'tile-gold',      name: 'Gold Ore' },
  { id: 'iron_ore',     cat: 'ores',     cls: 'tile-iron',      name: 'Iron Ore' },
  { id: 'redstone_ore', cat: 'ores',     cls: 'tile-redstone',  name: 'Redstone Ore' },
  { id: 'lapis_ore',    cat: 'ores',     cls: 'tile-lapis',     name: 'Lapis Ore' },
  { id: 'coal_ore',     cat: 'ores',     cls: 'tile-coal',      name: 'Coal Ore' },
  { id: 'white_wool',   cat: 'wool',     cls: 'tile-wool-white', name: 'White Wool' },
  { id: 'red_wool',     cat: 'wool',     cls: 'tile-wool-red',   name: 'Red Wool' },
  { id: 'blue_wool',    cat: 'wool',     cls: 'tile-wool-blue',  name: 'Blue Wool' },
  { id: 'yellow_wool',  cat: 'wool',     cls: 'tile-wool-yellow',name: 'Yellow Wool' },
  { id: 'green_wool',   cat: 'wool',     cls: 'tile-wool-green', name: 'Green Wool' },
  { id: 'orange_wool',  cat: 'wool',     cls: 'tile-wool-orange',name: 'Orange Wool' },
  { id: 'purple_wool',  cat: 'wool',     cls: 'tile-wool-purple',name: 'Purple Wool' },
  { id: 'black_wool',   cat: 'wool',     cls: 'tile-wool-black', name: 'Black Wool' },
];

const ITEMS = [
  { id: 'diamond_sword',    cat: 'tools',   cls: 'tile-diamond', name: 'Diamond Sword' },
  { id: 'diamond_pickaxe',  cat: 'tools',   cls: 'tile-diamond', name: 'Diamond Pickaxe' },
  { id: 'iron_sword',       cat: 'tools',   cls: 'tile-iron',    name: 'Iron Sword' },
  { id: 'iron_pickaxe',     cat: 'tools',   cls: 'tile-iron',    name: 'Iron Pickaxe' },
  { id: 'golden_apple',     cat: 'food',    cls: 'tile-gold',    name: 'Golden Apple' },
  { id: 'enchanted_book',   cat: 'misc',    cls: 'tile-lapis',   name: 'Enchanted Book' },
  { id: 'ender_pearl',      cat: 'misc',    cls: 'tile-emerald', name: 'Ender Pearl' },
  { id: 'totem_of_undying', cat: 'misc',    cls: 'tile-gold',    name: 'Totem of Undying' },
  { id: 'elytra',           cat: 'misc',    cls: 'tile-wool-purple', name: 'Elytra' },
  { id: 'netherite_ingot',  cat: 'misc',    cls: 'tile-obsidian', name: 'Netherite Ingot' },
];

const MOBS = [
  { id: 'zombie',    cat: 'hostile',  cls: 'tile-zombie',   name: 'Zombie' },
  { id: 'skeleton',  cat: 'hostile',  cls: 'tile-skeleton', name: 'Skeleton' },
  { id: 'creeper',   cat: 'hostile',  cls: 'tile-creeper',  name: 'Creeper' },
  { id: 'spider',    cat: 'hostile',  cls: 'tile-spider',   name: 'Spider' },
  { id: 'enderman',  cat: 'hostile',  cls: 'tile-enderman', name: 'Enderman' },
  { id: 'blaze',     cat: 'hostile',  cls: 'tile-blaze',    name: 'Blaze' },
  { id: 'pillager',  cat: 'hostile',  cls: 'tile-pillager', name: 'Pillager' },
  { id: 'pig',       cat: 'passive',  cls: 'tile-pig',      name: 'Pig' },
  { id: 'cow',       cat: 'passive',  cls: 'tile-cow',      name: 'Cow' },
  { id: 'sheep',     cat: 'passive',  cls: 'tile-sheep',    name: 'Sheep' },
  { id: 'villager',  cat: 'passive',  cls: 'tile-villager', name: 'Villager' },
  { id: 'axolotl',   cat: 'passive',  cls: 'tile-axolotl',  name: 'Axolotl' },
];

const EFFECTS = [
  { id: 'speed', name: 'Speed', c: '#7CAFC6' },
  { id: 'slowness', name: 'Slowness', c: '#5A6C81' },
  { id: 'haste', name: 'Haste', c: '#D9C043' },
  { id: 'mining_fatigue', name: 'Mining Fatigue', c: '#4A4217' },
  { id: 'strength', name: 'Strength', c: '#932423' },
  { id: 'instant_health', name: 'Instant Health', c: '#F82423' },
  { id: 'instant_damage', name: 'Instant Damage', c: '#430A09' },
  { id: 'jump_boost', name: 'Jump Boost', c: '#22FF4C' },
  { id: 'nausea', name: 'Nausea', c: '#551D4A' },
  { id: 'regeneration', name: 'Regeneration', c: '#CD5CAB' },
  { id: 'resistance', name: 'Resistance', c: '#9990D8' },
  { id: 'fire_resistance', name: 'Fire Resistance', c: '#E49A3A' },
  { id: 'water_breathing', name: 'Water Breathing', c: '#2E5299' },
  { id: 'invisibility', name: 'Invisibility', c: '#7F8392' },
  { id: 'blindness', name: 'Blindness', c: '#1F1F23' },
  { id: 'night_vision', name: 'Night Vision', c: '#1F1FA1' },
  { id: 'hunger', name: 'Hunger', c: '#587653' },
  { id: 'weakness', name: 'Weakness', c: '#484D48' },
  { id: 'poison', name: 'Poison', c: '#4E9331' },
  { id: 'wither', name: 'Wither', c: '#352A27' },
  { id: 'absorption', name: 'Absorption', c: '#2552A5' },
  { id: 'glowing', name: 'Glowing', c: '#94A061' },
  { id: 'levitation', name: 'Levitation', c: '#CEFFFF' },
  { id: 'luck', name: 'Luck', c: '#339900' },
  { id: 'slow_falling', name: 'Slow Falling', c: '#F7F8E0' },
  { id: 'conduit_power', name: 'Conduit Power', c: '#1DC2D1' },
  { id: 'dolphins_grace', name: "Dolphin's Grace", c: '#88A3BE' },
  { id: 'bad_omen', name: 'Bad Omen', c: '#0B6138' },
  { id: 'hero_of_village', name: 'Hero of Village', c: '#44FF44' },
  { id: 'darkness', name: 'Darkness', c: '#292721' },
];

const MC_COLORS = [
  { id: 'black', hex: '#000000', code: '0' },
  { id: 'dark_blue', hex: '#0000AA', code: '1' },
  { id: 'dark_green', hex: '#00AA00', code: '2' },
  { id: 'dark_aqua', hex: '#00AAAA', code: '3' },
  { id: 'dark_red', hex: '#AA0000', code: '4' },
  { id: 'dark_purple', hex: '#AA00AA', code: '5' },
  { id: 'gold', hex: '#FFAA00', code: '6' },
  { id: 'gray', hex: '#AAAAAA', code: '7' },
  { id: 'dark_gray', hex: '#555555', code: '8' },
  { id: 'blue', hex: '#5555FF', code: '9' },
  { id: 'green', hex: '#55FF55', code: 'a' },
  { id: 'aqua', hex: '#55FFFF', code: 'b' },
  { id: 'red', hex: '#FF5555', code: 'c' },
  { id: 'light_purple', hex: '#FF55FF', code: 'd' },
  { id: 'yellow', hex: '#FFFF55', code: 'e' },
  { id: 'white', hex: '#FFFFFF', code: 'f' },
];

const SELECTORS = [
  { v: '@p', d: 'Nearest player' },
  { v: '@a', d: 'All players' },
  { v: '@r', d: 'Random player' },
  { v: '@s', d: 'Self' },
  { v: '@e', d: 'All entities' },
];


// ── catalog-expansion: full vanilla 1.20+ block / item / mob registry ──
;(function() {
function tc(s) { return s.split('_').map(w => w[0].toUpperCase() + w.slice(1)).join(' '); }

const DYE_COLORS = ['white','orange','magenta','light_blue','yellow','lime','pink','gray','light_gray','cyan','purple','blue','brown','green','red','black'];
const ALL_WOODS = ['oak','spruce','birch','jungle','acacia','dark_oak','mangrove','cherry','bamboo','crimson','warped'];
const TOOL_TIERS = ['wooden','stone','iron','golden','diamond','netherite'];
const ARMOR_TIERS = ['leather','chainmail','iron','golden','diamond','netherite'];
const has = (arr, id) => arr.some(x => x.id === id);

// Colored block variants (16 dye colors × N variants) — wool, carpet, concrete,
// concrete_powder, terracotta, glazed_terracotta, stained_glass, stained_glass_pane,
// shulker_box, banner, candle, bed.
DYE_COLORS.forEach(c => {
  const cls = `tile-mc-${c}`;
  ['wool','carpet','concrete','concrete_powder','terracotta','glazed_terracotta','stained_glass','stained_glass_pane'].forEach(t => {
    const id = `${c}_${t}`;
    if (has(BLOCKS, id)) return;
    const woolPx = ['white','red','blue','yellow','green','orange','purple','black'];
    BLOCKS.push({id, cat:'colored', cls: t === 'wool' && woolPx.includes(c) ? `tile-wool-${c}` : cls, name:`${tc(c)} ${tc(t)}`});
  });
  ['shulker_box'].forEach(t => { if (!has(BLOCKS, `${c}_${t}`)) BLOCKS.push({id:`${c}_${t}`, cat:'storage', cls, name:`${tc(c)} ${tc(t)}`}); });
  ['banner','candle','bed'].forEach(t => { if (!has(BLOCKS, `${c}_${t}`)) BLOCKS.push({id:`${c}_${t}`, cat:'decoration', cls, name:`${tc(c)} ${tc(t)}`}); });
  ITEMS.push({id:`${c}_dye`, cat:'materials', cls, name:`${tc(c)} Dye`});
});
[
  ['terracotta','colored','tile-mc-orange'],['glass_pane','building','tile-glass'],
  ['tinted_glass','building','tile-mc-black'],['shulker_box','storage','tile-mc-purple'],
].forEach(([id,cat,cls]) => { if (!has(BLOCKS, id)) BLOCKS.push({id,cat,cls,name:tc(id)}); });

// Wood family (overworld 8 + bamboo + nether 2) × log/planks/slab/stairs/etc.
ALL_WOODS.forEach(w => {
  const isNether = w === 'crimson' || w === 'warped';
  const isBamboo = w === 'bamboo';
  const plankCls = `tile-wood-${w}`;
  const logCls = isBamboo ? `tile-wood-bamboo` : `tile-log-${w}`;
  const leafCls = `tile-leaves-${w}`;
  const stem = isNether ? 'stem' : (isBamboo ? 'block' : 'log');
  const woody = isNether ? 'hyphae' : (isBamboo ? null : 'wood');
  [
    [stem, logCls, 'wood'], [`stripped_${stem}`, plankCls, 'wood'],
    woody && [woody, logCls, 'wood'], woody && [`stripped_${woody}`, plankCls, 'wood'],
    ['planks', plankCls, 'wood'],
    ['slab', plankCls, 'wood'], ['stairs', plankCls, 'wood'],
    ['fence', plankCls, 'wood'], ['fence_gate', plankCls, 'wood'],
    ['door', plankCls, 'wood'], ['trapdoor', plankCls, 'wood'],
    ['pressure_plate', plankCls, 'wood'], ['button', plankCls, 'wood'],
    ['sign', plankCls, 'wood'], ['hanging_sign', plankCls, 'wood'],
  ].filter(Boolean).forEach(([t, cls, cat]) => {
    const id = `${w}_${t}`;
    if (!has(BLOCKS, id)) BLOCKS.push({id, cat, cls, name:`${tc(w)} ${tc(t)}`});
  });
  if (!isNether && !isBamboo) {
    if (!has(BLOCKS, `${w}_leaves`)) BLOCKS.push({id:`${w}_leaves`, cat:'plants', cls: leafCls, name:`${tc(w)} Leaves`});
    if (!has(BLOCKS, `${w}_sapling`)) BLOCKS.push({id:`${w}_sapling`, cat:'plants', cls: leafCls, name:`${tc(w)} Sapling`});
    ITEMS.push({id:`${w}_boat`, cat:'transport', cls: plankCls, name:`${tc(w)} Boat`});
    ITEMS.push({id:`${w}_chest_boat`, cat:'transport', cls: plankCls, name:`${tc(w)} Boat with Chest`});
  }
});
[
  ['bamboo_mosaic','wood','tile-wood-bamboo'],['bamboo_mosaic_slab','wood','tile-wood-bamboo'],
  ['bamboo_mosaic_stairs','wood','tile-wood-bamboo'],
  ['crimson_fungus','plants','tile-mc-red'],['warped_fungus','plants','tile-mc-cyan'],
  ['crimson_roots','plants','tile-mc-red'],['warped_roots','plants','tile-mc-cyan'],
  ['crimson_nylium','nether','tile-mc-red'],['warped_nylium','nether','tile-mc-cyan'],
  ['nether_wart_block','nether','tile-mc-red'],['warped_wart_block','nether','tile-mc-cyan'],
].forEach(([id,cat,cls]) => { if (!has(BLOCKS, id)) BLOCKS.push({id,cat,cls,name:tc(id)}); });

// Tools / armor by tier
TOOL_TIERS.forEach(tier => {
  ['sword','pickaxe','axe','shovel','hoe'].forEach(tool => {
    const id = `${tier}_${tool}`;
    if (!has(ITEMS, id)) ITEMS.push({id, cat: tool === 'sword' ? 'weapons' : 'tools', cls:`tile-tier-${tier}`, name:`${tc(tier)} ${tc(tool)}`});
  });
});
ARMOR_TIERS.forEach(tier => {
  ['helmet','chestplate','leggings','boots'].forEach(piece => {
    const id = `${tier}_${piece}`;
    if (!has(ITEMS, id)) ITEMS.push({id, cat:'armor', cls:`tile-tier-${tier}`, name:`${tc(tier)} ${tc(piece)}`});
  });
});
[
  ['shears','tools','tile-tier-iron'],['flint_and_steel','tools','tile-tier-iron'],
  ['fishing_rod','tools','tile-wood-oak'],['carrot_on_a_stick','tools','tile-wood-oak'],
  ['warped_fungus_on_a_stick','tools','tile-wood-warped'],['lead','tools','tile-wood-oak'],
  ['name_tag','tools','tile-tier-leather'],['brush','tools','tile-wood-oak'],
  ['compass','tools','tile-tier-iron'],['recovery_compass','tools','tile-mc-purple'],
  ['clock','tools','tile-tier-golden'],['spyglass','tools','tile-mc-orange'],
  ['bucket','tools','tile-tier-iron'],['water_bucket','tools','tile-water'],
  ['lava_bucket','tools','tile-lava'],['milk_bucket','tools','tile-mc-white'],
  ['powder_snow_bucket','tools','tile-mc-white'],['axolotl_bucket','tools','tile-mc-pink'],
  ['cod_bucket','tools','tile-mc-light_gray'],['salmon_bucket','tools','tile-mc-pink'],
  ['pufferfish_bucket','tools','tile-mc-yellow'],['tropical_fish_bucket','tools','tile-mc-orange'],
  ['tadpole_bucket','tools','tile-mc-brown'],
  ['book','tools','tile-mc-brown'],['writable_book','tools','tile-mc-brown'],
  ['written_book','tools','tile-mc-brown'],['enchanted_book','tools','tile-mc-light_blue'],
  ['paper','tools','tile-mc-white'],['map','tools','tile-mc-yellow'],['filled_map','tools','tile-mc-yellow'],
  ['saddle','tools','tile-mc-brown'],['totem_of_undying','tools','tile-tier-golden'],
  ['turtle_helmet','armor','tile-mc-green'],['wolf_armor','armor','tile-tier-netherite'],
  ['elytra','armor','tile-mc-light_gray'],
].forEach(([id,cat,cls]) => { if (!has(ITEMS, id)) ITEMS.push({id,cat,cls,name:tc(id)}); });
['leather','iron','golden','diamond'].forEach(t => { if (!has(ITEMS, `${t}_horse_armor`)) ITEMS.push({id:`${t}_horse_armor`, cat:'armor', cls:`tile-tier-${t}`, name:`${tc(t)} Horse Armor`}); });

// Weapons / projectiles
[
  ['bow','tile-wood-oak'],['crossbow','tile-wood-oak'],['arrow','tile-wood-oak'],
  ['spectral_arrow','tile-mc-yellow'],['tipped_arrow','tile-mc-purple'],
  ['shield','tile-wood-oak'],['trident','tile-mc-cyan'],['mace','tile-tier-netherite'],
  ['snowball','tile-mc-white'],['egg','tile-mc-white'],
  ['ender_pearl','tile-mc-cyan'],['ender_eye','tile-mc-green'],
  ['fire_charge','tile-mc-orange'],['wind_charge','tile-mc-light_blue'],
].forEach(([id,cls]) => { if (!has(ITEMS, id)) ITEMS.push({id, cat:'weapons', cls, name:tc(id)}); });

// Food
[
  ['apple','red'],['carrot','orange'],['golden_carrot','yellow'],['potato','brown'],
  ['baked_potato','brown'],['poisonous_potato','green'],['beetroot','red'],['beetroot_soup','red'],
  ['mushroom_stew','brown'],['suspicious_stew','purple'],['rabbit_stew','brown'],
  ['bread','yellow'],['cake','white'],['cookie','brown'],['pumpkin_pie','orange'],
  ['melon_slice','red'],['glistering_melon_slice','yellow'],['sweet_berries','red'],
  ['glow_berries','orange'],['chorus_fruit','purple'],['popped_chorus_fruit','purple'],
  ['raw_beef','red'],['cooked_beef','brown'],['raw_porkchop','pink'],['cooked_porkchop','brown'],
  ['raw_chicken','white'],['cooked_chicken','yellow'],['raw_mutton','red'],['cooked_mutton','brown'],
  ['raw_rabbit','red'],['cooked_rabbit','brown'],['raw_cod','light_gray'],['cooked_cod','brown'],
  ['raw_salmon','pink'],['cooked_salmon','brown'],['tropical_fish','orange'],['pufferfish','yellow'],
  ['rotten_flesh','green'],['spider_eye','red'],['fermented_spider_eye','red'],
  ['honey_bottle','yellow'],['dried_kelp','green'],['kelp','green'],['nautilus_shell','white'],
  ['golden_apple','yellow'],['enchanted_golden_apple','yellow'],
].forEach(([id,c]) => { if (!has(ITEMS, id)) ITEMS.push({id, cat:'food', cls:`tile-mc-${c}`, name:tc(id)}); });

// Materials
[
  ['stick','tile-wood-oak'],['coal','tile-mc-black'],['charcoal','tile-mc-black'],
  ['iron_ingot','tile-iron'],['gold_ingot','tile-gold'],['copper_ingot','tile-mc-orange'],
  ['netherite_ingot','tile-tier-netherite'],['netherite_scrap','tile-tier-netherite'],
  ['raw_iron','tile-mc-light_gray'],['raw_copper','tile-mc-orange'],['raw_gold','tile-mc-yellow'],
  ['iron_nugget','tile-iron'],['gold_nugget','tile-gold'],
  ['diamond','tile-diamond'],['emerald','tile-emerald'],['lapis_lazuli','tile-lapis'],
  ['quartz','tile-mc-white'],['amethyst_shard','tile-mc-purple'],['echo_shard','tile-mc-cyan'],
  ['flint','tile-mc-gray'],['leather','tile-mc-brown'],['rabbit_hide','tile-mc-brown'],
  ['feather','tile-mc-white'],['bone','tile-mc-white'],['bone_meal','tile-mc-white'],
  ['gunpowder','tile-mc-gray'],['blaze_powder','tile-mc-orange'],['blaze_rod','tile-mc-orange'],
  ['ghast_tear','tile-mc-white'],['glowstone_dust','tile-mc-yellow'],['redstone','tile-redstone'],
  ['glow_ink_sac','tile-mc-cyan'],['ink_sac','tile-mc-black'],
  ['slime_ball','tile-mc-lime'],['magma_cream','tile-mc-orange'],['phantom_membrane','tile-mc-light_gray'],
  ['rabbit_foot','tile-mc-pink'],['shulker_shell','tile-mc-purple'],['nether_star','tile-mc-white'],
  ['heart_of_the_sea','tile-mc-cyan'],['turtle_scute','tile-mc-green'],['armadillo_scute','tile-mc-brown'],
  ['honeycomb','tile-mc-yellow'],['clay_ball','tile-mc-light_gray'],
  ['breeze_rod','tile-mc-light_blue'],['heavy_core','tile-mc-gray'],
  ['trial_key','tile-mc-yellow'],['ominous_trial_key','tile-mc-purple'],
  ['firework_rocket','tile-mc-white'],['firework_star','tile-mc-yellow'],
  ['string','tile-mc-white'],['wheat','tile-mc-yellow'],['wheat_seeds','tile-mc-green'],
  ['pumpkin_seeds','tile-mc-orange'],['melon_seeds','tile-mc-green'],['beetroot_seeds','tile-mc-red'],
  ['torchflower_seeds','tile-mc-orange'],['pitcher_pod','tile-mc-purple'],
  ['sugar','tile-mc-white'],['nether_wart','tile-mc-red'],['dragon_breath','tile-mc-purple'],
].forEach(([id,cls]) => { if (!has(ITEMS, id)) ITEMS.push({id, cat:'materials', cls, name:tc(id)}); });

// Music discs
['13','cat','blocks','chirp','far','mall','mellohi','stal','strad','ward','11','wait','pigstep','otherside','relic','creator','5','precipice'].forEach(d =>
  ITEMS.push({id:`music_disc_${d}`, cat:'music', cls:'tile-mc-black', name:`Music Disc — ${d}`})
);

// Spawn eggs (color-tinted, one per spawnable mob)
const SPAWN_EGGS = {
  zombie:'green', skeleton:'light_gray', creeper:'lime', spider:'black', enderman:'black',
  witch:'purple', ghast:'white', blaze:'yellow', wither_skeleton:'gray',
  cow:'brown', pig:'pink', sheep:'white', chicken:'white',
  horse:'brown', donkey:'gray', mule:'brown', llama:'brown', trader_llama:'cyan',
  rabbit:'brown', fox:'orange', wolf:'gray', cat:'white', ocelot:'yellow',
  parrot:'lime', panda:'white', polar_bear:'white', mooshroom:'red',
  axolotl:'pink', allay:'light_blue', frog:'lime', tadpole:'brown',
  sniffer:'cyan', camel:'yellow', goat:'white', armadillo:'brown',
  villager:'brown', wandering_trader:'light_blue', iron_golem:'light_gray', snow_golem:'white',
  bee:'yellow', turtle:'green', strider:'red', hoglin:'pink', piglin:'pink', piglin_brute:'red',
  warden:'cyan', pillager:'gray', vindicator:'gray', evoker:'white', vex:'purple', ravager:'brown',
  drowned:'cyan', husk:'yellow', stray:'light_gray', phantom:'purple', shulker:'purple',
  zombified_piglin:'pink', zombie_villager:'green', salmon:'pink', cod:'brown',
  pufferfish:'yellow', tropical_fish:'pink', glow_squid:'cyan', squid:'blue',
  guardian:'green', elder_guardian:'green', silverfish:'gray', endermite:'black',
  slime:'lime', magma_cube:'orange', skeleton_horse:'light_gray', zombie_horse:'green',
  illusioner:'cyan', breeze:'light_blue', bogged:'green', creaking:'gray',
};
Object.entries(SPAWN_EGGS).forEach(([m,c]) => ITEMS.push({id:`${m}_spawn_egg`, cat:'spawn_eggs', cls:`tile-mc-${c}`, name:`${tc(m)} Spawn Egg`}));

// Potions / transport / misc
['potion','splash_potion','lingering_potion','glass_bottle','experience_bottle'].forEach(p =>
  ITEMS.push({id:p, cat:'potions', cls:'tile-mc-purple', name:tc(p)})
);
[
  ['minecart','tile-tier-iron'],['chest_minecart','tile-wood-oak'],['hopper_minecart','tile-tier-iron'],
  ['tnt_minecart','tile-tnt'],['furnace_minecart','tile-cobble'],['command_block_minecart','tile-mc-orange'],
].forEach(([id,cls]) => ITEMS.push({id, cat:'transport', cls, name:tc(id)}));
[
  ['tnt','tile-tnt'],['end_crystal','tile-mc-purple'],['bundle','tile-mc-brown'],
].forEach(([id,cls]) => { if (!has(ITEMS, id)) ITEMS.push({id, cat:'misc', cls, name:tc(id)}); });

// More natural / stone / brick blocks
[
  ['gravel','natural','tile-mc-light_gray'],['clay','natural','tile-mc-light_gray'],
  ['snow_block','natural','tile-mc-white'],['snow','natural','tile-mc-white'],
  ['ice','natural','tile-mc-light_blue'],['packed_ice','natural','tile-mc-light_blue'],
  ['blue_ice','natural','tile-mc-blue'],['mycelium','natural','tile-mc-purple'],
  ['podzol','natural','tile-mc-brown'],['coarse_dirt','natural','tile-mc-brown'],
  ['rooted_dirt','natural','tile-mc-brown'],['mud','natural','tile-mc-brown'],
  ['packed_mud','natural','tile-mc-brown'],['moss_block','natural','tile-mc-green'],
  ['moss_carpet','natural','tile-mc-green'],['amethyst_block','natural','tile-mc-purple'],
  ['budding_amethyst','natural','tile-mc-purple'],['pointed_dripstone','natural','tile-mc-brown'],
  ['dripstone_block','natural','tile-mc-brown'],['calcite','natural','tile-mc-white'],
  ['tuff','natural','tile-mc-gray'],['deepslate','natural','tile-mc-gray'],
  ['cobbled_deepslate','natural','tile-mc-gray'],['polished_deepslate','natural','tile-mc-gray'],
  ['red_sand','natural','tile-mc-red'],['bedrock','natural','tile-mc-black'],
  ['crying_obsidian','natural','tile-mc-purple'],
].forEach(([id,cat,cls]) => { if (!has(BLOCKS, id)) BLOCKS.push({id,cat,cls,name:tc(id)}); });

// Stone & brick variants
['stone_bricks','mossy_stone_bricks','cracked_stone_bricks','chiseled_stone_bricks','smooth_stone',
'polished_granite','polished_andesite','polished_diorite',
'sandstone','smooth_sandstone','cut_sandstone','chiseled_sandstone',
'red_sandstone','smooth_red_sandstone','cut_red_sandstone','chiseled_red_sandstone',
'bricks','mud_bricks','prismarine','prismarine_bricks','dark_prismarine',
'quartz_block','quartz_pillar','smooth_quartz','quartz_bricks','chiseled_quartz_block',
'nether_bricks','red_nether_bricks','cracked_nether_bricks','chiseled_nether_bricks',
'blackstone','polished_blackstone','polished_blackstone_bricks','cracked_polished_blackstone_bricks','gilded_blackstone',
'end_stone','end_stone_bricks','purpur_block','purpur_pillar',
'tuff_bricks','polished_tuff','deepslate_bricks','cracked_deepslate_bricks','deepslate_tiles',
'cracked_deepslate_tiles','chiseled_deepslate'].forEach(b => {
  if (!has(BLOCKS, b)) BLOCKS.push({id:b, cat:'stone', cls:'tile-stone', name:tc(b)});
});
['stone','cobblestone','mossy_cobblestone','granite','polished_granite','andesite','polished_andesite','diorite','polished_diorite','sandstone','smooth_sandstone','red_sandstone','smooth_red_sandstone','brick','mud_brick','prismarine','prismarine_brick','dark_prismarine','quartz','smooth_quartz','nether_brick','red_nether_brick','blackstone','polished_blackstone','polished_blackstone_brick','end_stone_brick','purpur','tuff','deepslate','cobbled_deepslate','polished_deepslate','deepslate_brick','deepslate_tile','stone_brick','mossy_stone_brick'].forEach(b => {
  ['_slab','_stairs','_wall'].forEach(suf => {
    const id = b + suf;
    if (!has(BLOCKS, id)) BLOCKS.push({id, cat:'stone', cls:'tile-stone', name:tc(id)});
  });
});
[
  ['magma_block','nether','tile-mc-orange'],['soul_sand','nether','tile-mc-brown'],
  ['soul_soil','nether','tile-mc-brown'],['basalt','nether','tile-mc-gray'],
  ['polished_basalt','nether','tile-mc-gray'],['smooth_basalt','nether','tile-mc-gray'],
  ['glowstone','lighting','tile-mc-yellow'],['shroomlight','lighting','tile-mc-orange'],
].forEach(([id,cat,cls]) => { if (!has(BLOCKS, id)) BLOCKS.push({id,cat,cls,name:tc(id)}); });

// Copper variants
['','exposed_','weathered_','oxidized_','waxed_','waxed_exposed_','waxed_weathered_','waxed_oxidized_'].forEach(prefix => {
  ['copper_block','cut_copper','cut_copper_slab','cut_copper_stairs','chiseled_copper','copper_grate','copper_door','copper_trapdoor','copper_bulb'].forEach(b => {
    const id = prefix + b;
    if (!has(BLOCKS, id)) BLOCKS.push({id, cat:'copper', cls:'tile-mc-orange', name:tc(id)});
  });
});

// Plants & flowers
['dandelion','poppy','blue_orchid','allium','azure_bluet','red_tulip','orange_tulip','white_tulip','pink_tulip','oxeye_daisy','cornflower','lily_of_the_valley','wither_rose','torchflower','pitcher_plant','sunflower','lilac','rose_bush','peony','pink_petals','azalea','flowering_azalea','tall_grass','fern','large_fern','dead_bush','lily_pad','seagrass','tall_seagrass','sea_pickle','vine','cave_vines','glow_lichen','hanging_roots','spore_blossom','big_dripleaf','small_dripleaf','cactus','sugar_cane','twisting_vines','weeping_vines','brown_mushroom','red_mushroom','carrots','potatoes','beetroots','melon','pumpkin','carved_pumpkin','jack_o_lantern','hay_block'].forEach(p => {
  if (!has(BLOCKS, p)) {
    const cls = p.includes('mushroom') ? 'tile-mc-red' : (p.includes('pumpkin') || p === 'jack_o_lantern' || p === 'hay_block' ? 'tile-mc-orange' : 'tile-mc-green');
    BLOCKS.push({id: p, cat:'plants', cls, name:tc(p)});
  }
});

// Redstone components
['redstone_torch','redstone_lamp','lever','stone_button','stone_pressure_plate','heavy_weighted_pressure_plate','light_weighted_pressure_plate','observer','piston','sticky_piston','dispenser','dropper','hopper','repeater','comparator','daylight_detector','target','tripwire_hook','note_block','command_block','chain_command_block','repeating_command_block','structure_block','jigsaw','barrier','light','redstone_block'].forEach(r => {
  if (!has(BLOCKS, r)) BLOCKS.push({id:r, cat:'redstone', cls: r.includes('redstone') ? 'tile-redstone' : 'tile-cobble', name:tc(r)});
});

// Storage / utility
['chest','trapped_chest','ender_chest','barrel','decorated_pot','crafting_table','crafter','furnace','blast_furnace','smoker','enchanting_table','anvil','chipped_anvil','damaged_anvil','grindstone','stonecutter','cartography_table','fletching_table','loom','composter','lectern','smithing_table','brewing_stand','cauldron','beacon','conduit','lodestone','respawn_anchor','bell','lightning_rod','beehive','bee_nest','honey_block','honeycomb_block','sponge','wet_sponge','vault','trial_spawner','spawner','bookshelf','chiseled_bookshelf'].forEach(u => {
  const cat = ['chest','trapped_chest','ender_chest','barrel','decorated_pot'].includes(u) ? 'storage' : 'utility';
  if (!has(BLOCKS, u)) BLOCKS.push({id:u, cat, cls:'tile-wood-oak', name:tc(u)});
});

// Lighting / decoration
['torch','soul_torch','lantern','soul_lantern','candle','sea_lantern','campfire','soul_campfire','end_rod','fire','soul_fire','ochre_froglight','verdant_froglight','pearlescent_froglight','jack_o_lantern'].forEach(l => {
  if (!has(BLOCKS, l)) BLOCKS.push({id:l, cat:'lighting', cls: l.includes('soul') ? 'tile-mc-cyan' : 'tile-mc-yellow', name:tc(l)});
});
['painting','item_frame','glow_item_frame','flower_pot','armor_stand','scaffolding','chain','iron_bars','cobweb','slime_block','dragon_egg','suspicious_sand','suspicious_gravel','frogspawn','mangrove_roots','muddy_mangrove_roots','skeleton_skull','wither_skeleton_skull','zombie_head','creeper_head','dragon_head','piglin_head','player_head'].forEach(d => {
  if (!has(BLOCKS, d)) BLOCKS.push({id:d, cat:'decoration', cls:'tile-mc-light_gray', name:tc(d)});
});

// Transport rails
['rail','powered_rail','detector_rail','activator_rail'].forEach(r => {
  if (!has(BLOCKS, r)) BLOCKS.push({id:r, cat:'transport', cls:'tile-tier-iron', name:tc(r)});
});

// End / nether portal
[
  ['end_portal_frame','end','tile-mc-green'],['end_portal','end','tile-mc-purple'],
  ['end_gateway','end','tile-mc-purple'],['chorus_plant','end','tile-mc-purple'],
  ['chorus_flower','end','tile-mc-purple'],['nether_portal','nether','tile-mc-purple'],
  ['netherrack','nether','tile-netherrack'],
].forEach(([id,cat,cls]) => { if (!has(BLOCKS, id)) BLOCKS.push({id,cat,cls,name:tc(id)}); });

// Mobs — full vanilla 1.20+ entity catalog (added per-category to avoid
// some bundler choking on the larger combined object literal).
function pushMob(list, cat, cls) {
  list.forEach(m => { if (!has(MOBS, m)) MOBS.push({id: m, cat: cat, cls: cls, name: tc(m)}); });
}
pushMob(['zombie_villager','husk','drowned','stray','bogged','wither_skeleton','cave_spider','endermite','silverfish','slime','magma_cube','witch','ghast','phantom','shulker','guardian','elder_guardian','piglin','piglin_brute','hoglin','zoglin','zombified_piglin','vex','vindicator','pillager','evoker','ravager','illusioner','warden','breeze','creaking'], 'hostile', 'tile-mc-red');
pushMob(['mooshroom','horse','donkey','mule','llama','trader_llama','skeleton_horse','zombie_horse','wandering_trader','rabbit','fox','wolf','cat','ocelot','parrot','panda','polar_bear','allay','frog','tadpole','sniffer','camel','armadillo','goat','bee','turtle','strider'], 'passive', 'tile-mc-brown');
pushMob(['cod','salmon','pufferfish','tropical_fish','squid','glow_squid','dolphin'], 'aquatic', 'tile-mc-blue');
pushMob(['bat'], 'flying', 'tile-mc-gray');
pushMob(['iron_golem','snow_golem'], 'utility', 'tile-iron');
pushMob(['ender_dragon','wither'], 'boss', 'tile-mc-black');
pushMob(['arrow','spectral_arrow','snowball','ender_pearl','eye_of_ender','fireball','small_fireball','dragon_fireball','wither_skull','llama_spit','shulker_bullet','wind_charge','breeze_wind_charge','fishing_bobber','experience_orb','experience_bottle','firework_rocket','lightning_bolt','tnt','falling_block','item','leash_knot','painting','area_effect_cloud','marker','interaction','display','text_display','item_display','block_display','evoker_fangs','ominous_item_spawner'], 'projectile', 'tile-mc-yellow');
pushMob(['minecart','chest_minecart','hopper_minecart','furnace_minecart','tnt_minecart','command_block_minecart','boat','chest_boat'], 'vehicle', 'tile-tier-iron');
})();

// ── components ──────────────────────────────────────────────────────

function Tile({ cls, size, style }) {
  const sz = size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : '';
  return <div className={`tile ${cls || ''} ${sz}`} style={style} />;
}

function Toast({ msg, on }) {
  return (
    <div className={`toast ${on ? 'on' : ''}`}>
      <span className="check">✓</span>
      <span>{msg}</span>
    </div>
  );
}

function Picker({ kind, value, onPick, onClose }) {
  const dataset = kind === 'mob' ? MOBS : kind === 'item' ? [...BLOCKS, ...ITEMS] : BLOCKS;
  const cats = useMemo(() => {
    const set = new Set();
    dataset.forEach(d => set.add(d.cat));
    return ['all', ...set];
  }, [dataset]);

  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const filtered = dataset.filter(d => {
    if (cat !== 'all' && d.cat !== cat) return false;
    if (q && !d.name.toLowerCase().includes(q.toLowerCase()) && !d.id.includes(q.toLowerCase())) return false;
    return true;
  });

  const title = kind === 'mob' ? 'Pick an entity' : kind === 'item' ? 'Pick an item' : 'Pick a block';

  return (
    <div className="picker-shroud" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="picker">
        <div className="picker-hd">
          <h2>{title}</h2>
          <span style={{ color: 'var(--ink-3)', fontSize: 12 }}>Click a tile to select</span>
          <span className="esc">Esc</span>
        </div>
        <div className="picker-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/></svg>
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${dataset.length} ${kind === 'mob' ? 'entities' : kind === 'item' ? 'items' : 'blocks'}…`} />
        </div>
        <div className="picker-cats">
          {cats.map(c => (
            <button key={c} className={cat === c ? 'active' : ''} onClick={() => setCat(c)}>
              {c === 'all' ? 'All' : c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
        </div>
        <div className="picker-grid">
          {filtered.map(d => (
            <button key={d.id} className={`picker-tile ${value === d.id ? 'selected' : ''}`} onClick={() => { onPick(d); onClose(); }}>
              <Tile cls={d.cls} />
              <span>{d.name}</span>
            </button>
          ))}
          {filtered.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40, color: 'var(--ink-4)' }}>No matches.</div>
          )}
        </div>
        <div className="picker-fd">
          <span>{filtered.length} of {dataset.length}</span>
          <div className="right">
            <span><span className="kbd">↵</span> select</span>
            <span><span className="kbd">Esc</span> close</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, opt, hint, children }) {
  return (
    <div className="field-row">
      <div className="field-label">
        {label}
        {opt && <span className="opt">{opt}</span>}
      </div>
      <div>
        {children}
        {hint && <div className="hint">{hint}</div>}
      </div>
    </div>
  );
}

function Seg({ value, options, onChange }) {
  return (
    <div className="seg">
      {options.map(o => {
        const v = typeof o === 'string' ? o : o.v;
        const l = typeof o === 'string' ? o : o.l;
        return (
          <button key={v} className={value === v ? 'active' : ''} onClick={() => onChange(v)}>{l}</button>
        );
      })}
    </div>
  );
}

function Stepper({ value, onChange, min = 0, max = 64, step = 1 }) {
  return (
    <div className="stepper">
      <button aria-label="Less" onClick={() => onChange(Math.max(min, value - step))}>−</button>
      <input
        aria-label="Amount"
        value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10);
          if (!isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
          else if (e.target.value === '') onChange(min);
        }}
      />
      <button onClick={() => onChange(Math.min(max, value + step))}>+</button>
    </div>
  );
}

function Coord({ axis, value, onChange }) {
  const mode = value.startsWith('^') ? '^' : value.startsWith('~') ? '~' : '';
  const num = value.replace(/^[~^]/, '');
  const setMode = (m) => onChange(m + num);
  const setNum = (n) => onChange(mode + n);
  return (
    <div className="coord">
      <div className={`coord-axis ${axis.toLowerCase()}`}>{axis}</div>
      <input value={num} placeholder="0" onChange={(e) => setNum(e.target.value.replace(/[^-0-9.]/g, ''))} />
      <div className="coord-mode">
        <button className={mode === '' ? 'active' : ''} onClick={() => setMode('')} title="Absolute">·</button>
        <button className={mode === '~' ? 'active' : ''} onClick={() => setMode('~')} title="Relative">~</button>
        <button className={mode === '^' ? 'active' : ''} onClick={() => setMode('^')} title="Local">^</button>
      </div>
    </div>
  );
}

function CoordPicker({ value, onChange }) {
  const [x, y, z] = value;
  return (
    <div className="coords">
      <Coord axis="X" value={x} onChange={(v) => onChange([v, y, z])} />
      <Coord axis="Y" value={y} onChange={(v) => onChange([x, v, z])} />
      <Coord axis="Z" value={z} onChange={(v) => onChange([x, y, v])} />
    </div>
  );
}

function SelectorBuilder({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [base, setBase] = useState('@p');
  const [predicates, setPredicates] = useState([]);

  const PRED_OPTIONS = [
    { id: 'distance', label: 'distance', placeholder: '..10' },
    { id: 'limit',    label: 'limit',    placeholder: '1' },
    { id: 'gamemode', label: 'gamemode', placeholder: 'survival' },
    { id: 'team',     label: 'team',     placeholder: 'red' },
    { id: 'tag',      label: 'tag',      placeholder: 'admin' },
    { id: 'name',     label: 'name',     placeholder: 'Steve' },
    { id: 'type',     label: 'type',     placeholder: 'player' },
    { id: 'level',    label: 'level',    placeholder: '5..' },
  ];

  useEffect(() => {
    if (predicates.length === 0) onChange(base);
    else onChange(`${base}[${predicates.map(p => `${p.id}=${p.value}`).join(',')}]`);
  }, [base, predicates]);

  const addPredicate = (id) => { setPredicates([...predicates, { id, value: '' }]); setOpen(false); };
  const updatePredicate = (i, v) => { const next = [...predicates]; next[i] = { ...next[i], value: v }; setPredicates(next); };
  const removePredicate = (i) => setPredicates(predicates.filter((_, idx) => idx !== i));

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div className="chips">
        {SELECTORS.map(s => (
          <button key={s.v} className={`chip ${base === s.v ? 'active' : ''}`} onClick={() => setBase(s.v)} title={s.d}>
            {s.v} <span style={{ color: 'var(--ink-4)', fontFamily: 'var(--font-sans)', fontSize: 11 }}>{s.d}</span>
          </button>
        ))}
        <input className="input" style={{ flex: '1 0 160px', padding: '5px 9px', fontSize: 12 }} placeholder="…or @custom or username"
          value={base.startsWith('@') ? '' : base} onChange={(e) => setBase(e.target.value || '@p')} />
      </div>
      {predicates.length > 0 && (
        <div style={{ display: 'grid', gap: 6 }}>
          {predicates.map((p, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '110px 1fr auto', gap: 8, alignItems: 'center' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--ink-2)', padding: '0 8px' }}>{p.id} =</div>
              <input className="input" style={{ padding: '6px 10px', fontSize: 12.5 }}
                placeholder={PRED_OPTIONS.find(o => o.id === p.id)?.placeholder}
                value={p.value} onChange={(e) => updatePredicate(i, e.target.value)} />
              <button className="btn btn-ghost" style={{ padding: '4px 8px' }} onClick={() => removePredicate(i)}>×</button>
            </div>
          ))}
        </div>
      )}
      <div style={{ position: 'relative' }}>
        <button className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => setOpen(!open)}>+ Add predicate</button>
        {open && (
          <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: 4, zIndex: 10, background: 'var(--panel-2)', border: '1px solid var(--line)', borderRadius: 8, padding: 4, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2, minWidth: 220, boxShadow: '0 12px 30px rgba(0,0,0,.4)' }}>
            {PRED_OPTIONS.filter(o => !predicates.some(p => p.id === o.id)).map(o => (
              <button key={o.id} className="btn btn-ghost" style={{ justifyContent: 'flex-start', fontFamily: 'var(--font-mono)', fontSize: 12 }} onClick={() => addPredicate(o.id)}>{o.label}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ItemSlot({ kind, value, onChange, placeholder }) {
  const [open, setOpen] = useState(false);
  let item = null;
  if (value) {
    const ds = kind === 'mob' ? MOBS : kind === 'item' ? [...BLOCKS, ...ITEMS] : BLOCKS;
    item = ds.find(d => d.id === value);
  }
  return (
    <>
      <button className="itemslot" onClick={() => setOpen(true)}>
        <div className="frame">{item && <Tile cls={item.cls} />}</div>
        <div style={{ flex: 1 }}>
          {item ? (
            <div className="name"><span className="ns">minecraft:</span>{item.id}</div>
          ) : (
            <div className="ph">{placeholder || 'Click to pick…'}</div>
          )}
          {item && <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2 }}>{item.name}</div>}
        </div>
        <div className="arrow">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
        </div>
      </button>
      {open && (
        <Picker kind={kind} value={value} onPick={(d) => onChange(d.id)} onClose={() => setOpen(false)} />
      )}
    </>
  );
}


// ── builders + tokenizer ────────────────────────────────────────────

function tokenize(cmd) {
  if (!cmd) return [<span key="ph" className="tk-ph">{`// build a command above`}</span>];
  const out = [];
  let i = 0; let key = 0;
  const consume = (re) => { re.lastIndex = i; const m = re.exec(cmd); if (m && m.index === i) { i += m[0].length; return m[0]; } return null; };

  if (cmd.startsWith('//')) { out.push(<span key={key++} className="tk-slash">//</span>); i = 2; }
  else if (cmd.startsWith('/')) { out.push(<span key={key++} className="tk-slash">/</span>); i = 1; }
  const cmdWord = consume(/[a-zA-Z_][a-zA-Z0-9_]*/g);
  if (cmdWord) out.push(<span key={key++} className="tk-cmd">{cmdWord}</span>);

  while (i < cmd.length) {
    const c = cmd[i];
    if (c === ' ') { out.push(' '); i++; continue; }
    if (c === '@') {
      let j = i + 1;
      while (j < cmd.length && /[a-zA-Z_]/.test(cmd[j])) j++;
      if (cmd[j] === '[') {
        let depth = 1; j++;
        while (j < cmd.length && depth > 0) { if (cmd[j] === '[') depth++; else if (cmd[j] === ']') depth--; j++; }
      }
      out.push(<span key={key++} className="tk-sel">{cmd.slice(i, j)}</span>);
      i = j; continue;
    }
    if (/[a-z_]/.test(c)) {
      let j = i;
      while (j < cmd.length && /[a-z0-9_]/.test(cmd[j])) j++;
      if (cmd[j] === ':') {
        const ns = cmd.slice(i, j);
        out.push(<span key={key++} className="tk-ns">{ns + ':'}</span>);
        i = j + 1;
        let k = i;
        while (k < cmd.length && /[a-z0-9_]/.test(cmd[k])) k++;
        out.push(<span key={key++} className="tk-id">{cmd.slice(i, k)}</span>);
        i = k;
        if (cmd[i] === '[') {
          let depth = 1; let m = i + 1;
          while (m < cmd.length && depth > 0) { if (cmd[m] === '[') depth++; else if (cmd[m] === ']') depth--; m++; }
          out.push(<span key={key++} className="tk-punc">{cmd.slice(i, m)}</span>);
          i = m;
        }
        continue;
      }
      out.push(<span key={key++} className="tk-id">{cmd.slice(i, j)}</span>);
      i = j; continue;
    }
    if (c === '~' || c === '^') {
      let j = i + 1;
      while (j < cmd.length && /[-0-9.]/.test(cmd[j])) j++;
      out.push(<span key={key++} className="tk-coord">{cmd.slice(i, j)}</span>);
      i = j; continue;
    }
    if (/[-0-9]/.test(c)) {
      let j = i; if (c === '-') j++;
      while (j < cmd.length && /[0-9.]/.test(cmd[j])) j++;
      out.push(<span key={key++} className="tk-num">{cmd.slice(i, j)}</span>);
      i = j; continue;
    }
    if (c === '"') {
      let j = i + 1;
      while (j < cmd.length && cmd[j] !== '"') { if (cmd[j] === '\\') j++; j++; }
      j = Math.min(cmd.length, j + 1);
      out.push(<span key={key++} className="tk-str">{cmd.slice(i, j)}</span>);
      i = j; continue;
    }
    if (c === '{') {
      let depth = 1; let j = i + 1;
      while (j < cmd.length && depth > 0) { if (cmd[j] === '{') depth++; else if (cmd[j] === '}') depth--; j++; }
      out.push(<span key={key++} className="tk-nbt">{cmd.slice(i, j)}</span>);
      i = j; continue;
    }
    out.push(<span key={key++} className="tk-punc">{c}</span>);
    i++;
  }
  return out;
}

function GiveBuilder({ state, set }) {
  const item = state.item || 'diamond_sword';
  return (
    <div className="form">
      <Field label="Target" opt="who receives the item">
        <SelectorBuilder value={state.selector} onChange={(v) => set({ selector: v })} />
      </Field>
      <Field label="Item" opt="block or item to give">
        <ItemSlot kind="item" value={item} onChange={(v) => set({ item: v })} placeholder="Pick a block or item…" />
      </Field>
      <Field label="Count" opt="1 – 64 (stack)">
        <Stepper value={state.count} onChange={(v) => set({ count: v })} min={1} max={64} />
      </Field>
      <Field label="Components" opt="Optional · enchantments, name, lore…">
        <textarea className="textarea"
          placeholder={`enchantments={sharpness:5},custom_name={text:"Excalibur",color:"gold"}`}
          value={state.nbt || ''} onChange={(e) => set({ nbt: e.target.value })} />
      </Field>
    </div>
  );
}
GiveBuilder.defaults = { selector: '@p', item: 'diamond_sword', count: 1, nbt: '' };
GiveBuilder.build = (s) => {
  const item = s.item || 'diamond_sword';
  // An item's data goes straight after its name: [components], or {NBT} before 1.20.5.
  let data = (s.nbt || '').trim();
  if (data && !/^[[{]/.test(data)) data = `[${data}]`;
  return `/give ${s.selector || '@p'} minecraft:${item}${data} ${s.count || 1}`;
};

function SummonBuilder({ state, set }) {
  return (
    <div className="form">
      <Field label="Entity" opt="mob to summon">
        <ItemSlot kind="mob" value={state.mob} onChange={(v) => set({ mob: v })} placeholder="Pick a mob…" />
      </Field>
      <Field label="Position" opt="~ relative · ^ local · plain absolute">
        <CoordPicker value={state.pos} onChange={(v) => set({ pos: v })} />
      </Field>
      <Field label="NBT" opt="Optional">
        <textarea className="textarea" placeholder={`{CustomName:{text:"Boss",color:"red"},IsBaby:1b}`}
          value={state.nbt || ''} onChange={(e) => set({ nbt: e.target.value })} />
      </Field>
    </div>
  );
}
SummonBuilder.defaults = { mob: 'zombie', pos: ['~', '~', '~'], nbt: '' };
SummonBuilder.build = (s) => {
  const mob = s.mob || 'zombie';
  let cmd = `/summon minecraft:${mob} ${s.pos.join(' ')}`;
  if (s.nbt && s.nbt.trim()) cmd += ` ${s.nbt.trim()}`;
  return cmd;
};

function TpBuilder({ state, set }) {
  return (
    <div className="form">
      <Field label="Target" opt="entity(s) to teleport">
        <SelectorBuilder value={state.target} onChange={(v) => set({ target: v })} />
      </Field>
      <Field label="Mode">
        <Seg value={state.mode} options={[{ v: 'coords', l: 'To coordinates' }, { v: 'entity', l: 'To entity' }]} onChange={(v) => set({ mode: v })} />
      </Field>
      {state.mode === 'coords' ? (
        <Field label="Destination" opt="where to teleport">
          <CoordPicker value={state.pos} onChange={(v) => set({ pos: v })} />
        </Field>
      ) : (
        <Field label="Destination" opt="entity to teleport to">
          <input className="input" placeholder="@p / @r / username" value={state.dest} onChange={(e) => set({ dest: e.target.value })} />
        </Field>
      )}
    </div>
  );
}
TpBuilder.defaults = { target: '@p', mode: 'coords', pos: ['~', '~', '~'], dest: '@s' };
TpBuilder.build = (s) => {
  if (s.mode === 'coords') return `/tp ${s.target || '@p'} ${s.pos.join(' ')}`;
  return `/tp ${s.target || '@p'} ${s.dest || '@s'}`;
};

function EffectBuilder({ state, set }) {
  const [search, setSearch] = useState('');
  const filtered = EFFECTS.filter(e => e.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="form">
      <Field label="Action">
        <Seg value={state.action} options={[{ v: 'give', l: 'Give' }, { v: 'clear', l: 'Clear' }]} onChange={(v) => set({ action: v })} />
      </Field>
      <Field label="Target">
        <SelectorBuilder value={state.target} onChange={(v) => set({ target: v })} />
      </Field>
      <Field label="Effect">
        <input className="input" placeholder="Filter effects…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ marginBottom: 10 }} />
        <div className="effect-grid">
          {filtered.map(e => (
            <button type="button" key={e.id} aria-pressed={state.effect === e.id} className={`effect-item ${state.effect === e.id ? 'active' : ''}`} onClick={() => set({ effect: e.id })}>
              <span className="swatch" style={{ '--c': e.c }}></span>{e.name}
            </button>
          ))}
        </div>
      </Field>
      {state.action === 'give' && (
        <>
          <Field label="Duration" opt="seconds (max 1,000,000)">
            <Stepper value={state.duration} onChange={(v) => set({ duration: v })} min={1} max={1000000} step={30} />
          </Field>
          <Field label="Amplifier" opt="0 = level I · 4 = level V">
            <Stepper value={state.amp} onChange={(v) => set({ amp: v })} min={0} max={255} />
          </Field>
          <Field label="Hide particles" opt="Optional">
            <Seg value={state.hide ? 'true' : 'false'} options={[{ v: 'false', l: 'Show' }, { v: 'true', l: 'Hide' }]} onChange={(v) => set({ hide: v === 'true' })} />
          </Field>
        </>
      )}
    </div>
  );
}
EffectBuilder.defaults = { action: 'give', target: '@p', effect: 'speed', duration: 30, amp: 0, hide: false };
EffectBuilder.build = (s) => {
  if (s.action === 'clear') return `/effect clear ${s.target || '@p'} minecraft:${s.effect}`;
  let cmd = `/effect give ${s.target || '@p'} minecraft:${s.effect} ${s.duration || 30} ${s.amp || 0}`;
  if (s.hide) cmd += ' true';
  return cmd;
};

function WeatherBuilder({ state, set }) {
  return (
    <div className="form">
      <Field label="Weather">
        <Seg value={state.kind} options={[{ v: 'clear', l: '☀ Clear' }, { v: 'rain', l: '☂ Rain' }, { v: 'thunder', l: '⚡ Thunder' }]} onChange={(v) => set({ kind: v })} />
      </Field>
      <Field label="Duration" opt="Optional · seconds">
        <input className="input" type="number" placeholder="leave empty for default" value={state.duration} onChange={(e) => set({ duration: e.target.value })} />
      </Field>
    </div>
  );
}
WeatherBuilder.defaults = { kind: 'clear', duration: '' };
WeatherBuilder.build = (s) => `/weather ${s.kind || 'clear'}${s.duration ? ' ' + s.duration : ''}`;

function TimeBuilder({ state, set }) {
  const presets = [
    { v: 'day', l: '🌅 Day', ticks: 1000 },
    { v: 'noon', l: '☀ Noon', ticks: 6000 },
    { v: 'night', l: '🌙 Night', ticks: 13000 },
    { v: 'midnight', l: '✦ Midnight', ticks: 18000 },
  ];
  return (
    <div className="form">
      <Field label="Action">
        <Seg value={state.action} options={[{ v: 'set', l: 'Set' }, { v: 'add', l: 'Add' }, { v: 'query', l: 'Query' }]} onChange={(v) => set({ action: v })} />
      </Field>
      {state.action !== 'query' && (
        <>
          <Field label="Preset" opt="quick values">
            <div className="chips">
              {presets.map(p => (
                <button key={p.v} className={`chip ${state.preset === p.v ? 'active' : ''}`} onClick={() => set({ preset: p.v, ticks: p.ticks })}>{p.l}</button>
              ))}
              <button className={`chip ${state.preset === 'custom' ? 'active' : ''}`} onClick={() => set({ preset: 'custom' })}>Custom</button>
            </div>
          </Field>
          <Field label="Ticks" opt="20 ticks per second · 24,000 = full day">
            <Stepper value={state.ticks} onChange={(v) => set({ ticks: v, preset: 'custom' })} min={0} max={24000} step={500} />
          </Field>
        </>
      )}
      {state.action === 'query' && (
        <Field label="Query type">
          <Seg value={state.query} options={['daytime', 'gametime', 'day']} onChange={(v) => set({ query: v })} />
        </Field>
      )}
    </div>
  );
}
TimeBuilder.defaults = { action: 'set', preset: 'day', ticks: 1000, query: 'daytime' };
TimeBuilder.build = (s) => {
  if (s.action === 'query') return `/time query ${s.query || 'daytime'}`;
  if (s.preset && s.preset !== 'custom') return `/time ${s.action} ${s.preset}`;
  return `/time ${s.action} ${s.ticks || 0}`;
};

function TellrawSegment({ seg, onChange, onRemove }) {
  const [palOpen, setPalOpen] = useState(false);
  const cur = MC_COLORS.find(c => c.id === seg.color) || MC_COLORS[15];
  return (
    <div className="tr-segment">
      <div style={{ position: 'relative' }}>
        <button type="button" className="tr-color-swatch" aria-label="Text color" aria-expanded={palOpen} style={{ background: cur.hex }} onClick={() => setPalOpen(!palOpen)} />
        {palOpen && (
          <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: 4, zIndex: 10, background: 'var(--panel-3)', border: '1px solid var(--line)', borderRadius: 8, padding: 4, width: 200, boxShadow: '0 12px 30px rgba(0,0,0,.5)' }}>
            <div className="tr-color-grid">
              {MC_COLORS.map(c => (
                <button key={c.id} className={cur.id === c.id ? 'on' : ''} style={{ background: c.hex }} title={c.id} onClick={() => { onChange({ color: c.id }); setPalOpen(false); }} />
              ))}
            </div>
            <div style={{ padding: '4px 6px', fontSize: 11, color: 'var(--ink-3)', fontFamily: 'var(--font-mono)' }}>{cur.id}</div>
          </div>
        )}
      </div>
      <input placeholder="Type text…" value={seg.text} onChange={(e) => onChange({ text: e.target.value })} />
      <div className="tr-format">
        <button className={seg.bold ? 'on' : ''} onClick={() => onChange({ bold: !seg.bold })} title="Bold"><b>B</b></button>
        <button className={seg.italic ? 'on' : ''} onClick={() => onChange({ italic: !seg.italic })} title="Italic"><i>I</i></button>
        <button className={seg.underlined ? 'on' : ''} onClick={() => onChange({ underlined: !seg.underlined })} title="Underline" style={{ textDecoration: 'underline' }}>U</button>
        <button onClick={onRemove} title="Remove" style={{ color: 'var(--redstone)' }}>×</button>
      </div>
    </div>
  );
}

function TellrawBuilder({ state, set }) {
  const segments = state.segments || [];
  const updateSeg = (i, patch) => set({ segments: segments.map((s, idx) => idx === i ? { ...s, ...patch } : s) });
  const removeSeg = (i) => set({ segments: segments.filter((_, idx) => idx !== i) });
  const addSeg = () => set({ segments: [...segments, { text: '', color: 'white', bold: false, italic: false, underlined: false }] });
  return (
    <div className="form">
      <Field label="Target">
        <SelectorBuilder value={state.target} onChange={(v) => set({ target: v })} />
      </Field>
      <Field label="Message" opt="add segments to compose colored, formatted text">
        <div className="tr-builder">
          {segments.map((seg, i) => (
            <TellrawSegment key={i} seg={seg} onChange={(p) => updateSeg(i, p)} onRemove={() => removeSeg(i)} />
          ))}
          <button className="btn btn-ghost" onClick={addSeg} style={{ alignSelf: 'start' }}>+ Add segment</button>
          <div style={{ marginTop: 4 }}>
            <div style={{ fontSize: 11, color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '.14em', fontWeight: 600, marginBottom: 8 }}>In-game preview</div>
            <div className="tr-preview">
              {segments.length === 0 ? <span style={{ color: '#888' }}>nothing yet</span> :
                segments.map((s, i) => {
                  const c = MC_COLORS.find(c => c.id === s.color)?.hex || '#fff';
                  return (
                    <span key={i} style={{ color: c, fontWeight: s.bold ? 700 : 400, fontStyle: s.italic ? 'italic' : 'normal', textDecoration: s.underlined ? 'underline' : 'none' }}>{s.text || ' '}</span>
                  );
                })
              }
            </div>
          </div>
        </div>
      </Field>
    </div>
  );
}
TellrawBuilder.defaults = {
  target: '@a',
  segments: [
    { text: 'Welcome ', color: 'gold', bold: true, italic: false, underlined: false },
    { text: 'to the server!', color: 'green', bold: false, italic: false, underlined: false },
  ],
};
TellrawBuilder.build = (s) => {
  const segs = (s.segments || []).map(seg => {
    const obj = { text: seg.text, color: seg.color };
    if (seg.bold) obj.bold = true;
    if (seg.italic) obj.italic = true;
    if (seg.underlined) obj.underlined = true;
    return obj;
  });
  const json = JSON.stringify(segs.length === 1 ? segs[0] : segs);
  return `/tellraw ${s.target || '@a'} ${json}`;
};

function WeSetBuilder({ state, set }) {
  const updateRow = (i, patch) => set({ pattern: state.pattern.map((r, idx) => idx === i ? { ...r, ...patch } : r) });
  const removeRow = (i) => set({ pattern: state.pattern.filter((_, idx) => idx !== i) });
  const addRow = () => set({ pattern: [...state.pattern, { block: 'stone', weight: 25 }] });
  const totalWeight = state.pattern.reduce((s, r) => s + (r.weight || 0), 0) || 1;
  return (
    <div className="form">
      <Field label="Pattern" opt="single block, or multi-block weighted pattern">
        <div className="pattern-rows">
          {state.pattern.map((r, i) => {
            const blk = BLOCKS.find(b => b.id === r.block);
            const pct = ((r.weight / totalWeight) * 100).toFixed(0);
            return (
              <div key={i} className="pattern-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Tile cls={blk?.cls || 'tile-stone'} size="sm" />
                  <span className="pct">{pct}%</span>
                </div>
                <input className="input" value={r.block} onChange={(e) => updateRow(i, { block: e.target.value.replace(/^minecraft:/, '') })} list="block-list" />
                <input className="pct-input" type="number" value={r.weight} onChange={(e) => updateRow(i, { weight: parseInt(e.target.value, 10) || 0 })} min={1} />
                <button className="btn btn-ghost" style={{ padding: '4px 8px' }} onClick={() => removeRow(i)} disabled={state.pattern.length === 1}>×</button>
              </div>
            );
          })}
          <button className="btn btn-ghost" onClick={addRow} style={{ alignSelf: 'start', marginTop: 4 }}>+ Add block to pattern</button>
        </div>
        <datalist id="block-list">{BLOCKS.map(b => <option key={b.id} value={b.id} />)}</datalist>
      </Field>
      <div style={{ background: 'var(--panel)', border: '1px solid var(--line-soft)', borderRadius: 10, padding: 14, fontSize: 12.5, color: 'var(--ink-3)', lineHeight: 1.5 }}>
        Run <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-ink)' }}>//pos1</code> and <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-ink)' }}>//pos2</code> in-game to mark your selection cuboid before running this command.
      </div>
    </div>
  );
}
WeSetBuilder.defaults = { pattern: [{ block: 'stone', weight: 100 }] };
WeSetBuilder.build = (s) => {
  const pat = s.pattern.length === 1 ? s.pattern[0].block : s.pattern.map(p => `${p.weight}%${p.block}`).join(',');
  return `//set ${pat}`;
};

function WeReplaceBuilder({ state, set }) {
  return (
    <div className="form">
      <Field label="From" opt="blocks to replace">
        <input className="input" value={state.from} onChange={(e) => set({ from: e.target.value })} placeholder="stone,cobblestone" list="block-list-r" />
      </Field>
      <Field label="To" opt="replacement pattern">
        <input className="input" value={state.to} onChange={(e) => set({ to: e.target.value })} placeholder="50%diamond_ore,50%emerald_ore" />
      </Field>
      <datalist id="block-list-r">{BLOCKS.map(b => <option key={b.id} value={b.id} />)}</datalist>
    </div>
  );
}
WeReplaceBuilder.defaults = { from: 'stone', to: 'diamond_ore' };
WeReplaceBuilder.build = (s) => `//replace ${s.from || 'stone'} ${s.to || 'air'}`;

function GamemodeBuilder({ state, set }) {
  return (
    <div className="form">
      <Field label="Mode">
        <Seg value={state.mode} options={[{ v: 'survival', l: 'Survival' }, { v: 'creative', l: 'Creative' }, { v: 'adventure', l: 'Adventure' }, { v: 'spectator', l: 'Spectator' }]} onChange={(v) => set({ mode: v })} />
      </Field>
      <Field label="Target">
        <SelectorBuilder value={state.target} onChange={(v) => set({ target: v })} />
      </Field>
    </div>
  );
}
GamemodeBuilder.defaults = { mode: 'creative', target: '@p' };
GamemodeBuilder.build = (s) => `/gamemode ${s.mode || 'creative'} ${s.target || '@p'}`;

function KillBuilder({ state, set }) {
  return (
    <div className="form">
      <Field label="Target">
        <SelectorBuilder value={state.target} onChange={(v) => set({ target: v })} />
      </Field>
    </div>
  );
}
KillBuilder.defaults = { target: '@e[type=zombie,distance=..30]' };
KillBuilder.build = (s) => `/kill ${s.target || '@e'}`;

function FillBuilder({ state, set }) {
  return (
    <div className="form">
      <Field label="From"><CoordPicker value={state.from} onChange={(v) => set({ from: v })} /></Field>
      <Field label="To"><CoordPicker value={state.to} onChange={(v) => set({ to: v })} /></Field>
      <Field label="Block"><ItemSlot kind="block" value={state.block} onChange={(v) => set({ block: v })} /></Field>
      <Field label="Mode" opt="how to apply the fill">
        <Seg value={state.mode} options={['replace', 'destroy', 'hollow', 'keep', 'outline']} onChange={(v) => set({ mode: v })} />
      </Field>
    </div>
  );
}
FillBuilder.defaults = { from: ['~', '~', '~'], to: ['~10', '~5', '~10'], block: 'stone', mode: 'replace' };
FillBuilder.build = (s) =>
  `/fill ${s.from.join(' ')} ${s.to.join(' ')} minecraft:${s.block || 'stone'}${s.mode && s.mode !== 'replace' ? ' ' + s.mode : ''}`;

function SimpleBuilder({ state, set, def }) {
  const params = def.params || [];
  return (
    <div className="form">
      {params.includes('target') && (
        <Field label="Target"><SelectorBuilder value={state.target} onChange={(v) => set({ target: v })} /></Field>
      )}
      {params.includes('permission') && (
        <Field label="Permission node">
          <input className="input" placeholder="essentials.fly" value={state.permission} onChange={(e) => set({ permission: e.target.value })} />
        </Field>
      )}
      {params.length === 0 && (
        <div style={{ color: 'var(--ink-3)', fontSize: 13, padding: 12, background: 'var(--panel)', borderRadius: 8 }}>This command takes no parameters.</div>
      )}
    </div>
  );
}
SimpleBuilder.defaultsFor = (def) => {
  const d = {};
  (def.params || []).forEach(p => {
    if (p === 'target') d.target = '@p';
    if (p === 'permission') d.permission = 'essentials.fly';
  });
  return d;
};
SimpleBuilder.buildFor = (s, def) => {
  let cmd = def.tmpl;
  Object.keys(s).forEach(k => { cmd = cmd.replace(`{${k}}`, s[k] || ''); });
  return cmd.replace(/\{[^}]+\}/g, '').trim();
};

const BUILDERS = {
  give: GiveBuilder, summon: SummonBuilder, tp: TpBuilder, effect: EffectBuilder,
  weather: WeatherBuilder, time: TimeBuilder, tellraw: TellrawBuilder,
  we_set: WeSetBuilder, we_replace: WeReplaceBuilder,
  gamemode: GamemodeBuilder, kill: KillBuilder, fill: FillBuilder,
};

function getBuilder(cmd) { return BUILDERS[cmd.kind] || null; }
function getDefaults(cmd) {
  const B = getBuilder(cmd);
  if (B) return { ...B.defaults };
  if (cmd.kind === 'simple') return SimpleBuilder.defaultsFor(cmd);
  if (cmd.kind === 'schema') return SchemaBuilder.defaultsFor(cmd);
  if (cmd.kind === 'unlock') return { ...UnlockBuilder.defaults };
  return {};
}
function buildCommand(cmd, state) {
  const B = getBuilder(cmd);
  if (B) return B.build(state);
  if (cmd.kind === 'simple') return SimpleBuilder.buildFor(state, cmd);
  if (cmd.kind === 'schema') return SchemaBuilder.buildFor(state, cmd);
  if (cmd.kind === 'unlock') return UnlockBuilder.build(state);
  return cmd.name;
}

// ── commands-extra: SchemaBuilder + UnlockBuilder + extra catalog ───

function SchemaField({ p, value, onChange }) {
  switch (p.type) {
    case 'target': return <SelectorBuilder value={value} onChange={onChange} />;
    case 'coords': return <CoordPicker value={value || ['~','~','~']} onChange={onChange} />;
    case 'block':  return <ItemSlot kind="block" value={value} onChange={onChange} placeholder="Pick a block…" />;
    case 'item':   return <ItemSlot kind="item" value={value} onChange={onChange} placeholder="Pick an item…" />;
    case 'mob':    return <ItemSlot kind="mob" value={value} onChange={onChange} placeholder="Pick a mob…" />;
    case 'seg':    return <Seg value={value} options={p.options} onChange={onChange} />;
    case 'number': return <Stepper value={value ?? p.default ?? 0} onChange={onChange} min={p.min ?? 0} max={p.max ?? 9999} step={p.step ?? 1} />;
    case 'multiline': return <textarea className="textarea" placeholder={p.placeholder} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
    case 'effect': {
      const [q, setQ] = useState('');
      const filtered = EFFECTS.filter(e => e.name.toLowerCase().includes(q.toLowerCase()));
      return (
        <>
          <input className="input" placeholder="Filter effects…" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: 10 }} />
          <div className="effect-grid">
            {filtered.map(e => (
              <button type="button" key={e.id} aria-pressed={value === e.id} className={`effect-item ${value === e.id ? 'active' : ''}`} onClick={() => onChange(e.id)}>
                <span className="swatch" style={{ '--c': e.c }} /> {e.name}
              </button>
            ))}
          </div>
        </>
      );
    }
    default:
      return <input className="input" placeholder={p.placeholder || ''} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
  }
}

function SchemaBuilder({ state, set, def }) {
  return (
    <div className="form">
      {def.params.map(p => (
        <Field key={p.id} label={p.label} opt={p.opt} hint={p.hint}>
          <SchemaField p={p} value={state[p.id]} onChange={(v) => set({ [p.id]: v })} />
        </Field>
      ))}
      {def.params.length === 0 && (
        <div style={{ color: 'var(--ink-3)', fontSize: 13, padding: 12, background: 'var(--panel)', borderRadius: 8 }}>This command takes no parameters.</div>
      )}
    </div>
  );
}
SchemaBuilder.defaultsFor = (def) => {
  const d = {};
  def.params.forEach(p => {
    if (p.default !== undefined) d[p.id] = p.default;
    else if (p.type === 'target') d[p.id] = '@p';
    else if (p.type === 'coords') d[p.id] = ['~','~','~'];
    else if (p.type === 'number') d[p.id] = p.min ?? 0;
    else if (p.type === 'seg') d[p.id] = p.options[0]?.v ?? p.options[0];
    else d[p.id] = '';
  });
  return d;
};
SchemaBuilder.buildFor = (s, def) => {
  let parts = [def.name];
  for (const p of def.params) {
    let v = s[p.id];
    if (v === undefined || v === null || v === '') {
      if (p.optional) continue;
      v = p.placeholder || '';
    }
    if (p.type === 'coords') v = v.join(' ');
    if (p.prefix && v) v = p.prefix + v;
    if (p.type === 'item' || p.type === 'block' || p.type === 'mob') v = `minecraft:${v}`;
    if (p.type === 'effect') v = `minecraft:${v}`;
    if (v !== '') parts.push(v);
  }
  return parts.join(' ');
};

const EXTRA_COMMANDS = [
  { id:'clone', plugin:'vanilla', name:'/clone', tag:'OP', desc:'Copy a region of blocks', kind:'schema', params:[
    { id:'from', type:'coords', label:'From' }, { id:'to', type:'coords', label:'To (corner 2)' }, { id:'dest', type:'coords', label:'Destination' },
    { id:'mode', type:'seg', label:'Mode', options:['replace','masked','filtered'], default:'replace', optional:true },
  ]},
  { id:'setblock', plugin:'vanilla', name:'/setblock', tag:'OP', desc:'Place a single block', kind:'schema', params:[
    { id:'pos', type:'coords', label:'Position' }, { id:'block', type:'block', label:'Block', default:'stone' },
    { id:'mode', type:'seg', label:'Mode', options:['replace','destroy','keep'], default:'replace', optional:true },
  ]},
  { id:'execute', plugin:'vanilla', name:'/execute', tag:'OP', desc:'Run a command in another context', kind:'schema', params:[
    { id:'as', type:'target', label:'As' }, { id:'at', type:'target', label:'At' },
    { id:'cmd', type:'multiline', label:'Run', placeholder:'say hi', prefix:'run ' },
  ]},
  { id:'gamerule', plugin:'vanilla', name:'/gamerule', tag:'OP', desc:'Toggle a gamerule', kind:'schema', params:[
    { id:'rule', type:'seg', label:'Rule', options:['keepInventory','doDaylightCycle','doMobSpawning','doFireTick','mobGriefing','doWeatherCycle','showDeathMessages','naturalRegeneration'], default:'keepInventory' },
    { id:'value', type:'seg', label:'Value', options:['true','false'], default:'true' },
  ]},
  { id:'difficulty', plugin:'vanilla', name:'/difficulty', tag:'OP', desc:'Change world difficulty', kind:'schema', params:[
    { id:'level', type:'seg', label:'Level', options:['peaceful','easy','normal','hard'], default:'normal' },
  ]},
  { id:'op_cmd', plugin:'vanilla', name:'/op', tag:'OP', desc:'Grant operator status (server-only)', kind:'schema', params:[ { id:'player', type:'text', label:'Player' } ]},
  { id:'deop', plugin:'vanilla', name:'/deop', tag:'OP', desc:'Revoke operator status', kind:'schema', params:[ { id:'player', type:'text', label:'Player' } ]},
  { id:'whitelist', plugin:'vanilla', name:'/whitelist', tag:'OP', desc:'Manage whitelist', kind:'schema', params:[
    { id:'action', type:'seg', label:'Action', options:['add','remove','on','off','list','reload'], default:'add' },
    { id:'player', type:'text', label:'Player', optional:true },
  ]},
  { id:'ban_cmd', plugin:'vanilla', name:'/ban', tag:'OP', desc:'Ban a player', kind:'schema', params:[
    { id:'player', type:'text', label:'Player' }, { id:'reason', type:'multiline', label:'Reason', optional:true, placeholder:'griefing' },
  ]},
  { id:'pardon', plugin:'vanilla', name:'/pardon', tag:'OP', desc:'Unban a player', kind:'schema', params:[ { id:'player', type:'text', label:'Player' } ]},
  { id:'kick_v', plugin:'vanilla', name:'/kick', tag:'OP', desc:'Kick a player', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' }, { id:'reason', type:'multiline', label:'Reason', optional:true },
  ]},
  { id:'particle', plugin:'vanilla', name:'/particle', tag:'OP', desc:'Spawn particles', kind:'schema', params:[
    { id:'name', type:'seg', label:'Particle', options:['flame','heart','explosion','dragon_breath','end_rod','soul','snowflake','splash'], default:'flame' },
    { id:'pos', type:'coords', label:'Position' }, { id:'count', type:'number', label:'Count', default:10, min:1, max:1000 },
  ]},
  { id:'playsound', plugin:'vanilla', name:'/playsound', tag:'OP', desc:'Play a sound to players', kind:'schema', params:[
    { id:'sound', type:'text', label:'Sound', placeholder:'entity.lightning_bolt.thunder', default:'entity.experience_orb.pickup' },
    { id:'source', type:'seg', label:'Source', options:['master','music','record','weather','block','hostile','neutral','player','ambient','voice'], default:'master' },
    { id:'target', type:'target', label:'Target' }, { id:'pos', type:'coords', label:'Position', optional:true },
  ]},
  { id:'spawnpoint', plugin:'vanilla', name:'/spawnpoint', tag:'OP', desc:'Set a player spawn point', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' }, { id:'pos', type:'coords', label:'Position', optional:true },
  ]},
  { id:'setworldspawn', plugin:'vanilla', name:'/setworldspawn', tag:'OP', desc:'Set the world spawn', kind:'schema', params:[ { id:'pos', type:'coords', label:'Position', optional:true } ]},
  { id:'spreadplayers', plugin:'vanilla', name:'/spreadplayers', tag:'OP', desc:'Scatter players randomly', kind:'schema', params:[
    { id:'center', type:'coords', label:'Center' }, { id:'spread', type:'number', label:'Spread distance', default:5, min:0 },
    { id:'max', type:'number', label:'Max range', default:50, min:1 },
    { id:'respect', type:'seg', label:'Respect teams', options:['true','false'], default:'false' },
    { id:'target', type:'target', label:'Targets' },
  ]},
  { id:'title', plugin:'vanilla', name:'/title', tag:'OP', desc:'Show a title to players', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'mode', type:'seg', label:'Mode', options:['title','subtitle','actionbar','clear','reset'], default:'title' },
    { id:'text', type:'text', label:'Text (JSON)', optional:true, placeholder:'{"text":"Hello","color":"gold"}' },
  ]},
  { id:'xp', plugin:'vanilla', name:'/xp', tag:'OP', desc:'Add experience', kind:'schema', params:[
    { id:'action', type:'seg', label:'Action', options:['add','set','query'], default:'add' },
    { id:'target', type:'target', label:'Target' },
    { id:'amount', type:'number', label:'Amount', default:100, min:0, max:1000000 },
    { id:'unit', type:'seg', label:'Unit', options:['levels','points'], default:'levels' },
  ]},
  { id:'msg', plugin:'vanilla', name:'/msg', tag:'PLAYER', desc:'Private message a player', kind:'schema', params:[
    { id:'target', type:'text', label:'To' }, { id:'message', type:'multiline', label:'Message' },
  ]},
  { id:'list_v', plugin:'vanilla', name:'/list', tag:'PLAYER', desc:'List online players', kind:'schema', params:[] },
  { id:'seed', plugin:'vanilla', name:'/seed', tag:'OP', desc:'Show the world seed', kind:'schema', params:[] },
  { id:'save_all', plugin:'vanilla', name:'/save-all', tag:'OP', desc:'Save the world', kind:'schema', params:[ { id:'flush', type:'seg', label:'Flush', options:['','flush'], default:'', optional:true } ]},
  { id:'stop', plugin:'vanilla', name:'/stop', tag:'OP', desc:'Shut down the server', kind:'schema', params:[] },
  { id:'attribute', plugin:'vanilla', name:'/attribute', tag:'OP', desc:'Modify an entity attribute', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'attr', type:'seg', label:'Attribute', options:['generic.max_health','generic.movement_speed','generic.attack_damage','generic.armor','generic.knockback_resistance'], default:'generic.max_health' },
    { id:'op', type:'seg', label:'Operation', options:['base set','base get','modifier add','modifier remove'], default:'base set' },
    { id:'value', type:'number', label:'Value', default:20, min:0, max:1024 },
  ]},
  { id:'locate', plugin:'vanilla', name:'/locate', tag:'OP', desc:'Find a structure/biome', kind:'schema', params:[
    { id:'kind', type:'seg', label:'Type', options:['structure','biome','poi'], default:'structure' },
    { id:'name', type:'text', label:'Name', placeholder:'village', default:'village' },
  ]},
  { id:'advancement', plugin:'vanilla', name:'/advancement', tag:'OP', desc:'Grant or revoke advancements', kind:'schema', params:[
    { id:'action', type:'seg', label:'Action', options:['grant','revoke'], default:'grant' },
    { id:'target', type:'target', label:'Target' },
    { id:'scope', type:'seg', label:'Scope', options:['everything','only','from','through','until'], default:'everything' },
  ]},

  { id:'ess_home', plugin:'essentials', name:'/home', tag:'ESS', desc:'Teleport to a home', kind:'schema', params:[ { id:'name', type:'text', label:'Home name', placeholder:'home', optional:true } ]},
  { id:'ess_sethome', plugin:'essentials', name:'/sethome', tag:'ESS', desc:'Set a home at your location', kind:'schema', params:[ { id:'name', type:'text', label:'Home name', default:'home' } ]},
  { id:'ess_delhome', plugin:'essentials', name:'/delhome', tag:'ESS', desc:'Delete a home', kind:'schema', params:[ { id:'name', type:'text', label:'Home name', default:'home' } ]},
  { id:'ess_warp', plugin:'essentials', name:'/warp', tag:'ESS', desc:'Teleport to a warp', kind:'schema', params:[
    { id:'name', type:'text', label:'Warp', default:'spawn' }, { id:'player', type:'text', label:'Player', optional:true },
  ]},
  { id:'ess_setwarp', plugin:'essentials', name:'/setwarp', tag:'ESS', desc:'Create a warp', kind:'schema', params:[ { id:'name', type:'text', label:'Warp name', default:'shop' } ]},
  { id:'ess_tpa', plugin:'essentials', name:'/tpa', tag:'ESS', desc:'Request to teleport to a player', kind:'schema', params:[ { id:'player', type:'text', label:'Player' } ]},
  { id:'ess_tpaccept', plugin:'essentials', name:'/tpaccept', tag:'ESS', desc:'Accept teleport request', kind:'schema', params:[] },
  { id:'ess_tpdeny', plugin:'essentials', name:'/tpdeny', tag:'ESS', desc:'Deny teleport request', kind:'schema', params:[] },
  { id:'ess_tphere', plugin:'essentials', name:'/tphere', tag:'ESS', desc:'Teleport a player to you', kind:'schema', params:[ { id:'player', type:'text', label:'Player' } ]},
  { id:'ess_back', plugin:'essentials', name:'/back', tag:'ESS', desc:'Return to your previous location', kind:'schema', params:[] },
  { id:'ess_kit', plugin:'essentials', name:'/kit', tag:'ESS', desc:'Receive a kit', kind:'schema', params:[
    { id:'name', type:'text', label:'Kit name', default:'starter' }, { id:'player', type:'text', label:'Recipient', optional:true },
  ]},
  { id:'ess_repair', plugin:'essentials', name:'/repair', tag:'ESS', desc:'Repair held item', kind:'schema', params:[ { id:'mode', type:'seg', label:'Mode', options:['hand','all'], default:'hand' } ]},
  { id:'ess_more', plugin:'essentials', name:'/more', tag:'ESS', desc:'Stack held item to max', kind:'schema', params:[] },
  { id:'ess_hat', plugin:'essentials', name:'/hat', tag:'ESS', desc:'Wear held item as a hat', kind:'schema', params:[] },
  { id:'ess_vanish', plugin:'essentials', name:'/vanish', tag:'ESS', desc:'Toggle invisibility from other players', kind:'schema', params:[ { id:'target', type:'target', label:'Target' } ]},
  { id:'ess_afk', plugin:'essentials', name:'/afk', tag:'ESS', desc:'Toggle AFK status', kind:'schema', params:[ { id:'message', type:'text', label:'Message', optional:true, placeholder:'be back soon' } ]},
  { id:'ess_nick', plugin:'essentials', name:'/nick', tag:'ESS', desc:'Set a display nickname', kind:'schema', params:[
    { id:'target', type:'text', label:'Player' }, { id:'nick', type:'text', label:'Nickname', placeholder:'CoolGuy or off' },
  ]},
  { id:'ess_ec', plugin:'essentials', name:'/ec', tag:'ESS', desc:'Open ender chest', kind:'schema', params:[ { id:'target', type:'text', label:'Player', optional:true } ]},
  { id:'ess_workbench', plugin:'essentials', name:'/workbench', tag:'ESS', desc:'Open a virtual crafting table', kind:'schema', params:[] },
  { id:'ess_anvil', plugin:'essentials', name:'/anvil', tag:'ESS', desc:'Open a virtual anvil', kind:'schema', params:[] },
  { id:'ess_ptime', plugin:'essentials', name:'/ptime', tag:'ESS', desc:'Player-only time override', kind:'schema', params:[
    { id:'time', type:'seg', label:'Time', options:['day','night','dawn','noon','dusk','midnight','reset'], default:'day' },
    { id:'target', type:'text', label:'Target', optional:true },
  ]},
  { id:'ess_pweather', plugin:'essentials', name:'/pweather', tag:'ESS', desc:'Player-only weather', kind:'schema', params:[
    { id:'weather', type:'seg', label:'Weather', options:['sun','storm','reset'], default:'sun' },
    { id:'target', type:'text', label:'Target', optional:true },
  ]},
  { id:'ess_broadcast', plugin:'essentials', name:'/broadcast', tag:'ESS', desc:'Broadcast a message', kind:'schema', params:[ { id:'message', type:'multiline', label:'Message' } ]},
  { id:'ess_jail', plugin:'essentials', name:'/jail', tag:'ESS', desc:'Jail a player', kind:'schema', params:[
    { id:'player', type:'text', label:'Player' }, { id:'jail', type:'text', label:'Jail name' },
    { id:'duration', type:'text', label:'Duration', optional:true, placeholder:'1h30m' },
  ]},

  { id:'we_pos1_p', plugin:'worldedit', name:'//pos1', tag:'WE', desc:'Mark first selection point at your location', kind:'schema', params:[] },
  { id:'we_pos2_p', plugin:'worldedit', name:'//pos2', tag:'WE', desc:'Mark second selection point at your location', kind:'schema', params:[] },
  { id:'we_wand', plugin:'worldedit', name:'//wand', tag:'WE', desc:'Receive the WorldEdit wand', kind:'schema', params:[] },
  { id:'we_sel', plugin:'worldedit', name:'//sel', tag:'WE', desc:'Set selection shape', kind:'schema', params:[ { id:'shape', type:'seg', label:'Shape', options:['cuboid','extend','poly','ellipsoid','sphere','cyl','convex'], default:'cuboid' } ]},
  { id:'we_walls', plugin:'worldedit', name:'//walls', tag:'WE', desc:'Build vertical walls in selection', kind:'schema', params:[ { id:'block', type:'block', label:'Block', default:'stone' } ]},
  { id:'we_stack', plugin:'worldedit', name:'//stack', tag:'WE', desc:'Stack the selection', kind:'schema', params:[
    { id:'count', type:'number', label:'Count', default:1, min:1, max:512 },
    { id:'dir', type:'seg', label:'Direction', options:['up','down','north','south','east','west','me'], default:'me', optional:true },
  ]},
  { id:'we_move', plugin:'worldedit', name:'//move', tag:'WE', desc:'Move the selection', kind:'schema', params:[
    { id:'count', type:'number', label:'Distance', default:1, min:1, max:512 },
    { id:'dir', type:'seg', label:'Direction', options:['up','down','north','south','east','west','me'], default:'me', optional:true },
  ]},
  { id:'we_rotate', plugin:'worldedit', name:'//rotate', tag:'WE', desc:'Rotate the clipboard', kind:'schema', params:[
    { id:'y', type:'number', label:'Y axis (°)', default:90, min:-360, max:360, step:90 },
    { id:'x', type:'number', label:'X axis (°)', default:0, min:-360, max:360, step:90, optional:true },
    { id:'z', type:'number', label:'Z axis (°)', default:0, min:-360, max:360, step:90, optional:true },
  ]},
  { id:'we_flip', plugin:'worldedit', name:'//flip', tag:'WE', desc:'Flip the clipboard', kind:'schema', params:[ { id:'dir', type:'seg', label:'Axis', options:['up','down','north','south','east','west','me'], default:'me' } ]},
  { id:'we_copy', plugin:'worldedit', name:'//copy', tag:'WE', desc:'Copy selection to clipboard', kind:'schema', params:[] },
  { id:'we_cut', plugin:'worldedit', name:'//cut', tag:'WE', desc:'Cut selection to clipboard', kind:'schema', params:[] },
  { id:'we_paste', plugin:'worldedit', name:'//paste', tag:'WE', desc:'Paste the clipboard', kind:'schema', params:[] },
  { id:'we_undo', plugin:'worldedit', name:'//undo', tag:'WE', desc:'Undo recent edits', kind:'schema', params:[] },
  { id:'we_redo', plugin:'worldedit', name:'//redo', tag:'WE', desc:'Redo recent edits', kind:'schema', params:[] },
  { id:'we_sphere', plugin:'worldedit', name:'//sphere', tag:'WE', desc:'Generate a sphere', kind:'schema', params:[
    { id:'block', type:'block', label:'Block', default:'stone' },
    { id:'radius', type:'number', label:'Radius', default:5, min:1, max:100 },
    { id:'hollow', type:'seg', label:'Hollow', options:['','true'], default:'', optional:true },
  ]},
  { id:'we_cyl', plugin:'worldedit', name:'//cyl', tag:'WE', desc:'Generate a cylinder', kind:'schema', params:[
    { id:'block', type:'block', label:'Block', default:'stone' },
    { id:'radius', type:'number', label:'Radius', default:5, min:1, max:100 },
    { id:'height', type:'number', label:'Height', default:1, min:1, max:512 },
  ]},
  { id:'we_pyramid', plugin:'worldedit', name:'//pyramid', tag:'WE', desc:'Generate a pyramid', kind:'schema', params:[
    { id:'block', type:'block', label:'Block', default:'sandstone' },
    { id:'size', type:'number', label:'Size', default:5, min:1, max:64 },
  ]},
  { id:'we_smooth', plugin:'worldedit', name:'//smooth', tag:'WE', desc:'Smooth heightmap in selection', kind:'schema', params:[ { id:'iterations', type:'number', label:'Iterations', default:4, min:1, max:32 } ]},
  { id:'we_regen', plugin:'worldedit', name:'//regen', tag:'WE', desc:'Regenerate selection from world gen', kind:'schema', params:[] },
  { id:'we_count', plugin:'worldedit', name:'//count', tag:'WE', desc:'Count blocks of a type', kind:'schema', params:[ { id:'block', type:'block', label:'Block' } ]},
  { id:'we_distr', plugin:'worldedit', name:'//distr', tag:'WE', desc:'Show block distribution', kind:'schema', params:[] },

  { id:'wg_define', plugin:'worldguard', name:'/rg define', tag:'OP', desc:'Define a region from selection', kind:'schema', params:[
    { id:'name', type:'text', label:'Region name', placeholder:'spawn' }, { id:'owners', type:'text', label:'Owners', optional:true },
  ]},
  { id:'wg_redefine', plugin:'worldguard', name:'/rg redefine', tag:'OP', desc:'Redefine an existing region', kind:'schema', params:[ { id:'name', type:'text', label:'Region name' } ]},
  { id:'wg_flag', plugin:'worldguard', name:'/rg flag', tag:'OP', desc:'Set a region flag', kind:'schema', params:[
    { id:'name', type:'text', label:'Region' },
    { id:'flag', type:'seg', label:'Flag', options:['pvp','build','interact','mob-spawning','tnt','use','greeting','farewell','damage-animals','fire-spread'], default:'pvp' },
    { id:'value', type:'seg', label:'Value', options:['allow','deny'], default:'deny' },
  ]},
  { id:'wg_addmember', plugin:'worldguard', name:'/rg addmember', tag:'OP', desc:'Add a region member', kind:'schema', params:[
    { id:'name', type:'text', label:'Region' }, { id:'player', type:'text', label:'Player' },
  ]},
  { id:'wg_addowner', plugin:'worldguard', name:'/rg addowner', tag:'OP', desc:'Add a region owner', kind:'schema', params:[
    { id:'name', type:'text', label:'Region' }, { id:'player', type:'text', label:'Player' },
  ]},
  { id:'wg_remove', plugin:'worldguard', name:'/rg remove', tag:'OP', desc:'Delete a region', kind:'schema', params:[ { id:'name', type:'text', label:'Region' } ]},
  { id:'wg_list', plugin:'worldguard', name:'/rg list', tag:'OP', desc:'List regions', kind:'schema', params:[] },
  { id:'wg_info', plugin:'worldguard', name:'/rg info', tag:'OP', desc:'Show region info', kind:'schema', params:[ { id:'name', type:'text', label:'Region' } ]},
  { id:'wg_setpriority', plugin:'worldguard', name:'/rg setpriority', tag:'OP', desc:'Set region priority', kind:'schema', params:[
    { id:'name', type:'text', label:'Region' }, { id:'priority', type:'number', label:'Priority', default:1, min:-1000, max:1000 },
  ]},
  { id:'wg_bypass', plugin:'worldguard', name:'/rg toggle-bypass', tag:'OP', desc:'Toggle region bypass for self', kind:'schema', params:[] },

  { id:'lp_perm_set', plugin:'luckperms', name:'/lp user', tag:'OP', desc:'Grant a permission to a user', kind:'schema', params:[
    { id:'user', type:'text', label:'Player' },
    { id:'permission', type:'text', label:'Permission node', placeholder:'essentials.fly' },
    { id:'value', type:'seg', label:'Value', options:['true','false'], default:'true' },
  ]},
  { id:'lp_perm_unset', plugin:'luckperms', name:'/lp user', tag:'OP', desc:'Revoke a permission', kind:'schema', params:[
    { id:'user', type:'text', label:'Player' }, { id:'permission', type:'text', label:'Permission' },
  ]},
  { id:'lp_parent_add', plugin:'luckperms', name:'/lp user', tag:'OP', desc:'Add user to a group', kind:'schema', params:[
    { id:'user', type:'text', label:'Player' }, { id:'group', type:'text', label:'Group', placeholder:'admin' },
  ]},
  { id:'lp_parent_set', plugin:'luckperms', name:'/lp user', tag:'OP', desc:'Set primary group', kind:'schema', params:[
    { id:'user', type:'text', label:'Player' }, { id:'group', type:'text', label:'Group', placeholder:'admin' },
  ]},
  { id:'lp_creategroup', plugin:'luckperms', name:'/lp creategroup', tag:'OP', desc:'Create a group', kind:'schema', params:[ { id:'name', type:'text', label:'Group name', placeholder:'staff' } ]},
  { id:'lp_deletegroup', plugin:'luckperms', name:'/lp deletegroup', tag:'OP', desc:'Delete a group', kind:'schema', params:[ { id:'name', type:'text', label:'Group name' } ]},
  { id:'lp_listnodes', plugin:'luckperms', name:'/lp user', tag:'OP', desc:'List a user’s permissions', kind:'schema', params:[ { id:'user', type:'text', label:'Player' } ]},
  { id:'lp_meta_set', plugin:'luckperms', name:'/lp user', tag:'OP', desc:'Set a meta value (prefix, suffix)', kind:'schema', params:[
    { id:'user', type:'text', label:'Player' },
    { id:'key', type:'seg', label:'Key', options:['prefix','suffix'], default:'prefix' },
    { id:'value', type:'text', label:'Value', placeholder:'&6[VIP]&r' },
  ]},
  { id:'lp_unlock', plugin:'luckperms', name:'★ Unlock Everything', tag:'OP', desc:'Generate one-click LuckPerms grants for every plugin', kind:'unlock' },

  { id:'mv_create', plugin:'multiverse', name:'/mv create', tag:'OP', desc:'Create a new world', kind:'schema', params:[
    { id:'name', type:'text', label:'World name', placeholder:'survival' },
    { id:'env', type:'seg', label:'Environment', options:['normal','nether','end'], default:'normal' },
    { id:'seed', type:'text', label:'Seed', optional:true, prefix:'-s ', placeholder:'12345' },
    { id:'type', type:'seg', label:'Generator', options:['NORMAL','FLAT','LARGEBIOMES','AMPLIFIED'], default:'NORMAL', optional:true, prefix:'-t ' },
  ]},
  { id:'mv_tp', plugin:'multiverse', name:'/mv tp', tag:'OP', desc:'Teleport to a world', kind:'schema', params:[
    { id:'world', type:'text', label:'World' }, { id:'target', type:'text', label:'Player', optional:true },
  ]},
  { id:'mv_list', plugin:'multiverse', name:'/mv list', tag:'OP', desc:'List worlds', kind:'schema', params:[] },
  { id:'mv_info', plugin:'multiverse', name:'/mv info', tag:'OP', desc:'World info', kind:'schema', params:[ { id:'world', type:'text', label:'World' } ]},
  { id:'mv_delete', plugin:'multiverse', name:'/mv delete', tag:'OP', desc:'Delete a world', kind:'schema', params:[ { id:'world', type:'text', label:'World' } ]},
  { id:'mv_load', plugin:'multiverse', name:'/mv load', tag:'OP', desc:'Load an unloaded world', kind:'schema', params:[ { id:'world', type:'text', label:'World' } ]},
  { id:'mv_unload', plugin:'multiverse', name:'/mv unload', tag:'OP', desc:'Unload a world', kind:'schema', params:[ { id:'world', type:'text', label:'World' } ]},
  { id:'mv_setspawn', plugin:'multiverse', name:'/mv setspawn', tag:'OP', desc:'Set the world spawn at your location', kind:'schema', params:[] },
  { id:'mv_modify', plugin:'multiverse', name:'/mv modify set', tag:'OP', desc:'Modify a world property', kind:'schema', params:[
    { id:'prop', type:'seg', label:'Property', options:['pvp','difficulty','gamemode','animals','monsters','autoload','keepspawninmemory'], default:'pvp' },
    { id:'value', type:'text', label:'Value', placeholder:'true' },
    { id:'world', type:'text', label:'World' },
  ]},

  { id:'mc_rank', plugin:'mcmmo', name:'/mcrank', tag:'PLAYER', desc:'Show your skill ranks', kind:'schema', params:[ { id:'player', type:'text', label:'Player', optional:true } ]},
  { id:'mc_stats', plugin:'mcmmo', name:'/mcstats', tag:'PLAYER', desc:'Show your skill levels', kind:'schema', params:[] },
  { id:'mc_skillreset', plugin:'mcmmo', name:'/skillreset', tag:'OP', desc:'Reset a player’s skill', kind:'schema', params:[
    { id:'player', type:'text', label:'Player' },
    { id:'skill', type:'seg', label:'Skill', options:['all','mining','woodcutting','herbalism','excavation','fishing','unarmed','archery','swords','axes','taming','acrobatics','repair','alchemy'], default:'all' },
  ]},
  { id:'mc_addxp', plugin:'mcmmo', name:'/addxp', tag:'OP', desc:'Add XP to a skill', kind:'schema', params:[
    { id:'player', type:'text', label:'Player' },
    { id:'skill', type:'seg', label:'Skill', options:['mining','woodcutting','herbalism','excavation','fishing','unarmed','archery','swords','axes','taming','acrobatics','repair','alchemy'], default:'mining' },
    { id:'amount', type:'number', label:'XP', default:1000, min:1, max:1000000 },
  ]},
  { id:'mc_addlevels', plugin:'mcmmo', name:'/addlevels', tag:'OP', desc:'Add levels to a skill', kind:'schema', params:[
    { id:'player', type:'text', label:'Player' },
    { id:'skill', type:'seg', label:'Skill', options:['mining','woodcutting','herbalism','excavation','fishing','unarmed','archery','swords','axes','taming','acrobatics','repair','alchemy'], default:'mining' },
    { id:'amount', type:'number', label:'Levels', default:10, min:1, max:9999 },
  ]},
  { id:'mc_xprate', plugin:'mcmmo', name:'/xprate', tag:'OP', desc:'Set the XP multiplier', kind:'schema', params:[
    { id:'rate', type:'number', label:'Multiplier', default:2, min:1, max:64 },
    { id:'enabled', type:'seg', label:'Enabled', options:['true','false'], default:'true' },
  ]},
  { id:'mc_party', plugin:'mcmmo', name:'/party', tag:'PLAYER', desc:'Manage your party', kind:'schema', params:[
    { id:'sub', type:'seg', label:'Action', options:['create','join','quit','invite','accept','kick','disband','password','rename','xpshare','itemshare','teleport'], default:'create' },
    { id:'arg', type:'text', label:'Arg', optional:true, placeholder:'name or player' },
  ]},

  { id:'cp_inspect', plugin:'coreprotect', name:'/co inspect', tag:'OP', desc:'Toggle inspect mode (right-click blocks)', kind:'schema', params:[] },
  { id:'cp_lookup', plugin:'coreprotect', name:'/co lookup', tag:'OP', desc:'Look up block changes', kind:'schema', params:[
    { id:'time', type:'text', label:'Time', placeholder:'1d', default:'1d', prefix:'t:' },
    { id:'radius', type:'number', label:'Radius', default:10, min:1, max:1000, prefix:'r:', optional:true },
    { id:'user', type:'text', label:'User', optional:true, prefix:'u:' },
    { id:'action', type:'seg', label:'Action', options:['+block','-block','+container','-container','click','kill','chat','command','+session','-session'], default:'+block', optional:true, prefix:'a:' },
  ]},
  { id:'cp_rollback', plugin:'coreprotect', name:'/co rollback', tag:'OP', desc:'Roll back changes', kind:'schema', params:[
    { id:'time', type:'text', label:'Time', default:'1d', prefix:'t:' },
    { id:'radius', type:'number', label:'Radius', default:10, min:1, max:1000, prefix:'r:' },
    { id:'user', type:'text', label:'User', optional:true, prefix:'u:' },
  ]},
  { id:'cp_restore', plugin:'coreprotect', name:'/co restore', tag:'OP', desc:'Re-apply rolled-back changes', kind:'schema', params:[
    { id:'time', type:'text', label:'Time', default:'1d', prefix:'t:' },
    { id:'radius', type:'number', label:'Radius', default:10, min:1, max:1000, prefix:'r:' },
  ]},
  { id:'cp_purge', plugin:'coreprotect', name:'/co purge', tag:'OP', desc:'Purge old data', kind:'schema', params:[ { id:'time', type:'text', label:'Older than', default:'30d', prefix:'t:' } ]},
  { id:'cp_undo', plugin:'coreprotect', name:'/co undo', tag:'OP', desc:'Undo your last rollback', kind:'schema', params:[] },
  { id:'cp_status', plugin:'coreprotect', name:'/co status', tag:'OP', desc:'Show plugin status', kind:'schema', params:[] },

  // ── Vanilla — additional ────────────────────────────────────────────
  { id:'enchant', plugin:'vanilla', name:'/enchant', tag:'OP', desc:'Add an enchantment to held item', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'enchantment', type:'seg', label:'Enchantment', options:['protection','fire_protection','feather_falling','blast_protection','projectile_protection','respiration','aqua_affinity','thorns','depth_strider','frost_walker','sharpness','smite','bane_of_arthropods','knockback','fire_aspect','looting','sweeping_edge','efficiency','silk_touch','unbreaking','fortune','power','punch','flame','infinity','luck_of_the_sea','lure','loyalty','impaling','riptide','channeling','multishot','quick_charge','piercing','mending','soul_speed','swift_sneak','density','breach','wind_burst'], default:'sharpness' },
    { id:'level', type:'number', label:'Level', default:1, min:1, max:255 },
  ]},
  { id:'clear', plugin:'vanilla', name:'/clear', tag:'OP', desc:'Clear items from inventory', kind:'schema', params:[
    { id:'target', type:'target', label:'Target', optional:true },
    { id:'item', type:'item', label:'Item filter', optional:true },
    { id:'max', type:'number', label:'Max count', default:-1, min:-1, max:1000000, optional:true },
  ]},
  { id:'gamerule_extra', plugin:'vanilla', name:'/gamerule (extra)', tag:'OP', desc:'Set any gamerule by name', kind:'schema', params:[
    { id:'rule', type:'text', label:'Rule', placeholder:'randomTickSpeed' },
    { id:'value', type:'text', label:'Value', placeholder:'3 / true / false' },
  ]},
  { id:'scoreboard_obj_add', plugin:'vanilla', name:'/scoreboard objectives add', tag:'OP', desc:'Create a scoreboard objective', kind:'schema', params:[
    { id:'name', type:'text', label:'Objective name' },
    { id:'criteria', type:'text', label:'Criteria', default:'dummy' },
    { id:'display', type:'text', label:'Display name', optional:true },
  ]},
  { id:'scoreboard_obj_remove', plugin:'vanilla', name:'/scoreboard objectives remove', tag:'OP', desc:'Remove a scoreboard objective', kind:'schema', params:[ { id:'name', type:'text', label:'Objective' } ]},
  { id:'scoreboard_obj_setdisplay', plugin:'vanilla', name:'/scoreboard objectives setdisplay', tag:'OP', desc:'Show an objective in a slot', kind:'schema', params:[
    { id:'slot', type:'seg', label:'Slot', options:['list','sidebar','belowName'], default:'sidebar' },
    { id:'name', type:'text', label:'Objective' },
  ]},
  { id:'scoreboard_players_set', plugin:'vanilla', name:'/scoreboard players set', tag:'OP', desc:'Set a player score', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'objective', type:'text', label:'Objective' },
    { id:'value', type:'number', label:'Value', default:0, min:-2147483648, max:2147483647 },
  ]},
  { id:'scoreboard_players_add', plugin:'vanilla', name:'/scoreboard players add', tag:'OP', desc:'Add to a player score', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'objective', type:'text', label:'Objective' },
    { id:'amount', type:'number', label:'Amount', default:1, min:0, max:2147483647 },
  ]},
  { id:'team_add', plugin:'vanilla', name:'/team add', tag:'OP', desc:'Create a team', kind:'schema', params:[
    { id:'name', type:'text', label:'Team name' },
    { id:'display', type:'text', label:'Display', optional:true },
  ]},
  { id:'team_join', plugin:'vanilla', name:'/team join', tag:'OP', desc:'Add players to a team', kind:'schema', params:[
    { id:'team', type:'text', label:'Team' },
    { id:'target', type:'target', label:'Target' },
  ]},
  { id:'team_modify', plugin:'vanilla', name:'/team modify', tag:'OP', desc:'Modify a team option', kind:'schema', params:[
    { id:'team', type:'text', label:'Team' },
    { id:'option', type:'seg', label:'Option', options:['color','collisionRule','deathMessageVisibility','displayName','friendlyFire','nametagVisibility','prefix','seeFriendlyInvisibles','suffix'], default:'color' },
    { id:'value', type:'text', label:'Value', placeholder:'red' },
  ]},
  { id:'tag_add', plugin:'vanilla', name:'/tag add', tag:'OP', desc:'Add an entity tag', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'tag', type:'text', label:'Tag' },
  ]},
  { id:'tag_remove', plugin:'vanilla', name:'/tag remove', tag:'OP', desc:'Remove an entity tag', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'tag', type:'text', label:'Tag' },
  ]},
  { id:'tag_list', plugin:'vanilla', name:'/tag list', tag:'OP', desc:'List entity tags', kind:'schema', params:[ { id:'target', type:'target', label:'Target' } ]},
  { id:'recipe_give', plugin:'vanilla', name:'/recipe give', tag:'OP', desc:'Give a recipe to a player', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'recipe', type:'text', label:'Recipe', placeholder:'*', default:'*' },
  ]},
  { id:'recipe_take', plugin:'vanilla', name:'/recipe take', tag:'OP', desc:'Revoke a recipe from a player', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'recipe', type:'text', label:'Recipe', placeholder:'*', default:'*' },
  ]},
  { id:'datapack_list', plugin:'vanilla', name:'/datapack list', tag:'OP', desc:'List loaded datapacks', kind:'schema', params:[] },
  { id:'datapack_enable', plugin:'vanilla', name:'/datapack enable', tag:'OP', desc:'Enable a datapack', kind:'schema', params:[ { id:'name', type:'text', label:'Name' } ]},
  { id:'datapack_disable', plugin:'vanilla', name:'/datapack disable', tag:'OP', desc:'Disable a datapack', kind:'schema', params:[ { id:'name', type:'text', label:'Name' } ]},
  { id:'forceload_add', plugin:'vanilla', name:'/forceload add', tag:'OP', desc:'Force-load chunks', kind:'schema', params:[
    { id:'from', type:'coords', label:'From' }, { id:'to', type:'coords', label:'To', optional:true },
  ]},
  { id:'forceload_remove', plugin:'vanilla', name:'/forceload remove', tag:'OP', desc:'Stop force-loading chunks', kind:'schema', params:[
    { id:'from', type:'coords', label:'From' }, { id:'to', type:'coords', label:'To', optional:true },
  ]},
  { id:'function', plugin:'vanilla', name:'/function', tag:'OP', desc:'Run a datapack function', kind:'schema', params:[ { id:'name', type:'text', label:'Function id', placeholder:'mypack:setup' } ]},
  { id:'loot_give', plugin:'vanilla', name:'/loot give', tag:'OP', desc:'Give a loot table to a player', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'source', type:'seg', label:'Source', options:['fish','loot','kill','mine'], default:'loot' },
    { id:'loot_table', type:'text', label:'Loot table', placeholder:'minecraft:chests/simple_dungeon' },
  ]},
  { id:'me', plugin:'vanilla', name:'/me', tag:'PLAYER', desc:'Action message in chat', kind:'schema', params:[ { id:'message', type:'multiline', label:'Action' } ]},
  { id:'tellraw_extra', plugin:'vanilla', name:'/tellraw (raw)', tag:'OP', desc:'Tellraw with custom JSON', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'json', type:'multiline', label:'JSON', placeholder:'{"text":"Hello","color":"gold"}' },
  ]},
  { id:'banlist', plugin:'vanilla', name:'/banlist', tag:'OP', desc:'List banned players', kind:'schema', params:[ { id:'kind', type:'seg', label:'Kind', options:['players','ips'], default:'players', optional:true } ]},
  { id:'banip', plugin:'vanilla', name:'/ban-ip', tag:'OP', desc:'Ban a player by IP', kind:'schema', params:[
    { id:'address', type:'text', label:'Address or player' },
    { id:'reason', type:'multiline', label:'Reason', optional:true },
  ]},
  { id:'pardonip', plugin:'vanilla', name:'/pardon-ip', tag:'OP', desc:'Unban an IP', kind:'schema', params:[ { id:'address', type:'text', label:'Address' } ]},
  { id:'defaultgamemode', plugin:'vanilla', name:'/defaultgamemode', tag:'OP', desc:'Default mode for new players', kind:'schema', params:[
    { id:'mode', type:'seg', label:'Mode', options:['survival','creative','adventure','spectator'], default:'survival' },
  ]},
  { id:'save_on', plugin:'vanilla', name:'/save-on', tag:'OP', desc:'Enable automatic saving', kind:'schema', params:[] },
  { id:'save_off', plugin:'vanilla', name:'/save-off', tag:'OP', desc:'Disable automatic saving', kind:'schema', params:[] },
  { id:'reload', plugin:'vanilla', name:'/reload', tag:'OP', desc:'Reload datapacks/config', kind:'schema', params:[] },
  { id:'item_replace', plugin:'vanilla', name:'/item replace', tag:'OP', desc:'Replace an item in a slot', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'slot', type:'text', label:'Slot', placeholder:'weapon.mainhand', default:'weapon.mainhand' },
    { id:'item', type:'item', label:'Item' },
    { id:'count', type:'number', label:'Count', default:1, min:1, max:64, optional:true },
  ]},
  { id:'place_template', plugin:'vanilla', name:'/place template', tag:'OP', desc:'Place a structure template', kind:'schema', params:[
    { id:'template', type:'text', label:'Template id' },
    { id:'pos', type:'coords', label:'Position', optional:true },
  ]},
  { id:'place_feature', plugin:'vanilla', name:'/place feature', tag:'OP', desc:'Place a configured feature', kind:'schema', params:[
    { id:'feature', type:'text', label:'Feature id' },
    { id:'pos', type:'coords', label:'Position', optional:true },
  ]},
  { id:'place_jigsaw', plugin:'vanilla', name:'/place jigsaw', tag:'OP', desc:'Place a jigsaw structure', kind:'schema', params:[
    { id:'pool', type:'text', label:'Template pool' },
    { id:'target_jigsaw', type:'text', label:'Target jigsaw', default:'minecraft:bottom' },
    { id:'depth', type:'number', label:'Max depth', default:1, min:1, max:20 },
    { id:'pos', type:'coords', label:'Position', optional:true },
  ]},
  { id:'spectate', plugin:'vanilla', name:'/spectate', tag:'OP', desc:'Spectate an entity', kind:'schema', params:[
    { id:'target', type:'target', label:'Target', optional:true },
    { id:'player', type:'target', label:'Player', optional:true },
  ]},
  { id:'ride_mount', plugin:'vanilla', name:'/ride mount', tag:'OP', desc:'Mount an entity', kind:'schema', params:[
    { id:'target', type:'target', label:'Rider' },
    { id:'vehicle', type:'target', label:'Vehicle' },
  ]},
  { id:'ride_dismount', plugin:'vanilla', name:'/ride dismount', tag:'OP', desc:'Dismount an entity', kind:'schema', params:[ { id:'target', type:'target', label:'Target' } ]},
  { id:'damage', plugin:'vanilla', name:'/damage', tag:'OP', desc:'Apply damage to entities', kind:'schema', params:[
    { id:'target', type:'target', label:'Target' },
    { id:'amount', type:'number', label:'Amount', default:1, min:0, max:1000 },
    { id:'type', type:'text', label:'Damage type', placeholder:'minecraft:generic', optional:true },
  ]},
  { id:'random_value', plugin:'vanilla', name:'/random value', tag:'OP', desc:'Generate a random value', kind:'schema', params:[
    { id:'min', type:'number', label:'Min', default:0 },
    { id:'max', type:'number', label:'Max', default:100 },
  ]},
  { id:'fillbiome', plugin:'vanilla', name:'/fillbiome', tag:'OP', desc:'Set the biome in a region', kind:'schema', params:[
    { id:'from', type:'coords', label:'From' },
    { id:'to', type:'coords', label:'To' },
    { id:'biome', type:'text', label:'Biome', placeholder:'minecraft:plains', default:'minecraft:plains' },
  ]},
  { id:'tickrate', plugin:'vanilla', name:'/tick rate', tag:'OP', desc:'Set the server tick rate', kind:'schema', params:[
    { id:'rate', type:'number', label:'Tick rate', default:20, min:1, max:10000 },
  ]},
  { id:'tickstep', plugin:'vanilla', name:'/tick step', tag:'OP', desc:'Step the server N ticks', kind:'schema', params:[
    { id:'ticks', type:'number', label:'Ticks', default:1, min:1, max:1000000 },
  ]},
  { id:'tickfreeze', plugin:'vanilla', name:'/tick freeze', tag:'OP', desc:'Pause the tick clock', kind:'schema', params:[] },
  { id:'tickunfreeze', plugin:'vanilla', name:'/tick unfreeze', tag:'OP', desc:'Resume the tick clock', kind:'schema', params:[] },
  { id:'wb_add', plugin:'vanilla', name:'/worldborder add', tag:'OP', desc:'Grow the world border', kind:'schema', params:[
    { id:'distance', type:'number', label:'Blocks', default:100, min:0, max:60000000 },
    { id:'time', type:'number', label:'Seconds', default:0, min:0, max:1000000, optional:true },
  ]},
  { id:'wb_set', plugin:'vanilla', name:'/worldborder set', tag:'OP', desc:'Set the world border diameter', kind:'schema', params:[
    { id:'distance', type:'number', label:'Diameter', default:60000000, min:1, max:60000000 },
    { id:'time', type:'number', label:'Seconds', default:0, min:0, max:1000000, optional:true },
  ]},
  { id:'wb_center', plugin:'vanilla', name:'/worldborder center', tag:'OP', desc:'Re-center the world border', kind:'schema', params:[
    { id:'x', type:'text', label:'X', default:'0' }, { id:'z', type:'text', label:'Z', default:'0' },
  ]},

  // ── EssentialsX — additional ────────────────────────────────────────
  { id:'ess_balance', plugin:'essentials', name:'/balance', tag:'ESS', desc:'Show a player balance', kind:'schema', params:[ { id:'player', type:'text', label:'Player', optional:true } ]},
  { id:'ess_baltop', plugin:'essentials', name:'/baltop', tag:'ESS', desc:'Top balances', kind:'schema', params:[ { id:'page', type:'number', label:'Page', default:1, min:1, optional:true } ]},
  { id:'ess_eco', plugin:'essentials', name:'/eco', tag:'ESS', desc:'Manage economy', kind:'schema', params:[
    { id:'action', type:'seg', label:'Action', options:['give','take','set','reset'], default:'give' },
    { id:'player', type:'text', label:'Player' },
    { id:'amount', type:'number', label:'Amount', default:100, min:0, max:1000000000 },
  ]},
  { id:'ess_pay', plugin:'essentials', name:'/pay', tag:'ESS', desc:'Pay a player', kind:'schema', params:[
    { id:'player', type:'text', label:'Player' },
    { id:'amount', type:'number', label:'Amount', default:1, min:0, max:1000000000 },
  ]},
  { id:'ess_msg', plugin:'essentials', name:'/msg', tag:'ESS', desc:'Private message', kind:'schema', params:[
    { id:'player', type:'text', label:'Player' },
    { id:'message', type:'multiline', label:'Message' },
  ]},
  { id:'ess_r', plugin:'essentials', name:'/r', tag:'ESS', desc:'Reply to last message', kind:'schema', params:[ { id:'message', type:'multiline', label:'Message' } ]},
  { id:'ess_mail_send', plugin:'essentials', name:'/mail send', tag:'ESS', desc:'Send mail to a player', kind:'schema', params:[
    { id:'player', type:'text', label:'Player' },
    { id:'message', type:'multiline', label:'Message' },
  ]},
  { id:'ess_mail_read', plugin:'essentials', name:'/mail read', tag:'ESS', desc:'Read your mail', kind:'schema', params:[] },
  { id:'ess_mail_clear', plugin:'essentials', name:'/mail clear', tag:'ESS', desc:'Clear your inbox', kind:'schema', params:[] },
  { id:'ess_mute', plugin:'essentials', name:'/mute', tag:'ESS', desc:'Mute a player', kind:'schema', params:[
    { id:'player', type:'text', label:'Player' },
    { id:'duration', type:'text', label:'Duration', optional:true, placeholder:'30m' },
    { id:'reason', type:'multiline', label:'Reason', optional:true },
  ]},
  { id:'ess_unmute', plugin:'essentials', name:'/unmute', tag:'ESS', desc:'Unmute a player', kind:'schema', params:[ { id:'player', type:'text', label:'Player' } ]},
  { id:'ess_tempban', plugin:'essentials', name:'/tempban', tag:'ESS', desc:'Temporarily ban a player', kind:'schema', params:[
    { id:'player', type:'text', label:'Player' },
    { id:'duration', type:'text', label:'Duration', placeholder:'1d' },
    { id:'reason', type:'multiline', label:'Reason', optional:true },
  ]},
  { id:'ess_kick', plugin:'essentials', name:'/kick', tag:'ESS', desc:'Kick a player', kind:'schema', params:[
    { id:'player', type:'text', label:'Player' },
    { id:'reason', type:'multiline', label:'Reason', optional:true },
  ]},
  { id:'ess_kickall', plugin:'essentials', name:'/kickall', tag:'ESS', desc:'Kick everyone except yourself', kind:'schema', params:[ { id:'reason', type:'multiline', label:'Reason', optional:true } ]},
  { id:'ess_invsee', plugin:'essentials', name:'/invsee', tag:'ESS', desc:'View another player inventory', kind:'schema', params:[ { id:'player', type:'text', label:'Player' } ]},
  { id:'ess_clearinventory', plugin:'essentials', name:'/clearinventory', tag:'ESS', desc:'Clear inventory', kind:'schema', params:[ { id:'player', type:'text', label:'Player', optional:true } ]},
  { id:'ess_speed', plugin:'essentials', name:'/speed', tag:'ESS', desc:'Set walk/fly speed', kind:'schema', params:[
    { id:'value', type:'number', label:'Speed', default:2, min:0, max:10 },
    { id:'mode', type:'seg', label:'Mode', options:['walk','fly'], default:'walk', optional:true },
    { id:'player', type:'text', label:'Player', optional:true },
  ]},
  { id:'ess_seen', plugin:'essentials', name:'/seen', tag:'ESS', desc:'Show last-seen info', kind:'schema', params:[ { id:'player', type:'text', label:'Player' } ]},
  { id:'ess_realname', plugin:'essentials', name:'/realname', tag:'ESS', desc:'Show a nickname owner', kind:'schema', params:[ { id:'nick', type:'text', label:'Nickname' } ]},
  { id:'ess_skull', plugin:'essentials', name:'/skull', tag:'ESS', desc:'Spawn a player head', kind:'schema', params:[ { id:'player', type:'text', label:'Player', optional:true } ]},
  { id:'ess_lightning', plugin:'essentials', name:'/lightning', tag:'ESS', desc:'Strike with lightning', kind:'schema', params:[ { id:'target', type:'target', label:'Target', optional:true } ]},
  { id:'ess_burn', plugin:'essentials', name:'/burn', tag:'ESS', desc:'Set a player on fire', kind:'schema', params:[
    { id:'player', type:'text', label:'Player' },
    { id:'seconds', type:'number', label:'Seconds', default:5, min:1, max:1000 },
  ]},
  { id:'ess_fireball', plugin:'essentials', name:'/fireball', tag:'ESS', desc:'Shoot a fireball', kind:'schema', params:[
    { id:'kind', type:'seg', label:'Type', options:['small','large','witherskull','dragonfireball'], default:'small', optional:true },
    { id:'speed', type:'number', label:'Speed', default:2, min:1, max:50, optional:true },
  ]},
  { id:'ess_socialspy', plugin:'essentials', name:'/socialspy', tag:'ESS', desc:'See others private messages', kind:'schema', params:[
    { id:'state', type:'seg', label:'State', options:['on','off','toggle'], default:'toggle', optional:true },
  ]},
  { id:'ess_top', plugin:'essentials', name:'/top', tag:'ESS', desc:'Teleport to highest block', kind:'schema', params:[] },
  { id:'ess_jump', plugin:'essentials', name:'/jump', tag:'ESS', desc:'Teleport to where you look', kind:'schema', params:[] },
  { id:'ess_tppos', plugin:'essentials', name:'/tppos', tag:'ESS', desc:'Teleport to coordinates', kind:'schema', params:[
    { id:'pos', type:'coords', label:'Position' },
    { id:'world', type:'text', label:'World', optional:true },
  ]},
  { id:'ess_tpall', plugin:'essentials', name:'/tpall', tag:'ESS', desc:'Teleport everyone to you', kind:'schema', params:[] },
  { id:'ess_tphere_force', plugin:'essentials', name:'/tphere', tag:'ESS', desc:'Force a player to teleport to you', kind:'schema', params:[ { id:'player', type:'text', label:'Player' } ]},
  { id:'ess_god_player', plugin:'essentials', name:'/god', tag:'ESS', desc:'Toggle god mode', kind:'schema', params:[ { id:'player', type:'text', label:'Player', optional:true } ]},
  { id:'ess_heal_all', plugin:'essentials', name:'/heal', tag:'ESS', desc:'Heal a player or yourself', kind:'schema', params:[ { id:'target', type:'target', label:'Target', optional:true } ]},
  { id:'ess_feed_all', plugin:'essentials', name:'/feed', tag:'ESS', desc:'Feed a player or yourself', kind:'schema', params:[ { id:'target', type:'target', label:'Target', optional:true } ]},
  { id:'ess_fly_player', plugin:'essentials', name:'/fly', tag:'ESS', desc:'Toggle flight', kind:'schema', params:[ { id:'player', type:'text', label:'Player', optional:true } ]},
  { id:'ess_thunder', plugin:'essentials', name:'/thunder', tag:'ESS', desc:'Toggle storm', kind:'schema', params:[
    { id:'state', type:'seg', label:'State', options:['true','false'], default:'true' },
  ]},
  { id:'ess_world', plugin:'essentials', name:'/world', tag:'ESS', desc:'Switch world', kind:'schema', params:[ { id:'name', type:'text', label:'World' } ]},
  { id:'ess_help', plugin:'essentials', name:'/help', tag:'ESS', desc:'Show command help', kind:'schema', params:[ { id:'topic', type:'text', label:'Topic', optional:true } ]},
  { id:'ess_helpop', plugin:'essentials', name:'/helpop', tag:'ESS', desc:'Message online ops', kind:'schema', params:[ { id:'message', type:'multiline', label:'Message' } ]},
  { id:'ess_powertool', plugin:'essentials', name:'/powertool', tag:'ESS', desc:'Bind a command to held item', kind:'schema', params:[ { id:'command', type:'multiline', label:'Command', placeholder:'say hi {player}' } ]},
  { id:'ess_book', plugin:'essentials', name:'/book', tag:'ESS', desc:'Edit/copy held book', kind:'schema', params:[
    { id:'action', type:'seg', label:'Action', options:['unsign','copy','title','author'], default:'unsign', optional:true },
    { id:'arg', type:'text', label:'Arg', optional:true },
  ]},
  { id:'ess_rules', plugin:'essentials', name:'/rules', tag:'ESS', desc:'Show server rules', kind:'schema', params:[] },
  { id:'ess_motd', plugin:'essentials', name:'/motd', tag:'ESS', desc:'Show the MOTD', kind:'schema', params:[] },
  { id:'ess_dispose', plugin:'essentials', name:'/disposal', tag:'ESS', desc:'Open a one-shot trash window', kind:'schema', params:[] },
  { id:'ess_condense', plugin:'essentials', name:'/condense', tag:'ESS', desc:'Condense items into blocks', kind:'schema', params:[] },
  { id:'ess_recipe', plugin:'essentials', name:'/recipe', tag:'ESS', desc:'Show a recipe', kind:'schema', params:[ { id:'item', type:'item', label:'Item' } ]},
  { id:'ess_itemdb', plugin:'essentials', name:'/itemdb', tag:'ESS', desc:'Look up an item id', kind:'schema', params:[ { id:'item', type:'item', label:'Item' } ]},
  { id:'ess_essentials_reload', plugin:'essentials', name:'/essentials reload', tag:'ESS', desc:'Reload Essentials configs', kind:'schema', params:[] },
  { id:'ess_setspawn', plugin:'essentials', name:'/setspawn', tag:'ESS', desc:'Set the server spawn at your location (needs EssentialsX Spawn)', kind:'schema', params:[] },
  { id:'ess_spawn', plugin:'essentials', name:'/spawn', tag:'ESS', desc:'Teleport to spawn (needs EssentialsX Spawn)', kind:'schema', params:[ { id:'player', type:'text', label:'Player', optional:true } ]},

  // ── WorldEdit — additional ──────────────────────────────────────────
  { id:'we_outline', plugin:'worldedit', name:'//outline', tag:'WE', desc:'Build a hollow outline (faces) of selection', kind:'schema', params:[ { id:'block', type:'block', label:'Block', default:'stone' } ]},
  { id:'we_faces', plugin:'worldedit', name:'//faces', tag:'WE', desc:'Build the faces of selection', kind:'schema', params:[ { id:'block', type:'block', label:'Block', default:'stone' } ]},
  { id:'we_hcyl', plugin:'worldedit', name:'//hcyl', tag:'WE', desc:'Generate a hollow cylinder', kind:'schema', params:[
    { id:'block', type:'block', label:'Block', default:'stone' },
    { id:'radius', type:'number', label:'Radius', default:5, min:1, max:200 },
    { id:'height', type:'number', label:'Height', default:1, min:1, max:512 },
  ]},
  { id:'we_hsphere', plugin:'worldedit', name:'//hsphere', tag:'WE', desc:'Generate a hollow sphere', kind:'schema', params:[
    { id:'block', type:'block', label:'Block', default:'stone' },
    { id:'radius', type:'number', label:'Radius', default:5, min:1, max:100 },
  ]},
  { id:'we_hpyramid', plugin:'worldedit', name:'//hpyramid', tag:'WE', desc:'Generate a hollow pyramid', kind:'schema', params:[
    { id:'block', type:'block', label:'Block', default:'sandstone' },
    { id:'size', type:'number', label:'Size', default:5, min:1, max:64 },
  ]},
  { id:'we_drain', plugin:'worldedit', name:'//drain', tag:'WE', desc:'Drain liquid around you', kind:'schema', params:[ { id:'radius', type:'number', label:'Radius', default:10, min:1, max:100 } ]},
  { id:'we_fixwater', plugin:'worldedit', name:'//fixwater', tag:'WE', desc:'Fix nearby water', kind:'schema', params:[ { id:'radius', type:'number', label:'Radius', default:10, min:1, max:100 } ]},
  { id:'we_fixlava', plugin:'worldedit', name:'//fixlava', tag:'WE', desc:'Fix nearby lava', kind:'schema', params:[ { id:'radius', type:'number', label:'Radius', default:10, min:1, max:100 } ]},
  { id:'we_snow', plugin:'worldedit', name:'//snow', tag:'WE', desc:'Add snow layer', kind:'schema', params:[ { id:'radius', type:'number', label:'Radius', default:10, min:1, max:100 } ]},
  { id:'we_thaw', plugin:'worldedit', name:'//thaw', tag:'WE', desc:'Melt nearby snow & ice', kind:'schema', params:[ { id:'radius', type:'number', label:'Radius', default:10, min:1, max:100 } ]},
  { id:'we_ex', plugin:'worldedit', name:'//ex', tag:'WE', desc:'Extinguish nearby fire', kind:'schema', params:[ { id:'radius', type:'number', label:'Radius', default:10, min:1, max:100, optional:true } ]},
  { id:'we_butcher', plugin:'worldedit', name:'/butcher', tag:'WE', desc:'Kill nearby mobs', kind:'schema', params:[ { id:'radius', type:'number', label:'Radius', default:20, min:1, max:1000, optional:true } ]},
  { id:'we_remove', plugin:'worldedit', name:'/remove', tag:'WE', desc:'Remove nearby entities by type', kind:'schema', params:[
    { id:'type', type:'seg', label:'Type', options:['arrows','items','painting','itemframes','boats','minecarts','tnt','xp'], default:'items' },
    { id:'radius', type:'number', label:'Radius', default:20, min:1, max:1000 },
  ]},
  { id:'we_replacenear', plugin:'worldedit', name:'//replacenear', tag:'WE', desc:'Replace blocks near you', kind:'schema', params:[
    { id:'radius', type:'number', label:'Radius', default:10, min:1, max:200 },
    { id:'from', type:'text', label:'From', default:'stone' },
    { id:'to', type:'text', label:'To', default:'cobblestone' },
  ]},
  { id:'we_forest', plugin:'worldedit', name:'//forest', tag:'WE', desc:'Place trees in selection', kind:'schema', params:[
    { id:'type', type:'seg', label:'Type', options:['oak','redwood','tallredwood','birch','jungle','jungle_bush','dark_oak','acacia','mangrove','cherry','warped','crimson'], default:'oak' },
    { id:'size', type:'number', label:'Density', default:10, min:1, max:100, optional:true },
    { id:'rate', type:'number', label:'Rate', default:80, min:1, max:100, optional:true },
  ]},
  { id:'we_hollow', plugin:'worldedit', name:'//hollow', tag:'WE', desc:'Hollow out the selection', kind:'schema', params:[
    { id:'thickness', type:'number', label:'Thickness', default:1, min:1, max:30, optional:true },
  ]},
  { id:'we_setbiome', plugin:'worldedit', name:'//setbiome', tag:'WE', desc:'Set biome of selection', kind:'schema', params:[
    { id:'biome', type:'text', label:'Biome', placeholder:'minecraft:plains', default:'minecraft:plains' },
  ]},
  { id:'we_chunk', plugin:'worldedit', name:'//chunk', tag:'WE', desc:'Select the chunk you stand in', kind:'schema', params:[] },
  { id:'we_size', plugin:'worldedit', name:'//size', tag:'WE', desc:'Print selection size', kind:'schema', params:[] },
  { id:'we_thru', plugin:'worldedit', name:'/thru', tag:'WE', desc:'Pass through walls you face', kind:'schema', params:[] },
  { id:'we_up', plugin:'worldedit', name:'/up', tag:'WE', desc:'Teleport upward', kind:'schema', params:[ { id:'distance', type:'number', label:'Distance', default:5, min:1, max:256 } ]},
  { id:'we_jumpto', plugin:'worldedit', name:'/jumpto', tag:'WE', desc:'Jump to where you look', kind:'schema', params:[] },
  { id:'we_ascend', plugin:'worldedit', name:'/ascend', tag:'WE', desc:'Ascend levels', kind:'schema', params:[ { id:'levels', type:'number', label:'Levels', default:1, min:1, max:50, optional:true } ]},
  { id:'we_descend', plugin:'worldedit', name:'/descend', tag:'WE', desc:'Descend levels', kind:'schema', params:[ { id:'levels', type:'number', label:'Levels', default:1, min:1, max:50, optional:true } ]},
  { id:'we_brush_sphere', plugin:'worldedit', name:'/brush sphere', tag:'WE', desc:'Bind sphere brush to held item', kind:'schema', params:[
    { id:'block', type:'block', label:'Block', default:'stone' },
    { id:'radius', type:'number', label:'Radius', default:3, min:1, max:50 },
  ]},
  { id:'we_brush_cyl', plugin:'worldedit', name:'/brush cylinder', tag:'WE', desc:'Bind cylinder brush', kind:'schema', params:[
    { id:'block', type:'block', label:'Block', default:'stone' },
    { id:'radius', type:'number', label:'Radius', default:3, min:1, max:50 },
    { id:'height', type:'number', label:'Height', default:1, min:1, max:50 },
  ]},
  { id:'we_brush_smooth', plugin:'worldedit', name:'/brush smooth', tag:'WE', desc:'Bind smooth brush', kind:'schema', params:[
    { id:'radius', type:'number', label:'Radius', default:3, min:1, max:50 },
    { id:'iterations', type:'number', label:'Iterations', default:4, min:1, max:32 },
  ]},
  { id:'we_brush_none', plugin:'worldedit', name:'/brush none', tag:'WE', desc:'Unbind held brush', kind:'schema', params:[] },
  { id:'we_mask', plugin:'worldedit', name:'/mask', tag:'WE', desc:'Set brush mask', kind:'schema', params:[ { id:'mask', type:'text', label:'Mask', placeholder:'#solid', optional:true } ]},
  { id:'we_gmask', plugin:'worldedit', name:'/gmask', tag:'WE', desc:'Set the global mask', kind:'schema', params:[ { id:'mask', type:'text', label:'Mask', placeholder:'#solid', optional:true } ]},
  { id:'we_history_clear', plugin:'worldedit', name:'/clearhistory', tag:'WE', desc:'Clear edit history', kind:'schema', params:[] },
  { id:'we_schem_save', plugin:'worldedit', name:'//schem save', tag:'WE', desc:'Save selection to a schematic', kind:'schema', params:[ { id:'name', type:'text', label:'Name', placeholder:'mybuild' } ]},
  { id:'we_schem_load', plugin:'worldedit', name:'//schem load', tag:'WE', desc:'Load a schematic into clipboard', kind:'schema', params:[ { id:'name', type:'text', label:'Name' } ]},
  { id:'we_schem_list', plugin:'worldedit', name:'//schem list', tag:'WE', desc:'List schematics', kind:'schema', params:[] },
  { id:'we_schem_delete', plugin:'worldedit', name:'//schem delete', tag:'WE', desc:'Delete a schematic', kind:'schema', params:[ { id:'name', type:'text', label:'Name' } ]},

  // ── WorldGuard — additional ─────────────────────────────────────────
  { id:'wg_select', plugin:'worldguard', name:'/rg select', tag:'OP', desc:'Re-select an existing region', kind:'schema', params:[ { id:'name', type:'text', label:'Region' } ]},
  { id:'wg_setpriority2', plugin:'worldguard', name:'/rg setpriority', tag:'OP', desc:'Set region priority (alt)', kind:'schema', params:[
    { id:'name', type:'text', label:'Region' }, { id:'priority', type:'number', label:'Priority', default:0 },
  ]},
  { id:'wg_setparent', plugin:'worldguard', name:'/rg setparent', tag:'OP', desc:'Set region parent', kind:'schema', params:[
    { id:'name', type:'text', label:'Region' }, { id:'parent', type:'text', label:'Parent', optional:true },
  ]},
  { id:'wg_removemember', plugin:'worldguard', name:'/rg removemember', tag:'OP', desc:'Remove a region member', kind:'schema', params:[
    { id:'name', type:'text', label:'Region' }, { id:'player', type:'text', label:'Player' },
  ]},
  { id:'wg_removeowner', plugin:'worldguard', name:'/rg removeowner', tag:'OP', desc:'Remove a region owner', kind:'schema', params:[
    { id:'name', type:'text', label:'Region' }, { id:'player', type:'text', label:'Player' },
  ]},
  { id:'wg_save', plugin:'worldguard', name:'/wg save', tag:'OP', desc:'Save WorldGuard data', kind:'schema', params:[] },
  { id:'wg_load', plugin:'worldguard', name:'/wg load', tag:'OP', desc:'Reload WorldGuard data', kind:'schema', params:[] },
  { id:'wg_running', plugin:'worldguard', name:'/wg running', tag:'OP', desc:'Show running tasks', kind:'schema', params:[] },
  { id:'wg_report', plugin:'worldguard', name:'/wg report', tag:'OP', desc:'Generate a debug report', kind:'schema', params:[] },
  { id:'wg_version', plugin:'worldguard', name:'/wg version', tag:'OP', desc:'Show plugin version', kind:'schema', params:[] },
  { id:'wg_stoplag', plugin:'worldguard', name:'/wg stoplag', tag:'OP', desc:'Toggle anti-lag mode', kind:'schema', params:[
    { id:'state', type:'seg', label:'State', options:['on','off','confirm'], default:'on', optional:true },
  ]},
  { id:'wg_locate', plugin:'worldguard', name:'/wg locate', tag:'OP', desc:'Find blocks/biomes/structures', kind:'schema', params:[
    { id:'kind', type:'seg', label:'Kind', options:['biome','structure','block'], default:'biome' },
    { id:'name', type:'text', label:'Name' },
  ]},

  // ── LuckPerms — additional ──────────────────────────────────────────
  { id:'lp_user_clear', plugin:'luckperms', name:'/lp user … clear', tag:'OP', desc:'Clear all user permissions', kind:'schema', params:[ { id:'user', type:'text', label:'Player' } ]},
  { id:'lp_user_info', plugin:'luckperms', name:'/lp user … info', tag:'OP', desc:'Show a user info', kind:'schema', params:[ { id:'user', type:'text', label:'Player' } ]},
  { id:'lp_user_promote', plugin:'luckperms', name:'/lp user … promote', tag:'OP', desc:'Promote on a track', kind:'schema', params:[
    { id:'user', type:'text', label:'Player' },
    { id:'track', type:'text', label:'Track', placeholder:'staff' },
  ]},
  { id:'lp_user_demote', plugin:'luckperms', name:'/lp user … demote', tag:'OP', desc:'Demote on a track', kind:'schema', params:[
    { id:'user', type:'text', label:'Player' },
    { id:'track', type:'text', label:'Track', placeholder:'staff' },
  ]},
  { id:'lp_user_meta_unset', plugin:'luckperms', name:'/lp user … meta unset', tag:'OP', desc:'Unset a meta value', kind:'schema', params:[
    { id:'user', type:'text', label:'Player' },
    { id:'key', type:'seg', label:'Key', options:['prefix','suffix'], default:'prefix' },
  ]},
  { id:'lp_group_perm_set', plugin:'luckperms', name:'/lp group … permission set', tag:'OP', desc:'Grant a permission to a group', kind:'schema', params:[
    { id:'group', type:'text', label:'Group' },
    { id:'permission', type:'text', label:'Permission' },
    { id:'value', type:'seg', label:'Value', options:['true','false'], default:'true' },
  ]},
  { id:'lp_group_parent_add', plugin:'luckperms', name:'/lp group … parent add', tag:'OP', desc:'Inherit another group', kind:'schema', params:[
    { id:'group', type:'text', label:'Group' },
    { id:'parent', type:'text', label:'Parent group' },
  ]},
  { id:'lp_group_info', plugin:'luckperms', name:'/lp group … info', tag:'OP', desc:'Show group info', kind:'schema', params:[ { id:'group', type:'text', label:'Group' } ]},
  { id:'lp_group_clone', plugin:'luckperms', name:'/lp group … clone', tag:'OP', desc:'Clone a group', kind:'schema', params:[
    { id:'group', type:'text', label:'Group' },
    { id:'name', type:'text', label:'New name' },
  ]},
  { id:'lp_group_rename', plugin:'luckperms', name:'/lp group … rename', tag:'OP', desc:'Rename a group', kind:'schema', params:[
    { id:'group', type:'text', label:'Group' },
    { id:'name', type:'text', label:'New name' },
  ]},
  { id:'lp_track_create', plugin:'luckperms', name:'/lp createtrack', tag:'OP', desc:'Create a promotion track', kind:'schema', params:[ { id:'name', type:'text', label:'Track name' } ]},
  { id:'lp_track_delete', plugin:'luckperms', name:'/lp deletetrack', tag:'OP', desc:'Delete a track', kind:'schema', params:[ { id:'name', type:'text', label:'Track name' } ]},
  { id:'lp_track_append', plugin:'luckperms', name:'/lp track … append', tag:'OP', desc:'Append a group to a track', kind:'schema', params:[
    { id:'track', type:'text', label:'Track' },
    { id:'group', type:'text', label:'Group' },
  ]},
  { id:'lp_track_insert', plugin:'luckperms', name:'/lp track … insert', tag:'OP', desc:'Insert a group at position', kind:'schema', params:[
    { id:'track', type:'text', label:'Track' },
    { id:'group', type:'text', label:'Group' },
    { id:'pos', type:'number', label:'Position', default:1, min:1 },
  ]},
  { id:'lp_track_remove', plugin:'luckperms', name:'/lp track … remove', tag:'OP', desc:'Remove a group from a track', kind:'schema', params:[
    { id:'track', type:'text', label:'Track' },
    { id:'group', type:'text', label:'Group' },
  ]},
  { id:'lp_listtracks', plugin:'luckperms', name:'/lp listtracks', tag:'OP', desc:'List all tracks', kind:'schema', params:[] },
  { id:'lp_search', plugin:'luckperms', name:'/lp search', tag:'OP', desc:'Find users/groups with a permission', kind:'schema', params:[ { id:'permission', type:'text', label:'Permission' } ]},
  { id:'lp_sync', plugin:'luckperms', name:'/lp sync', tag:'OP', desc:'Sync data from storage', kind:'schema', params:[] },
  { id:'lp_reload', plugin:'luckperms', name:'/lp reloadconfig', tag:'OP', desc:'Reload config', kind:'schema', params:[] },
  { id:'lp_verbose', plugin:'luckperms', name:'/lp verbose', tag:'OP', desc:'Toggle permission verbose mode', kind:'schema', params:[
    { id:'state', type:'seg', label:'State', options:['on','off','record','paste'], default:'on' },
  ]},
  { id:'lp_log', plugin:'luckperms', name:'/lp log recent', tag:'OP', desc:'Show recent log entries', kind:'schema', params:[
    { id:'page', type:'number', label:'Page', default:1, min:1, optional:true },
  ]},
  { id:'lp_export', plugin:'luckperms', name:'/lp export', tag:'OP', desc:'Export data to a file', kind:'schema', params:[ { id:'name', type:'text', label:'File name', placeholder:'export' } ]},
  { id:'lp_import', plugin:'luckperms', name:'/lp import', tag:'OP', desc:'Import data from a file', kind:'schema', params:[ { id:'name', type:'text', label:'File name' } ]},
  { id:'lp_networksync', plugin:'luckperms', name:'/lp networksync', tag:'OP', desc:'Push sync to other servers', kind:'schema', params:[] },

  // ── Multiverse — additional ─────────────────────────────────────────
  { id:'mv_clone', plugin:'multiverse', name:'/mv clone', tag:'OP', desc:'Clone an existing world', kind:'schema', params:[
    { id:'source', type:'text', label:'Source' },
    { id:'target', type:'text', label:'New name' },
  ]},
  { id:'mv_import_world', plugin:'multiverse', name:'/mv import', tag:'OP', desc:'Import an existing folder as world', kind:'schema', params:[
    { id:'name', type:'text', label:'Folder name' },
    { id:'env', type:'seg', label:'Environment', options:['normal','nether','end'], default:'normal' },
    { id:'gen', type:'text', label:'Generator', optional:true, prefix:'-g ' },
  ]},
  { id:'mv_who', plugin:'multiverse', name:'/mv who', tag:'OP', desc:'Show who is in each world', kind:'schema', params:[ { id:'world', type:'text', label:'World', optional:true } ]},
  { id:'mv_remove', plugin:'multiverse', name:'/mv remove', tag:'OP', desc:'Forget a world (keeps files)', kind:'schema', params:[ { id:'world', type:'text', label:'World' } ]},
  { id:'mv_purge', plugin:'multiverse', name:'/mv purge', tag:'OP', desc:'Purge mobs from a world', kind:'schema', params:[
    { id:'world', type:'text', label:'World' },
    { id:'kind', type:'seg', label:'Kind', options:['all','animals','monsters'], default:'monsters' },
  ]},
  { id:'mv_confirm', plugin:'multiverse', name:'/mv confirm', tag:'OP', desc:'Confirm a queued action', kind:'schema', params:[] },
  { id:'mv_reload', plugin:'multiverse', name:'/mv reload', tag:'OP', desc:'Reload Multiverse', kind:'schema', params:[] },

  // ── mcMMO — additional ──────────────────────────────────────────────
  { id:'mc_mcgod', plugin:'mcmmo', name:'/mcgod', tag:'OP', desc:'Toggle mcMMO god mode', kind:'schema', params:[ { id:'player', type:'text', label:'Player', optional:true } ]},
  { id:'mc_mcability', plugin:'mcmmo', name:'/mcability', tag:'PLAYER', desc:'Toggle ability use', kind:'schema', params:[] },
  { id:'mc_mcrefresh', plugin:'mcmmo', name:'/mcrefresh', tag:'OP', desc:'Refresh ability cooldowns', kind:'schema', params:[ { id:'player', type:'text', label:'Player', optional:true } ]},
  { id:'mc_mctop', plugin:'mcmmo', name:'/mctop', tag:'PLAYER', desc:'Show top players', kind:'schema', params:[
    { id:'skill', type:'seg', label:'Skill', options:['all','mining','woodcutting','herbalism','excavation','fishing','unarmed','archery','swords','axes','taming','acrobatics','repair','alchemy'], default:'all' },
    { id:'page', type:'number', label:'Page', default:1, min:1, optional:true },
  ]},
  { id:'mc_inspect', plugin:'mcmmo', name:'/inspect', tag:'OP', desc:'Inspect a player skills', kind:'schema', params:[ { id:'player', type:'text', label:'Player' } ]},
  { id:'mmoeditall', plugin:'mcmmo', name:'/mmoeditall', tag:'OP', desc:'Set every players skill', kind:'schema', params:[
    { id:'skill', type:'seg', label:'Skill', options:['mining','woodcutting','herbalism','excavation','fishing','unarmed','archery','swords','axes','taming','acrobatics','repair','alchemy'], default:'mining' },
    { id:'level', type:'number', label:'Level', default:50, min:0, max:1000 },
  ]},
  { id:'mc_mmoshowdb', plugin:'mcmmo', name:'/mmoshowdb', tag:'OP', desc:'Show database info', kind:'schema', params:[] },
  { id:'mc_mmoupdate', plugin:'mcmmo', name:'/mmoupdate', tag:'OP', desc:'Update users from DB', kind:'schema', params:[] },
  { id:'mc_partychat', plugin:'mcmmo', name:'/partychat', tag:'PLAYER', desc:'Toggle party chat', kind:'schema', params:[] },
  { id:'mc_adminchat', plugin:'mcmmo', name:'/adminchat', tag:'OP', desc:'Toggle admin chat', kind:'schema', params:[] },
  { id:'mc_ptp', plugin:'mcmmo', name:'/ptp', tag:'PLAYER', desc:'Teleport to a party member', kind:'schema', params:[ { id:'player', type:'text', label:'Player' } ]},
  { id:'mc_mcconvert', plugin:'mcmmo', name:'/mcconvert', tag:'OP', desc:'Convert XP/database storage', kind:'schema', params:[
    { id:'kind', type:'seg', label:'Kind', options:['database','experience'], default:'database' },
    { id:'value', type:'text', label:'Value', placeholder:'mysql' },
  ]},

  // ── CoreProtect — additional ────────────────────────────────────────
  { id:'cp_consumer', plugin:'coreprotect', name:'/co consumer', tag:'OP', desc:'Pause/resume the queue consumer', kind:'schema', params:[
    { id:'state', type:'seg', label:'State', options:['pause','resume'], default:'pause' },
  ]},
  { id:'cp_help_full', plugin:'coreprotect', name:'/co help', tag:'OP', desc:'Show CoreProtect help', kind:'schema', params:[ { id:'topic', type:'text', label:'Topic', optional:true } ]},
  { id:'cp_reload', plugin:'coreprotect', name:'/co reload', tag:'OP', desc:'Reload configuration', kind:'schema', params:[] },
  { id:'cp_lookup_chat', plugin:'coreprotect', name:'/co lookup chat', tag:'OP', desc:'Look up chat history', kind:'schema', params:[
    { id:'time', type:'text', label:'Time', default:'1d', prefix:'t:' },
    { id:'user', type:'text', label:'User', optional:true, prefix:'u:' },
    { id:'action', type:'text', label:'Action', default:'chat', prefix:'a:' },
  ]},
  { id:'cp_lookup_command', plugin:'coreprotect', name:'/co lookup command', tag:'OP', desc:'Look up command history', kind:'schema', params:[
    { id:'time', type:'text', label:'Time', default:'1d', prefix:'t:' },
    { id:'user', type:'text', label:'User', optional:true, prefix:'u:' },
    { id:'action', type:'text', label:'Action', default:'command', prefix:'a:' },
  ]},
];

const UNLOCK_PRESETS = [
  { plugin:'EssentialsX', nodes:['essentials.*'] },
  { plugin:'WorldEdit',   nodes:['worldedit.*','fawe.*'] },
  { plugin:'WorldGuard',  nodes:['worldguard.*'] },
  { plugin:'LuckPerms',   nodes:['luckperms.*','group.admin'] },
  { plugin:'Multiverse',  nodes:['multiverse.*'] },
  { plugin:'mcMMO',       nodes:['mcmmo.*'] },
  { plugin:'CoreProtect', nodes:['coreprotect.*'] },
  { plugin:'Vanilla op',  nodes:['minecraft.command.*','bukkit.command.*'] },
];

function UnlockBuilder({ state, set }) {
  const player = state.player || 'Steve';
  const selected = state.plugins || UNLOCK_PRESETS.map(p => p.plugin);
  const togglePlugin = (p) => set({ plugins: selected.includes(p) ? selected.filter(x => x !== p) : [...selected, p] });
  return (
    <div className="form">
      <Field label="Player" opt="who gets the grants — typed exactly as their Minecraft username">
        <input className="input" placeholder="Steve" value={state.player || ''} onChange={(e) => set({ player: e.target.value })} />
      </Field>
      <Field label="Plugins" opt="grants are generated for each selected plugin">
        <div className="chips">
          {UNLOCK_PRESETS.map(p => (
            <button key={p.plugin} className={`chip ${selected.includes(p.plugin) ? 'active' : ''}`} onClick={() => togglePlugin(p.plugin)}>{p.plugin}</button>
          ))}
        </div>
      </Field>
      <div className="where-card">
        <b>How it works:</b> the preview pane below contains <b>every</b> command needed to fully unlock the selected plugins for <code>{player || 'Steve'}</code>. Run them all in order in the BRUH panel <b>Console</b> tab.
      </div>
    </div>
  );
}
UnlockBuilder.defaults = { player: 'Steve', plugins: UNLOCK_PRESETS.map(p => p.plugin) };
UnlockBuilder.build = (s) => {
  const player = s.player || 'Steve';
  const selected = s.plugins || UNLOCK_PRESETS.map(p => p.plugin);
  const lines = [];
  lines.push(`# Unlock everything for ${player}`);
  for (const preset of UNLOCK_PRESETS) {
    if (!selected.includes(preset.plugin)) continue;
    lines.push(`# ── ${preset.plugin} ──`);
    for (const node of preset.nodes) {
      if (node.startsWith('group.')) lines.push(`/lp user ${player} parent add ${node.slice(6)}`);
      else lines.push(`/lp user ${player} permission set ${node} true`);
    }
  }
  lines.push(`/op ${player}`);
  return lines.join('\n');
};


COMMANDS.push(...EXTRA_COMMANDS);
PLUGINS.forEach(p => { p.count = COMMANDS.filter(c => c.plugin === p.id).length; });

// ── tiles-art: inject SVG-pixel-art backgrounds onto the .tile-* CSS classes ──
(function () {
  const SIZE = 16;
  const ART = {
    grass: { pal: ['#5b8731','#4a7028','#7aa441','#8bbf52','#3e5e22','#7e5631','#6e4a2c','#8d6a44','#5a3a26','#3f2a1a'],
      art: ['0010210000031010','2010100013100100','1003101010000310','0210101031010030','4544444444444444','6587578658786586','5675866556765886','6856787866586758','5876586585786658','6757586785867866','8675856686588958','6589586985788698','5678586558786958','6789586588975659','5687589586786958','8676586785986759']},
    stone: { pal: ['#7a7a7a','#6e6e6e','#909090','#5e5e5e','#a0a0a0'],
      art: ['0102100200310120','2001031010030100','0310010030100201','1002013010301020','0030102001030140','4010030120031020','0103010403010032','3010140103014020','0140030140030140','1030120030100201','0103040120030140','3010401030140020','0030120030140030','1402003010401020','0030140020031040','2010030140030120']},
    cobble: { pal: ['#6e6e6e','#888888','#5a5a5a','#a0a0a0','#4a4a4a'],
      art: ['0220411111304222','0321141133003122','4031440003313041','4023111111324403','2204411304300011','4042130444402131','0030013333333013','3013004041103040','4413301010044003','0301341111114301','4400414301430440','0103104330004103','3411111104441310','0041040331303400','4331303441044130','3030141033041040']},
    planks: { pal: ['#9b7045','#7e5631','#b88758','#5e3f22','#a06d3e'],
      art: ['0204020402040204','2020202020202020','4040404040404040','0202020202020202','3322332233223322','0204020402040204','2020202020202020','4040404040404040','0202020202020202','3322332233223322','0204020402040204','2020202020202020','4040404040404040','0202020202020202','3322332233223322','0204020402040204']},
    log_side: { pal: ['#5b3d20','#3a2614','#7d5a36','#4a2f18'],
      art: ['1010101010101010','0303030303030303','2323232323232323','0101010101010101','3030303030303030','1212121212121212','2222222222222222','0303030303030303','1010101010101010','3232323232323232','0101010101010101','2020202020202020','3131313131313131','0202020202020202','3030303030303030','1212121212121212']},
    leaves: { pal: ['#3a7a3a','#2a5a2a','#4d9a4d','#1a3a1a','#5e7e2a'],
      art: ['0304032003040320','2010300120103001','0204032003040320','4010300140103001','0304032003040320','2014300120143001','0304032003040320','1010300110103001','0204032003040420','4010300140103001','0304032003040320','2010300120103001','0304042003040320','4014300140143001','0304032003040320','2010300120103001']},
    diamond: { pal: ['#7a7a7a','#6e6e6e','#888888','#41dadd','#27a4a8','#a4f4f6'],
      art: ['0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010','0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010']},
    gold: { pal: ['#7a7a7a','#6e6e6e','#888888','#f7c948','#c39526','#fde490'],
      art: ['0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010','0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010']},
    iron: { pal: ['#7a7a7a','#6e6e6e','#888888','#dcd0bb','#a89478','#f0e8d0'],
      art: ['0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010','0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010']},
    coal: { pal: ['#7a7a7a','#6e6e6e','#888888','#1a1a1a','#0a0a0a','#3a3a3a'],
      art: ['0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010','0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010']},
    redstone: { pal: ['#7a7a7a','#6e6e6e','#888888','#d63027','#7a1a13','#ff5050'],
      art: ['0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010','0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010']},
    lapis: { pal: ['#7a7a7a','#6e6e6e','#888888','#2a4ab8','#1a2e6e','#5a7ee0'],
      art: ['0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010','0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010']},
    emerald: { pal: ['#7a7a7a','#6e6e6e','#888888','#2ec27e','#1a8050','#7af0b0'],
      art: ['0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010','0102001001020010','0010010100100201','0034400000034400','0345400000345400','0354500000354500','0044400000044400','0010010100100201','0102001001020010']},
    obsidian: { pal: ['#1a0e2e','#0a0418','#3a2858','#5a4488','#241640'],
      art: ['4040404040404040','0102010301020103','4040404040404040','0103010201030102','4040404040404040','0102010301020103','4040404040404040','0103010201030102','4040404040404040','0102010301020103','4040404040404040','0103010201030102','4040404040404040','0102010301020103','4040404040404040','0103010201030102']},
    tnt: { pal: ['#c33b2a','#7a1a13','#1a1a1a','#f0f0f0','#e0e0e0','#7a3a2a'],
      art: ['5050505050505050','0101010101010101','5151515151515151','0101010101010101','3424334423344233','4233422342233442','3344233423344233','4233442334423344','3344233442334423','4234423344233442','0101010101010101','5151515151515151','0101010101010101','5050505050505050','2222222222222222','2020202020202020']},
    water: { pal: ['#3d7ad8','#2a5fc0','#5a98e0','#1d4a9d'],
      art: ['0202020202020202','2020202020202020','0303030303030303','3030303030303030','0101010101010101','1010101010101010','3131313131313131','1313131313131313','0202020202020202','2020202020202020','0303030303030303','3030303030303030','0101010101010101','1010101010101010','3131313131313131','1313131313131313']},
    lava: { pal: ['#ff7a20','#d04a1a','#ffaa40','#a02a08','#ffd060'],
      art: ['2020202020202020','0202020202020202','0404040404040404','4040404040404040','1010101010101010','0101010101010101','3131313131313131','1313131313131313','2020202020202020','0202020202020202','0404040404040404','4040404040404040','1010101010101010','0101010101010101','3131313131313131','1313131313131313']},
    netherrack: { pal: ['#7a3a3a','#5a2828','#9a4a4a','#3a1818','#b86060'],
      art: Array.from({length:16}, () => { let r=''; for(let i=0;i<16;i++) r += '0102010320401030'[i]; return r; })},
    sand: { pal: ['#dcc99a','#c4b07a','#eedeb0','#a89868'],
      art: Array.from({length:16}, () => { let row=''; for(let i=0;i<16;i++) row += '012'[Math.floor(Math.random()*3)]; return row.split('').map((c,j)=>(j%5===2&&Math.random()<.2)?'3':c).join(''); })},
    dirt: { pal: ['#8a5e36','#6e4a2c','#a07b4f','#5a3a22','#4a2e1a'],
      art: Array.from({length:16}, () => { let row=''; for(let i=0;i<16;i++) row += '02013021304120'[Math.floor((i*7+Math.random()*5)%14)] || '0'; return row; })},
  };

  const MOB_ART = {
    zombie: { pal: ['#5a8a3a','#3a6a2a','#6f9a4a','#1a1a1a','#000000','#4a7a2a'],
      art: ['0101010101010101','1212121212121212','0125012501250125','5212525121525212','5125512525125251','5252525252525252','5212344243421252','5125344243431525','5252343434343252','5212525252525212','5125000000000125','5252333333333252','5212525252525212','5125525252525125','0202020202020202','2020202020202020']},
    creeper: { pal: ['#4a9a4a','#2a6a2a','#6abe5a','#0a0a0a','#1a1a1a','#3a8a3a'],
      art: ['0121012101210121','1010101010101010','0151015101510151','5050505050505050','0530353053053530','5300353553303355','5300353553303355','0530355553035530','5050355555550505','0505353553530505','5050353553050505','0505350005305050','5050355555550505','0505353333530505','5050505050505050','0205020502050205']},
    skeleton: { pal: ['#c4c4c4','#888888','#e0e0e0','#1a1a1a','#000000'],
      art: ['0202020202020202','2020202020202020','0252025202520252','2525252525252525','5234243424342542','5343434343434352','5252525252525252','5234243424342542','5252525252525252','5252525252525252','5234343434343452','5343434343434352','5252525252525252','5234343434343452','0202020202020202','2020202020202020']},
    pig: { pal: ['#f0a8a8','#d28080','#fcc4c4','#1a1a1a','#7a4a4a'],
      art: ['0212121212121212','1212012121012121','0102525252525210','2125252525252521','0252525252525250','2525233332525252','5252233332525252','5252333333525252','5252333333525252','5252233332525252','5252523252525252','5252525252525252','5232525252525232','5325252525252532','0202020202020202','2020202020202020']},
    cow: { pal: ['#3a2614','#1a1010','#f0e8d8','#5a3a20','#000000'],
      art: ['0303030303030303','3232003232323200','0223230322323202','2232023232323230','2323003232323202','3232323243432323','2323230434343232','3232323434343223','2323230434343232','3232323243432223','2323232323232323','3030323232323030','0303030303030303','3030303030303030','0101010101010101','1010101010101010']},
    sheep: { pal: ['#e8e8d8','#c8c8b8','#fafaf0','#1a1a1a','#f0a8a8'],
      art: ['1010101010101010','0202020202020202','1020102010201020','2424242424242424','4242424242424242','4232323232323242','4322323232322342','4232323232323242','4322323232322342','4232323232323242','4322323232322342','4232323232323242','4242424242424242','0101010101010101','1010101010101010','0202020202020202']},
    spider: { pal: ['#3a2a2a','#1a1010','#5a3a3a','#c33b2a','#000000'],
      art: ['4001010101010104','0414141414141440','1424242424242414','4242242424222424','2422230003322242','4222303003222423','2423030330322242','4242333003324242','2422303330222423','4222330332244242','2424242424242424','4202020202020242','0420202020202024','2024020024002022','0440002400404400','4004400440040040']},
    enderman: { pal: ['#1a1a1a','#0a0a0a','#3a3a3a','#c39df0','#5e2c8a','#1010ff'],
      art: ['1010101010101010','0202020202020202','1020102010201020','0202020202020202','0202320323230232','2032030003020320','0203030003030203','2030330003302030','0203030003030203','2030303003030203','0202020202020203','2020203232320232','0202020202020202','2020202020202020','0202020202020202','2020202020202020']},
    villager: { pal: ['#6a4a2a','#3a2a14','#c39d6a','#a07d4a','#1a1a1a','#5a3a20'],
      art: ['0101010101010101','1212121212121212','0252025202520252','2525252525252525','5232323232323252','5232323232323252','5232234343322352','5223443003234423','5232444444443252','5252343333343252','5232234433322352','5232323232323252','0101010101010101','1212121212121212','0202020202020202','2020202020202020']},
    blaze: { pal: ['#e08a1a','#a85a08','#f7c948','#fde280','#3a1a08'],
      art: ['0404040404040404','0040040040040040','4001010101010104','0140404040404014','0404020202020404','4040223322320404','0402233333232040','4040223432232040','0402233333322404','4040223232220404','0404020202024040','4040404040404040','0040040040040040','4001010101010104','0040040040040040','0404040404040404']},
    pillager: { pal: ['#5e6e7e','#3a4a5a','#c39d6a','#1a1a1a','#7a8e9a'],
      art: ['0101010101010101','1212121212121212','0242024202420242','2424242424242424','4232233223232442','4232300033323342','4233300033333242','4232300033323342','4232323232323242','4232333333333342','4232300033303342','4232323232323242','0101010101010101','1212121212121212','0202020202020202','2020202020202020']},
    axolotl: { pal: ['#f0a8c8','#d488a8','#fcc4dc','#1a1a1a','#7a4a5a'],
      art: ['0212121212121212','1202020202020202','2020012420010212','0212301243002121','2424242424242424','0202024004020202','4040020003020404','4044200000044040','4040000000004040','4040002424204040','4044020242420440','4040020242020404','4040040440042040','0404404404404040','4040040040440404','0202020202020202']},
  };

  function makeSvg(def) {
    if (!def || !def.art) return null;
    const rows = def.art.filter(r => r.length === SIZE);
    if (rows.length !== SIZE) return null;
    let rects = '';
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const c = rows[y][x];
        if (c === '_' || c === ' ') continue;
        const idx = c >= '0' && c <= '9' ? +c : c.charCodeAt(0) - 87;
        const fill = def.pal[idx];
        if (!fill) continue;
        rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`;
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" shape-rendering="crispEdges">${rects}</svg>`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  }

  const ALIASES = { grass:'tile-grass', dirt:'tile-dirt', stone:'tile-stone', cobble:'tile-cobble', planks:'tile-planks', sand:'tile-sand', log_side:'tile-log-side', leaves:'tile-leaves', diamond:'tile-diamond', gold:'tile-gold', iron:'tile-iron', coal:'tile-coal', redstone:'tile-redstone', lapis:'tile-lapis', emerald:'tile-emerald', obsidian:'tile-obsidian', netherrack:'tile-netherrack', tnt:'tile-tnt', water:'tile-water', lava:'tile-lava' };
  const MOB_ALIASES = { zombie:'tile-zombie', creeper:'tile-creeper', skeleton:'tile-skeleton', pig:'tile-pig', cow:'tile-cow', sheep:'tile-sheep', spider:'tile-spider', enderman:'tile-enderman', villager:'tile-villager', blaze:'tile-blaze', pillager:'tile-pillager', axolotl:'tile-axolotl' };

  let css = `
    .tile{ image-rendering: pixelated; image-rendering: crisp-edges; background-size: 100% 100% !important; background-repeat: no-repeat !important; }
    .tile::before, .tile::after{ display: none !important; }
    [data-tile-style="voxel"] .tile{ box-shadow: inset 2px 2px 0 rgba(255,255,255,.10), inset -2px -2px 0 rgba(0,0,0,.30), 0 1px 0 rgba(0,0,0,.4) !important; border-radius: 2px !important; }
    [data-tile-style="swatch"] .tile{ box-shadow: inset 0 0 0 1px rgba(0,0,0,.4) !important; border-radius: 4px !important; }
  `;
  for (const [key, cls] of Object.entries(ALIASES)) { const url = makeSvg(ART[key]); if (!url) continue; css += `.${cls}{ background-image: ${url} !important; background-color: transparent !important; }\n`; }
  for (const [key, cls] of Object.entries(MOB_ALIASES)) { const url = makeSvg(MOB_ART[key]); if (!url) continue; css += `.${cls}{ background-image: ${url} !important; background-color: transparent !important; }\n`; }

  const WOOLS = { 'tile-wool-white':'#e8e8e8','tile-wool-red':'#c33b2a','tile-wool-blue':'#3d6cc7','tile-wool-yellow':'#f7c948','tile-wool-green':'#4a8a3a','tile-wool-orange':'#e07a2a','tile-wool-purple':'#7a3a9a','tile-wool-black':'#2a2a2a' };
  for (const [cls, color] of Object.entries(WOOLS)) {
    let rects = '';
    for (let y=0;y<16;y++) for (let x=0;x<16;x++) {
      const noise = ((x*31 + y*17 + (x^y)*3) & 7);
      const f = (noise === 0 || noise === 7) ? color + 'cc' : color;
      rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${f}"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect width="16" height="16" fill="${color}"/>${rects}</svg>`;
    css += `.${cls}{ background-image: url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") !important; background-color: transparent !important; }\n`;
  }

  const style = document.createElement('style');
  style.id = 'pixel-tile-overrides';
  style.textContent = css;
  document.head.appendChild(style);
})();

// ── App ─────────────────────────────────────────────────────────────

function App() {
  const [activePlugin, setActivePlugin] = useState('vanilla');
  const [activeCmdId, setActiveCmdId] = useState('give');
  const [search, setSearch] = useState('');

  const visibleCmds = useMemo(() =>
    COMMANDS.filter(c => {
      if (activePlugin && c.plugin !== activePlugin) return false;
      if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.desc.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    }), [activePlugin, search]);

  const activeCmd = COMMANDS.find(c => c.id === activeCmdId) || COMMANDS[0];
  const plugin = PLUGINS.find(p => p.id === activeCmd.plugin);

  const [stateCache, setStateCache] = useState({});
  const cmdState = stateCache[activeCmd.id] || getDefaults(activeCmd);
  const setCmdState = (patch) => setStateCache({ ...stateCache, [activeCmd.id]: { ...cmdState, ...patch } });

  const built = buildCommand(activeCmd, cmdState);

  const [toast, setToast] = useState({ on: false, msg: '' });
  const [history, setHistory] = useState([]);
  const toastTimer = useRef(null);

  const flashToast = (msg) => {
    setToast({ on: true, msg });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast({ on: false, msg }), 1800);
  };

  const copyCommand = async (command) => {
    try {
      await navigator.clipboard.writeText(command);
    } catch (e) {
      flashToast('The browser blocked copying. Select the command and copy it by hand.');
      return;
    }
    setHistory([command, ...history.filter((h) => h !== command)].slice(0, 7));
    flashToast('Copied to clipboard');
  };

  const Builder = useMemo(() => {
    const B = getBuilder(activeCmd);
    if (B) return (props) => <B {...props} />;
    if (activeCmd.kind === 'simple') return (props) => <SimpleBuilder {...props} def={activeCmd} />;
    if (activeCmd.kind === 'schema') return (props) => <SchemaBuilder {...props} def={activeCmd} />;
    if (activeCmd.kind === 'unlock') return (props) => <UnlockBuilder {...props} />;
    return () => <div style={{ color: 'var(--ink-3)' }}>No builder yet.</div>;
  }, [activeCmd]);

  const totalCmds = COMMANDS.length;
  const totalRegistry = BLOCKS.length + ITEMS.length + MOBS.length;

  return (
    <div className="app">
      <TopBar totalCmds={totalCmds} totalPlugins={PLUGINS.length} totalRegistry={totalRegistry} />
      <main className="main">
        <Sidebar
          activePlugin={activePlugin}
          setActivePlugin={(id) => { setActivePlugin(id); const first = COMMANDS.find(c => c.plugin === id); if (first) setActiveCmdId(first.id); }}
          activeCmdId={activeCmdId}
          setActiveCmdId={setActiveCmdId}
          visibleCmds={visibleCmds}
          search={search}
          setSearch={setSearch}
        />
        <div className="pane">
          <div className="builder">
            <CommandHeader cmd={activeCmd} plugin={plugin} />
            <Builder state={cmdState} set={setCmdState} />
          </div>
        </div>
        <PreviewPane built={built} history={history} setHistory={setHistory} onCopy={copyCommand} />
      </main>
      <Toast on={toast.on} msg={toast.msg} />
    </div>
  );
}

function TopBar({ totalCmds, totalPlugins, totalRegistry }) {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark">B</div>
        <div className="brand-name"><b>BRUH</b> Automation</div>
        <div className="brand-sep" />
        <div className="brand-sub">Command Builder</div>
      </div>
      <nav className="topnav">
        <a href="/bruh-minecraft/">Add-on</a>
        <a href="/bruh-minecraft/reference/">Reference</a>
        <a href="#" className="active">Commands</a>
        <a href="https://github.com/bruhautomation/BRUH-HA-Apps" target="_blank" rel="noopener">GitHub</a>
      </nav>
      <div className="stats">
        <span><b>{totalCmds}</b> commands</span>
        <span><b>{totalPlugins}</b> plugins</span>
        <span><b>{totalRegistry}</b> registry</span>
      </div>
    </header>
  );
}

function Sidebar({ activePlugin, setActivePlugin, activeCmdId, setActiveCmdId, visibleCmds, search, setSearch }) {
  return (
    <div className="pane">
      <div className="pane-hd">Plugins <span className="count">{PLUGINS.length}</span></div>
      <div className="sidebar-search">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/></svg>
        <input aria-label="Search commands" placeholder="Search commands…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="pane-body">
        <div className="plugin-group">
          {PLUGINS.map(p => (
            <button type="button" key={p.id} aria-pressed={activePlugin === p.id} className={`plugin ${activePlugin === p.id ? 'active' : ''}`} onClick={() => setActivePlugin(p.id)} style={{ '--plugin-color': p.color }}>
              <span className="dot" />
              <span className="pname">{p.name}</span>
              <span className="pcount">{p.count}</span>
            </button>
          ))}
        </div>
        <div className="plugin-group">
          <h2>Commands · {PLUGINS.find(p => p.id === activePlugin)?.name}</h2>
          <div className="cmd-list">
            {visibleCmds.map(c => {
              const slashClass = c.name.startsWith('//') ? 'we' : c.plugin === 'essentials' ? 'ess' : 'slash';
              const slashLen = c.name.startsWith('//') ? 2 : 1;
              return (
                <button type="button" key={c.id} aria-pressed={activeCmdId === c.id} className={`cmd ${activeCmdId === c.id ? 'active' : ''}`} onClick={() => setActiveCmdId(c.id)}>
                  <div className="col">
                    <div className="cmd-name">
                      <span className={slashClass}>{c.name.slice(0, slashLen)}</span>
                      {c.name.slice(slashLen)}
                    </div>
                    <div className="cmd-desc">{c.desc}</div>
                  </div>
                  <span className="cmd-tag">{c.tag}</span>
                </button>
              );
            })}
            {visibleCmds.length === 0 && (
              <div style={{ padding: 16, fontSize: 12, color: 'var(--ink-4)' }}>No commands match.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CommandHeader({ cmd, plugin }) {
  const slashLen = cmd.name.startsWith('//') ? 2 : 1;
  return (
    <div className="cmd-title">
      <div className="icon">{cmd.name.slice(0, slashLen)}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1>
          <span className="slash">{cmd.name.slice(0, slashLen)}</span>
          {cmd.name.slice(slashLen)}
        </h1>
        <p>{cmd.desc}. {longDesc(cmd.id)}</p>
      </div>
      <div className="cmd-meta">
        <span className={`tag ${cmd.tag === 'OP' ? 'op' : cmd.tag === 'WE' ? 'we' : cmd.tag === 'ESS' ? 'ess' : ''}`}>{plugin?.name}</span>
        <span className="tag op">Requires OP</span>
      </div>
    </div>
  );
}

function longDesc(id) {
  const m = {
    give: 'Grants the target player a stack of items, optionally with components for enchantments, lore, or a name.',
    summon: 'Spawns an entity at the chosen position with optional NBT for naming, scaling, or attributes.',
    tp: 'Teleports one or more entities to a position or another entity. Use ~ for relative or ^ for local axes.',
    effect: 'Applies or clears a status effect. Duration is in seconds; amplifier 0 = level I.',
    weather: 'Sets the weather for the current dimension. Duration is optional.',
    time: 'Sets, adds to, or queries the world time. 24,000 ticks make one in-game day.',
    tellraw: 'Sends formatted JSON text to a player or every player. Build colored, bold, italic segments below.',
    we_set: 'Fills your selection cuboid with a single block or weighted multi-block pattern.',
    we_replace: 'Replaces matching blocks within your selection with the destination pattern.',
    gamemode: 'Switches a player between Survival, Creative, Adventure, or Spectator mode.',
    kill: 'Kills entities matching the selector. Use predicates to target carefully.',
    fill: 'Fills a cuboid between two corners with a block, with several modes for handling existing blocks.',
  };
  return m[id] || '';
}

function PreviewPane({ built, history, setHistory, onCopy }) {
  return (
    <div className="pane preview-pane">
      <div className="pane-hd">Live Preview <span className="count">RCON · Console · Block</span></div>
      <div className="preview-body">
        <div className="preview-card">
          <div className="preview-card-hd">
            <div className="lights"><span /><span /><span /></div>
            <span>console</span>
            <span style={{ marginLeft: 'auto', color: 'var(--ink-4)', fontFamily: 'var(--font-mono)' }}>{built.length} chars</span>
          </div>
          <div className="preview-cmd">
            {built.includes('\n')
              ? built.split('\n').map((line, i) => (
                  <div key={i} style={line.startsWith('#') ? { color: 'var(--ink-4)', fontStyle: 'italic' } : {}}>
                    {line.startsWith('#') ? line : tokenize(line)}
                  </div>
                ))
              : tokenize(built)}
          </div>
          <div className="preview-actions">
            <button className="btn btn-primary" onClick={() => onCopy(built)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              Copy command
            </button>
          </div>
        </div>
        <div className="preview-section">
          <h2>Copied {history.length > 0 && <button type="button" className="clear" onClick={() => setHistory([])}>Clear</button>}</h2>
          {history.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--ink-4)', padding: 12, textAlign: 'center', border: '1px dashed var(--line-soft)', borderRadius: 8 }}>Commands you copy appear here.</div>
          ) : history.map((h, i) => (
            <button type="button" key={i} className="history-item" title="Copy again" onClick={() => onCopy(h)}>
              <span className="row1">{h}</span>
            </button>
          ))}
        </div>
        <div className="preview-section">
          <h2>Where to run</h2>
          <div className="where-card">
            <ul>
              <li>BRUH panel <b>Console</b> tab</li>
              <li>RCON via <code>bruh_minecraft.rcon_command</code></li>
              <li>Command block (paste without leading <code>/</code>)</li>
              <li>In-game, as an operator (<b>Make operator</b> on the panel's <b>Players</b> tab)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
