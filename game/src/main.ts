import '@fontsource/fredoka/latin-400.css';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/pacifico/latin-400.css';
import './styles/style.css';
import { Game } from './core/Game';
import { el } from './ui/dom';

function launch() {
  const game = new Game(el<HTMLCanvasElement>('view'));
  game.run();
  // Lets browser tests inspect the running game; not included in the published build.
  if (import.meta.env.DEV) Object.assign(window, { __game: game });
}

// The booth signs are drawn with this font, so wait for it; start anyway if it fails.
document.fonts.load('50px Pacifico').then(launch, launch);
