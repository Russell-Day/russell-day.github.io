import { createRoot, hydrateRoot } from 'react-dom/client';
import MethodologyPage from './MethodologyPage';
import './usage.css';

// Prerendered by scripts/prerender.mjs into usage/methodology/index.html; the dev server serves it empty.
const container = document.getElementById('root')!;
if (container.firstElementChild) hydrateRoot(container, <MethodologyPage />);
else createRoot(container).render(<MethodologyPage />);
