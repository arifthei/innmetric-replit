import { createRoot } from 'react-dom/client';

import { FujairahApp } from './FujairahApp';
import { ErrorBoundary } from '@/components/error-boundary';

import './fujairah.css';

const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
const { pathname, search, hash } = window.location;
if (base && pathname === base) {
  window.history.replaceState(window.history.state, '', `${base}/${search}${hash}`);
}

createRoot(document.getElementById('root')!, {
  // Keeps caught errors off reportError(), which would raise the dev overlay.
  onCaughtError: (error, errorInfo) => {
    console.error(error, errorInfo.componentStack);
  },
}).render(
  <ErrorBoundary>
    <FujairahApp />
  </ErrorBoundary>,
);
