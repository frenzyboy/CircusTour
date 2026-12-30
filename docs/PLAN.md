# CircusTour plan

A first-person night at the circus for two. The player is a girl exploring the fairground; a boy, controlled by the computer, follows her. She walks up to a booth, clicks or taps, and plays a circus mini game. It runs in the browser on phones and computers.

## Decisions
- **Language and tools:** TypeScript, Three.js (3D), Vite (dev server and build), HTML/CSS (menus).
- **Single player:** no server or online play. The boy only follows; he does not play for her. On rides he sits with her.
- **Physics:** simple built-in collisions. Consider the Rapier library only if a throwing game needs real physics.
- **Style:** night-time circus with warm lights. Characters (big-headed cartoon boy and girl) and interface (white cards, pink buttons, speech bubbles) follow the DateWithMe site. Must run smoothly on phones.

## Controls
| | Computer | Phone |
|---|---|---|
| Walk | WASD or arrows | Joystick |
| Look | Mouse | Drag the screen |
| Run | Hold Shift | Run button (on/off) |
| Play a booth, board a ride, or use the ride's action | Click or E | Pink button |
| Get off a ride | X | Get off button |
| Send a heart | H | ♥ button |
| Menu | Esc | ☰ button |

The menu covers joystick (auto/on/off, side, size), look speed, music, sound effects, and graphics quality.

## Rides for two
They always ride together, with the boy seated beside or facing her. She boards from the glowing circle, can look around freely, and has one action button that does something fun. A ride ends by itself, or she can get off early.

| Ride | Together | Action | Status |
|---|---|---|---|
| Carousel | Side by side on two horses | Giddy up: both horses leap and speed up | Built |
| Teacups | Face to face in one cup | Spin the cup faster | Built |
| Ferris Wheel | Side by side in a cabin; stops at the top for the view | Launch fireworks | Built |
| Roller Coaster | Front seats, one track around the grounds | Hands up on the drops | Planned |
| Swing Ride | Neighbouring swings that fly outward | Reach out and hold hands | Planned |
| Bumper Cars | Two cars; the boy drives his own | Bump him for points | Planned |

## Mini games
| Game | How it plays |
|---|---|
| Shooting Gallery | Shoot moving ducks and targets |
| Balloon Darts | Aim, then time the throw |
| Ring Toss | Hold to set power, release to throw at bottles |
| Knife Throwing | Hit a spinning wheel, avoid the performer |
| High Striker | Stop the power bar at the top |
| Tightrope | Balance left and right to cross |
| Ferris wheel (finale) | The ride above, plus a photo and custom message |

Winning earns tickets. Tickets buy prizes (teddy bear, flowers, hat) that she can give to the boy.

## Build steps
- [x] **1. Fairground:** walking, collisions, attractions, joystick, menu, music, the boy following, and the DateWithMe characters and interface style
- [x] **2. Rides for two, part 1:** the ride system, Carousel, Teacups, and Ferris Wheel
- [ ] **3. Mini game system and Shooting Gallery:** the first playable game; the boy cheers
- [ ] **4. Rides for two, part 2:** Roller Coaster, Swing Ride, and Bumper Cars
- [ ] **5. Other mini games**, one at a time
- [ ] **6. Tickets, prizes, and gifts**
- [ ] **7. Ferris wheel ending:** photo and custom message, added to the existing ride
- [ ] **8. Polish and publish:** art, sound, and a shareable link
