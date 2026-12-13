---
title: "Dec 2026 Balance Updates"
date: "2026-12-13 12:00"
description: "Better weapon prices, and new weapons for the Relict Wardens"
tags: ["game design", "balance"]
coverImage: "/img/squadTypes/REL.webp"
---

In the [October update](/blog/balance-updates-202610), every Weapon got a price built from the same formula: its `ATT`, plus or minus its specials. This time I checked the formula itself: is each special actually worth what it costs?

## The Problem

I compared the average damage of every Weapon against its GP cost. Most of them held up, but a few specials didn't:

- **Relentless** (`RLT`) cost 2 GP, but adds less damage than `+1 ATT`, which costs 1 GP
- **Spread** (`SPR`) cost the same as Chain Reaction, but splits your attack dice between targets instead of hitting each one with the full roll
- **Limited Ammo** (`LIM`) only took 1 GP off a Weapon you can fire once per Mission
- **Autohit** (`AUT`) helps Units with a low `SKL`, but was only available on Units that already shoot well. An automatic hit can't be a Critical Strike, so they were paying for almost nothing.

This meant that some Weapons were never worth taking, because another option on the same Unit was better for the same price or less.

I also noticed that the [Relict Wardens](/squadTypes/REL) had very few Weapons to choose from compared to other squads.

## The Solution

The specials now have these prices:

- **Relentless:** 2 GP to 1 GP
- **Spread:** 1 GP to 0 GP
- **Limited Ammo:** takes 2 GP off instead of 1 GP
- **Autohit:** still 1 GP, but the Weapons that had it now have something more useful

Where a new price wasn't enough to make a Weapon worth taking, I changed its stats instead.

## Changes by Squad Type

### [Relict Wardens](/squadTypes/REL)

The Wardens get four new Weapons:

- **Arc Projector\*** (Ranged, `ATT 3 - CHR1`, 4 GP): Secundus and Sentinel. This is the squad's first Ranged Weapon that can hit more than one target.
- **Shard Pistol** (Ranged, `ATT 3 - RNG6"`, 2 GP): Assassin
- **Stasis Glaive\*** (Melee, `ATT 3 - STN`, 3 GP): Prime Revenant, Secundus, and Sentinel
- **Twin Shards** (Melee, `ATT 2 - 2MC`, 3 GP): Assassin

The Assassin now has a real choice to make: stay back with the Disintegrator, or get in close with the Shard Pistol and Twin Shards.

Their existing Weapons were also updated:

- Phase Blade: 4 GP to 3 GP
- Nanobot Swarm: `ATT 3` to `ATT 4`, still 2 GP
- Carbine: Autohit 1 replaced by Accurate 1, still 4 GP
- Disintegrator: Autohit 1 replaced by Accurate 1, still 4 GP
- Blaster: now also available to the Secundus

### [Claimant Warband](/squadTypes/CWB)

- Ion Rifle: 4 GP to 3 GP
- Hi-Beam Ion Rifle: 5 GP to 4 GP
- Pistol: 3 GP to 2 GP
- Knucks\*: 4 GP to 3 GP
- Blaster: `ATT 2` with Autohit 1 to `ATT 3` with no specials, still 3 GP. It now has the same stats as the Relict Wardens' Blaster.

### [Despoilers](/squadTypes/DES)

- Cleaver: 3 GP to 2 GP
- Chaingun\*: 4 GP to 3 GP
- Scorcher: range from 4" to 6", still 2 GP

### [Interdictors](/squadTypes/INT)

- Chainblade: 6 GP to 5 GP
- Destroyer HMG\*: 4 GP to 3 GP
- Rocket Launcher\*: `ATT 2` to `ATT 3`, 2 GP to 3 GP. An explosive should hit harder than that.

### [Krumpfists](/squadTypes/KF)

- Machete: 4 GP to 3 GP
- Thudda: 5 GP to 4 GP

### [Hunter Killers](/squadTypes/HK)

- Toxin Gland: 2 GP to 1 GP
- Barbed Tailwhip: range from 4" to 6", still 4 GP

### [Silent Choir](/squadTypes/SCH)

- Dark Shard\*: 2 GP to 1 GP

### [Custom](/squadTypes/CUS)

- Heavy Rifle: gains Heavy (`HVY`), 4 GP to 3 GP
- Auto Rifle: 5 GP to 4 GP
- Paired Blades: gains `2MC`, 3 GP to 4 GP

### No Changes

The [Drone Pod](/squadTypes/DRN) and [Praxium Corps](/squadTypes/PRX) have fixed loadouts, so their Weapons are included in the Unit's price.

## Squad Type Pages

I also fixed a bug that showed the wrong stats for some Weapons. If one Unit had an upgrade for its Weapon, that upgrade could also show up on the same Weapon for other Units. For example, the Interdictors' Combat Knife was listed with `ATT 3` and Brutal 1 instead of `ATT 2`.

If a Weapon looked stronger than it should on a squad type page or in your own squad, that's why. The stats are now correct everywhere.

## Your Squads

Almost all of these price changes are reductions, so you may find yourself with a few GP to spend. The exceptions are the Interdictors' Rocket Launcher\* and the Custom squad's Paired Blades, which each cost 1 GP more.

The default squads have been updated too, and every one of them adds up to exactly 100 GP again.

---

These updates are live now in the app and on the faction pages. As always, the [rules](/rules) are free, the squads are yours to build, and any feedback helps.
