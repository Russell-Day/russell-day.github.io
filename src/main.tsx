import './site.css';
import { enhanceCV } from './cv/interactive';

// The production page is already HTML. Render the same template for Vite dev.
async function start() {
  if (import.meta.env.DEV) {
    const { render } = await import('./entry-server');
    document.getElementById('root')!.innerHTML = render();
  }
  enhanceCV();
}
void start();
