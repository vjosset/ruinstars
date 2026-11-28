---
title: "Dungeon Mode - Part 1"
date: "2026-11-28 12:00"
description: "Designing print-at-home dungeon tiles"
tags: ["game design", "tabletop tools", "print at home", "dungeon mode"]
coverImage: "/blog/images/dungeon_part1_01.jpg"
---

I love a good dungeon dive. Exploring, weighing options, pushing your luck: go for more loot or try to escape and live to fight another day?

Drawing inspiration from classics like Space Hulk, Space Crusade, Blackstone Fortress, Gears of War, Heroquest and the like, I'm working on a solid dungeon mode for Ruinstars.

This is part 1 of how I'm approaching the design, from preparing tiles to making layout choices to designing the rules.

The three main parts to a good dungeon mode:

- The rooms/tiles
- The dungeon layout
- The rules

## Goals

I want dungeon mode to:

- Reward exploration and risk-taking
- Fit seamlessly into the existing rules for campaigns and missions
- Keep our short (30-45 min) game time
- Be replayable
- Self-service/print-at-home - Let Players print their own tiles instead of having to buy terrain

## Designing the Tiles

I can't draw to save my life, so I looked around for options that would allow me to generate immersive tiles without having to rely on my non-existent art skills.
Looking into how video games build textures, I ran across CC0 resources that provide texture packs that include relief (normal maps etc.): [ambientCG](https://ambientcg.com/) and [3DTextures](https://3dtextures.me). These texture packs have everything needed to build a texture, which I wanted to use in [Tiled](https://www.mapeditor.org/) to build our rooms/tiles.

So I wrote a Python script that takes these texture packs, resizes them to the intended image resolution for Tiled (640px/2"), and bakes in the relief and height maps with a fixed light source, ending up with semi-realistic textures that fit really well for our tiles.

![Tiled Room Example](/blog/images/dungeon_part1_04.jpg)
_Desigining the room tiles in Tiled_

## Dungeon Layout

For the actual dungeons, I wanted procedurally-generated layouts that were tight (i.e. no gaps between tiles/rooms) so they could be played on smaller tables.
But one important decision was wether to have the route be linear (single path from start to end), or branching (multiple routes). Both have advantages and drawbacks, but I'm leaning toward branching layouts to give Players more choice in how they approach each dive.

![Generated Dungeon](/blog/images/dungeon_part1_01.jpg)
_The Python-generated dungeon layout from the rooms I built in Tiled_

![Playtest Dungeon](/blog/images/dungeon_part1_02.jpg)
_The quick-and-dirty dungeon tiles I cut for playtesting_

### Rooms and Tiles

Tiles will be designed for grid play instead of freeform/inches. The rules already support this, and it makes movement easier, accelerating gameplay.
So each room will be split into 40mm squares.

For branching dungeons, each room will have 2-4 connectors to adjacent rooms (N, S, E, W).
For linear dungeons, each room must have exactly 2 connectors.

To break the monotony, I planned the following rooms:

- Small rooms - 5"x5"
  - 3x3 Squares
  - Can fit 2 of these on a single A4 or US Letter page for print-at-home
- Medium rooms - 5"x10"
  - 3x6 Squares
  - 1-2 medium rooms per dungeon
  - Can fit 1 of these on a single A4 or US Letter page for print-at-home
- Large rooms - 10"x10"
  - 6x6 Squares
  - 1 large room per dungeon
  - These will be the "main" or goal rooms where the primary Objective will be placed
  - For printing, these have to be split onto two pages (5"x10")

## Game Rules

### What should it play like?

- Half-Squads (50GP)
  - Given the tight quarters inherent in such a play style, I didn't want Players to have to juggle 10 Units on the board getting in each other's way
- Objective-driven gameplay
  - Must complete a core/primary Objective, with secondary goals to give an opportunity for "push your luck"
- Reuse PVE Squads and their spawn tables

### Draft Rules

This is the shorthand draft of the rules I used for playtesting:

- Roll for one of four main Objectives:
  - Control: Control one marker for 3 turns
  - Map: Activate three distinct markers
  - Supply: Pick up three markers and carry them to the end
  - Nest: A challenging battle - Destroy the main spawn point (ARM 4 HIT 6) + 2 secondaries (ARM 4 HIT 3)
- Roll the dungeon
  - Total size is 2'x2', and includes exactly 1 large room and 1-2 medium rooms
- Place the markers
  - One primary Objective marker (face up) + 7 other markers face-down. These are revealed as the Squad progresses through the dungeon.
- Deploy the Squad
- Run the dungeon and get to the end
  - At the end of each turn, select one random revealed spawn marker and roll to spawn more enemies, adding the current Alert Leve to the roll.

### Markers

Besides the primary Objective marker, the following are placed face-down in the dungeon, alternating rooms:

- 3 Spawn markers
  - These spawn enemies when revealed and can spawn more at the end of each Turn
- 3 Loot markers
  - These are bonuses - Each looted marker gives +1 MP if the Player Squad gets to the end fo the dungeon and extracts
- 1 "Dud"/empty marker
  - A false signal

The markers are shuffled face-down and placed on the board.

When a Player Unit gets line of sight on a face-down marker, flip it over to reveal what kind it is. If it's a Spawn marker, roll on the Threat Level table and spawn those enemies adjacent to it.

### Alert Level

Alert Level is a new mechanism that drives pressure on the Player Squad. As they progress through the dungeon and work toward their Objective, enemy forces increase in strength. The Alert Level is a modifier for spawn rolls and has its own rules for each primary Objective type on how it increases.

## What's Next?

TONS of playtesting, getting my tiles printed and glued to chipboard or small wood boards, and writing and publishing the rules supplement for dungeon mode.

As always, any and all feedback is appreciated. What do you like in your dungeon dives? What strikes you in what I have so far? Reach out and let me know!
