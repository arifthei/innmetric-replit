import { createRoot } from 'react-dom/client';

import { ObsoleteRouter } from '../src/router';
import { ErrorBoundary } from '@/components/error-boundary';

import '../src/index.css';

createRoot(document.getElementById('root')!, {
  onCaughtError: (error, errorInfo) => {
    console.error(error, errorInfo.componentStack);
  },
}).render(
  <ErrorBoundary>
    <ObsoleteRouter />
  </ErrorBoundary>,
);
