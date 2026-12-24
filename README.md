# saltroad-atlas

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/tronolllanj-creator/saltroad-atlas/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/tronolllanj-creator/saltroad-atlas/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

## Overview

SALTROAD ATLAS is an original top-down open-world adventure built for Desktop Chrome. You play as Wren, a young chart-courier crossing the wide valley kingdom of Brinemere. The kingdom is a hand-drawn atlas come alive, featuring teal sea and sandy shores in the south-west, rolling green meadows and wheat fields, a deep pine forest, brilliant white salt pans, a winding river with a stone bridge, and the snowy peak of Mount Vesper in the north-east. Nine named landmarks are joined together by the historic, winding Saltroad.

## Gameplay & Quests

- **The Courier Journey:** Begin your trek by speaking to Chartkeeper Mara in Port Saffron.
- **Gather Fragments:** Search the world and explore landmarks to gather six glowing chart fragments scattered across Brinemere.
- **Deliver Sealed Charts:** Deliver sealed charts to the harbour-masters of Pinehollow, Saltpan Market, and Brinebridge in any order you choose.
- **Light the Lamp:** Climb to Gullwatch Lighthouse in the north-east and light its lamp to complete your mission. Your final score, time, and grade are displayed on the win screen.

## Travel & Route Choice

- **On Foot:** Travel anywhere across the 4800x3600 unit world. Sprinting drains your stamina, while picking up apples restores health.
- **Sail-Cart:** Mount your wooden cart equipped with a large cream sail. It is exceptionally fast when driven on or near the Saltroad, but much slower when driven off-road across rough terrain. Choosing your route carefully matters.

## Controls

- **WASD or Arrow Keys:** Move Wren.
- **Shift:** Sprint.
- **E:** Talk to townsfolk, mount or dismount your sail-cart, deliver charts, or interact with objects and landmarks.
- **Space or Left Mouse Click:** Swing your oar to fend off aggressive marsh hounds and shore crabs.
- **M:** Toggle the full parchment atlas map.
- **P:** Pause the game.
- **R:** Restart after winning.
- **Enter:** Start the game from the title screen.

## Landmarks of Brinemere

1. **Port Saffron:** Harbour town in the south-west and your starting point.
2. **Windmill Flats:** Agricultural plains featuring turning windmills and golden wheat.
3. **Pinehollow:** Forest town nestled among tall pine trees.
4. **Saltpan Market:** Shimmering white salt pans and bustling market stalls.
5. **Brinebridge:** River town anchored by a sturdy stone bridge.
6. **Mount Vesper:** Towering snowy peak in the north-east.
7. **Ruined Observatory:** Ancient astronomical dome ruin.
8. **Gullwatch Lighthouse:** Coastal lighthouse marking the end of your journey.
9. **Harbour of Charts:** Maritime archives.

## Source Layout

- `game/index.html`: Main HTML entry point with inline CSS and module script.
- `game/src/config.js`: Game field size, world dimensions, colour palette, and font settings.
- `game/src/world.js`: Pure simulation logic, entity states, seeded RNG, quest progression, and staged screenshots.
- `game/src/render.js`: Canvas rendering for biomes, structures, characters, particles, and day-night lighting.
- `game/src/hud.js`: HUD overlays, quest tracker, minimap, parchment atlas map, dialogue boxes, and title/win screens.
- `game/src/audio.js`: Zero-asset WebAudio procedural synth sound effects and music cues.
- `game/src/input.js`: Keyboard and mouse event binding, logical coordinate mapping, and UI interaction.
- `game/src/main.js`: Application bootstrap, render loop, device pixel ratio scaling, and screenshot mode handler.
- `main.ts`: Build and dossier generation script for Node 22.

## Running Locally

Serve the `game` directory using any local static web server (such as Python's HTTP server or Node static server) and open `index.html` in Desktop Chrome:

```bash
cd game
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## License

Distributed under the MIT License.

<sub align="center">
  Built with <a href="https://make.fun">make.fun</a>
</sub>
