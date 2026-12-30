# CircusTour plan

A first-person night at the circus for two. The player is a girl exploring the fairground; a boy, controlled by the computer, follows her. They follow a one-way tour of rides and mini games that ends on the Ferris wheel. It runs in the browser on phones and computers.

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

## The tour
One way, one stop at a time. Only the current stop is open, marked by a beam of light and an arrow at the top of the screen; finished stops stay closed. Progress is saved, so closing the page does not lose it. "Start over" in the menu begins again.

| Stop | Type | Prize the boy carries |
|---|---|---|
| 1. Shooting Gallery | Game | Teddy bear |
| 2. Balloon Darts | Game | Bunch of balloons |
| 3. Ring Toss | Game | Flower bouquet |
| 4. Teacups | Ride | |
| 5. Carousel | Ride | |
| 6. Knife Throwing | Game | Ringmaster hat |
| 7. High Striker | Game | Champion medal |
| 8. Tightrope | Game | Giant heart plushie |
| 9. Ferris Wheel | Ride | The ending: he gives her everything |

- Every game lasts 30 seconds and always gives its prize; the score decides the stars (up to 3). She can play again before taking the prize.
- Leaving a game early does not finish the stop. Getting off a ride early does, except the Ferris wheel, which must be ridden to the end.

## Personal ending
The ending card has a button that opens his letter: a photo and a message. To make it yours, put these in `game/src/personal/`, then build:
- `message.txt`: the letter, with line breaks kept. A short general letter is used if it is missing.
- `photo.jpg` (or `.jpeg`, `.png`, `.webp`): optional; without it the letter shows only text.

Git ignores this folder, so keep your own copy. Anyone who can open the published game can see both.

## Mini games
All are played with one tap or button. 3 and 6 hits in a row multiply points by 2 and 3.

| Game | How it plays |
|---|---|
| Shooting Gallery | Shoot ducks, stars, and hearts |
| Balloon Darts | Pop balloons with darts |
| Ring Toss | Toss when the moving marker is over a bottle; the gold one is worth more |
| Knife Throwing | Throw at the spinning wheel, avoid the clowns |
| High Striker | Swing when the marker is in the green |
| Tightrope | Tap to lean back before the walker falls |

## Build steps
- [x] **1. Fairground:** walking, collisions, attractions, joystick, menu, music, the boy following, and the DateWithMe characters and interface style
- [x] **2. Rides for two, part 1:** the ride system, Carousel, Teacups, and Ferris Wheel
- [x] **3. Mini game system and Shooting Gallery**
- [x] **4. Other mini games:** Balloon Darts, Ring Toss, Knife Throwing, High Striker, and Tightrope
- [x] **5. One-way tour, prizes, and ending**
- [x] **6. Personal ending:** photo and custom message
- [ ] **7. Rides for two, part 2:** Roller Coaster, Swing Ride, and Bumper Cars, added as tour stops
- [ ] **8. Polish and publish:** art, sound, testing on real phones, and a shareable link
