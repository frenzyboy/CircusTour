import './styles/style.css';
import { Game } from './core/Game';
import { el } from './ui/dom';

const game = new Game(el<HTMLCanvasElement>('view'));
game.run();

// Lets browser tests inspect the running game; not included in the published build.
if (import.meta.env.DEV) Object.assign(window, { __game: game });
