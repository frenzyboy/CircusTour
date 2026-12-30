# CircusTour plan

A first-person night at the circus for two. The player is a girl exploring the fairground; a boy, controlled by the computer, follows her. She walks up to a booth, clicks or taps, and plays a circus mini game. It runs in the browser on phones and computers.

## Decisions
- **Language and tools:** TypeScript, Three.js (3D), Vite (dev server and build), HTML/CSS (menus).
- **Single player:** no server or online play. The boy only follows; he does not play for her.
- **Physics:** simple built-in collisions. Consider the Rapier library only if a throwing game needs real physics.
- **Style:** night-time circus with warm lights. Characters (big-headed cartoon boy and girl) and interface (white cards, pink buttons, speech bubbles) follow the DateWithMe site. Must run smoothly on phones.

## Controls
| | Computer | Phone |
|---|---|---|
| Walk | WASD or arrows | Joystick |
| Look | Mouse | Drag the screen |
| Run | Hold Shift | Run button (on/off) |
| Play a booth | Click or E | PLAY button |
| Send a heart | H | ♥ button |
| Menu | Esc | ☰ button |

The menu covers joystick (auto/on/off, side, size), look speed, music, sound effects, and graphics quality.

## Mini games
| Game | How it plays |
|---|---|
| Shooting Gallery | Shoot moving ducks and targets |
| Balloon Darts | Aim, then time the throw |
| Ring Toss | Hold to set power, release to throw at bottles |
| Knife Throwing | Hit a spinning wheel, avoid the performer |
| High Striker | Stop the power bar at the top |
| Tightrope | Balance left and right to cross |
| Ferris wheel (finale) | Ride together: view, fireworks, photo, custom message |

Winning earns tickets. Tickets buy prizes (teddy bear, flowers, hat) that she can give to the boy.

## Build steps
- [x] **1. Fairground:** walking, collisions, attractions, joystick, menu, music, the boy following, and the DateWithMe characters and interface style
- [ ] **2. Mini game system and Shooting Gallery:** the first playable game; the boy cheers
- [ ] **3. Other mini games**, one at a time
- [ ] **4. Tickets, prizes, and gifts**
- [ ] **5. Ferris wheel ending**
- [ ] **6. Polish and publish:** art, sound, and a shareable link
