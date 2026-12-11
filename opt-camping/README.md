# OPT Camping v0.0.9
2D top-view chunk-world prototype. Open index.html through a static web server. No backend/dependencies. Controls: WASD/arrows, Shift run, Space guard, E gather, M map; touch buttons. 16x16 deterministic chunks, LRU max 96 (24,576 tiles), only visible tiles drawn. Water requires a crafted boat (8 wood; gather 2 per tree). Sea speed 16 blocks/sec (v0.0.3). Wood, loose stone, berries respawn after 60s; ore veins are finite. All five islands use temporary 128x128 maximum footprint; four outer islands have distinct biomes and puzzle shrines. Coordinates follow user decisions. Core at (0,0) is only a neutral marker, not final art. Main camp, story opening, core insertion/return, combat damage, dagger dodge, civilization and respawn not implemented in this prototype. HP and food healing wired, no damage source yet. Local storage only. Node regression: node opt-camping/world.test.cjs. Browser/device tests still needed.

v0.0.2: persistent starter tent at island center, new players spawn immediately in front (existing saves preserved). Dark/Light UI themes persist separately. Analog circular joystick supports all directions and independent action buttons; keyboard unchanged. Test: node opt-camping/controls.test.cjs. Real Safari touch testing pending.


v0.0.3: original transparent canvas sprites for player (four directions and walking frames), tent, tree, stone, berry bush and sailboat. Cached sprite canvases, depth sorting, no external image downloads. Sailing speed 165 → 16 blocks/sec. Existing positions, inventory, terrain and theme saved unchanged. Tests: node opt-camping/art.test.cjs. Actual device rendering pending.


v0.0.4: four biome islands with distinct terrain palettes and shrines; fleet desert/copper, lital ice/iron, greply jungle/gold, ubol purple/amethyst. Starter island copper added without altering existing natural-node locations. Pickaxe costs 3 wood + 2 loose stones; ore requires it, permanent mined coordinate records persist separately from renewable nodes. F / mining button targets ore only. Four provisional puzzle questions give named crystals once; core activation/return and camp are intentionally not implemented. No change to sailing speed or world coordinates. Run node opt-camping/mining.test.cjs. Browser/phone not tested.


v0.0.5: portable furnace menu, 8 stone to build; 1 copper ore + 1 wood -> 1 copper ingot in 3 seconds, one persistent job, completes on return. 3 ingots + 2 wood -> automatically equipped copper pickaxe, keeps previous stone pickaxe flag. Ore gathering cooldown 850ms stone vs 350ms copper, no new tier gates. Old saves preserved. Test node opt-camping/forge.test.cjs. Actual phone/browser pending.


v0.0.6: coal ore on all five islands, added only to previously empty terrain slots. Stone or copper pickaxe required, finite deposits, saved inventory. Smelt copper using either 1 wood or 1 coal per ore, both 3 seconds. Separate fuel buttons, one shared persistent job; old saves and in-flight jobs preserved. Test node opt-camping/forge.test.cjs. Actual phone/browser pending.


v0.0.7: copper island (350,-1000) only copper/coal; empty island (700,-1000) resident speaks on entry, map reward unlocks iron island (1050,-1000) with iron/coal and invalidates chunk cache. Map unlock persists; local/global maps. Legacy iron ore on Lital replaced by coal to gate new iron mining; existing inventories retained. Coal + 2 copper ore yields 2 ingots; wood + 1 copper ore yields 1; iron + coal only yields 1 iron ingot; all 3 seconds, shared job with migration. Test node opt-camping/forge.test.cjs. Actual browser/phone pending.


v0.0.8: placed workbench (5 wood), furnace (8 stone; crafted at installed bench), cauldron (4 iron ingots; crafted at bench), one each; automatically placed on a free nearby land tile, shown in world. Craft/use within 3.5 blocks, old portable furnaces migrate as unplaced items, old running jobs finish. Iron requires copper tier or higher, gold iron tier; iron pick 3 iron ingots + 2 wood. Gold in-game recipe: gold ore 1 + wood 1 in cauldron for 6s → liquid gold, then use cool action at sea → ingot. Diving suit 3 iron ingots + 2 wood, toggle underwater on sea, near-shore deterministic finite fragments (65–85 blocks from island centers), gather within 3.2 blocks, 2 fragments combine at workbench. Existing island and save keys unchanged. One shared metal job. Tests node opt-camping/forge.test.cjs. Actual browser/device pending.


v0.0.9: explicit boolean tool tiers and shared mining failure messages, evaluated before cooldown and again in collect. Iron requires copper or higher; gold requires iron. Rejected mining leaves inventory and depletion state unchanged. Save keys, forge recipes, map and facilities unchanged. Run node opt-camping/mining-tier.test.cjs; existing mining/forge/world tests unchanged. Browser/device unverified.
