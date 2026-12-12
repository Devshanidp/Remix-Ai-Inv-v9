import {StrictMode, Suspense, lazy} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// /nikah shows the Fidha & Kabeer "heaven in the clouds" template (loaded only on that path).
const NikahDemoPage = lazy(() => import('./nikah/NikahDemoPage'));
const isNikah = /^\/nikah\/?$/.test(window.location.pathname);

// Pages shown inside the demo phone hide the desktop scrollbar (see index.css).
if (new URLSearchParams(window.location.search).has('show')) document.documentElement.classList.add('in-demo');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isNikah ? <Suspense fallback={null}><NikahDemoPage /></Suspense> : <App />}
  </StrictMode>,
);
