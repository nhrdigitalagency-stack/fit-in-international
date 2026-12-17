import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootEl = document.getElementById('root')!;
const hasPrerenderedContent =
  rootEl.hasChildNodes() &&
  !(rootEl.childNodes.length === 1 && rootEl.firstChild?.nodeType === Node.COMMENT_NODE);

if (hasPrerenderedContent) {
  hydrateRoot(
    rootEl,
    <StrictMode>
      <App />
    </StrictMode>,
  );
} else {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
