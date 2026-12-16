import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ErrorBoundary } from './components/common/ErrorBoundary.tsx';
import { registerServiceWorker } from './serviceWorkerRegistration.ts';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

// Never install the hospital service worker in the isolated public evaluation build.
if (import.meta.env.VITE_ISOLATED_ENTERPRISE_DEMO !== 'true') registerServiceWorker();

