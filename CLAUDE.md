# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

CircusTour is a first-person circus date game for the browser. The player is a girl; a computer-controlled boy follows her. Read [docs/PLAN.md](docs/PLAN.md) for the design and the next build step, and tick steps off there as they are finished.

## Folders
- `game/`: everything needed to build and publish the game, and nothing else.
- `docs/`, `CLAUDE.md`: plan and rules. Anything not needed to publish stays outside `game/`.
- `game/dist/`: the built site, and the only thing to upload. Generated, so never edit it.

## Commands (run inside `game/`)
- `npm install`: first time only
- `npm run dev`: dev server; also prints a network address for testing on a phone on the same Wi-Fi
- `npm run build`: type-check and build to `dist/`
- `npm run preview`: serve the built site

To update the playable Claude page, build, then republish the files in `game/dist/` to the existing artifact https://claude.ai/artifact/XWXThmSZJtzzyD2TgMKd9U (do not create a new one), removing old hashed files under `assets/`. The Claude viewer may refuse mouse capture, so `Input` falls back to dragging to look.

There is no linter or automated test suite. Vite is held at version 6 because newer major versions need a newer Node than the 22.11 installed here.

## Architecture (`game/src/`)
- `main.ts` only creates `Game`.
- `core/Game.ts` creates every object, connects them through `onSomething` callbacks, and runs the frame loop. Other classes do not reach into each other; wiring belongs here.
- `core/Input.ts` merges keyboard, mouse, and touch. Game code reads `Input` and never listens for device events itself, so every feature works on phone and computer.
- `core/SettingsStore.ts` holds and saves menu choices. Classes react with `settings.watch()`. `settings.touchMode` decides between phone and computer controls.
- `core/TitleScene.ts` is the opening shot with both characters. The girl appears only there; during play the camera is her eyes.
- `core/CollisionWorld.ts` holds solid shapes on the flat ground plane (x, z).
- `characters/`: `Player` is the camera. `Character` is the base for the two cartoon kids (`Boy`, `Girl`): face, limbs, and animation, driven by `waving`, `cheering`, `happy`, and the walking speed passed to `update`. `Companion` moves the boy: he retraces her footsteps, cutting corners when the way is clear, then stands beside her when she stops.
- `world/World.ts` lists the attractions. Each extends `Attraction` and supplies its `group`, `colliders`, and `bulbs` (colliders and bulbs in world coordinates). `World` draws all bulbs in one call.
- `world/rides/`: each ride extends `Ride` (an `Attraction`), builds its moving parts in `machine`, places `herSeat` and `hisSeat` on them, and implements `move`, `act` and `isOver`. `core/RideSession.ts` handles boarding, seating both characters every frame, and getting off; a new ride needs no changes there, only an entry in `World`.
- `world/PlaySpot.ts` is the glowing circle shared by booths and rides.
- `ui/` handles page elements. The HTML is in `index.html`, the styling in `styles/style.css`.

## Code rules
- Use OOP: one class per file, file named after the class, one clear job per class. Plain shared helpers (`world/builders.ts`, `ui/dom.ts`) are the exception.
- Share behaviour through a small base class (such as `Attraction`); otherwise pass dependencies into the constructor. No global mutable state.
- Keep fields and methods `private` unless another class needs them. Split long constructors into named private methods.
- Put tuning numbers in named constants at the top of the file.
- Comment only what the code cannot show, plus one line above each class saying what it is.
- New attraction: add a class in `world/attractions/` and list it in `World`.
- New mini game: put it in `src/minigames/`, one class per game, all extending a shared `MiniGame` base class (to be created in step 3), opened from its `Booth`.

## Look
Characters and interface follow the user's DateWithMe site (`D:\Gab\DateWithMe\web`, read-only reference).
- Interface: white rounded cards, pink gradient main buttons, lilac secondary buttons, pill banners, white speech bubbles. Fredoka for text, Pacifico (`.script`) for accents. Reuse the variables and classes in `style.css`.
- Fonts are bundled through `@fontsource`; load nothing from other sites.
- Do not put real names or text from the DateWithMe letters in this repository unless the user asks.

## Game rules
- Everything must work with touch as well as keyboard and mouse, and each mini game must be playable with one thumb.
- Keep it fast on phones: use `InstancedMesh` for repeated objects, and switch costly lights and shadows off in `setQuality(false)`.
- Check changes at a phone landscape size and a computer size before calling them done.
