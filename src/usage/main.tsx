import { createRoot, hydrateRoot } from 'react-dom/client';
import UsagePage from './UsagePage';
import './usage.css';

// Prerendered by scripts/prerender.mjs into usage/index.html; the dev server serves it empty.
const container = document.getElementById('root')!;
if (container.firstElementChild) hydrateRoot(container, <UsagePage />);
else createRoot(container).render(<UsagePage />);
