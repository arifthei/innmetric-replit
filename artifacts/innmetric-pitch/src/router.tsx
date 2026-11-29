import { lazy, Suspense } from 'react';
import { Route, Router, Switch, useSearch } from 'wouter';

import { PitchOverview } from './PitchOverview';
import { IreckonuPitch } from './partners/Ireckonu';
import { TorusLegacyPitch } from './partners/TorusLegacy';
import { APP_BASE, PARTNER_ROUTES } from './partners/routes';

/**
 * Canonical URLs end in a slash (/collab/, /collab/partners/ireckonu/). The host redirects where it can;
 * this keeps the address bar canonical when it cannot (local dev, a host without the redirect).
 */
function canonicalizePath() {
  const { pathname, search, hash } = window.location;
  const known = [APP_BASE, ...PARTNER_ROUTES.map((route) => `${APP_BASE}${route.path.replace(/\/$/, '')}`)];
  if (known.includes(pathname)) {
    window.history.replaceState(window.history.state, '', `${pathname}/${search}${hash}`);
  }
}

canonicalizePath();

// The earlier hotel-funded simulation is for local regression checks only.
// Production builds cannot enable it, even with the query or env flag present.
const LegacyWorkspace = import.meta.env.DEV && import.meta.env.VITE_ENABLE_LEGACY_WORKSPACE === 'true'
  ? lazy(() => import('./ProgrammeApp'))
  : null;

function PresentationEntry() {
  const search = useSearch();
  if (LegacyWorkspace && new URLSearchParams(search).get('workspace') === 'legacy') {
    return (
      <>
        <p className="demo-banner" role="note">Legacy workspace — earlier hotel-funded model. Not the current InnMetric proposal.</p>
        <Suspense fallback={<p>Loading legacy workspace…</p>}><LegacyWorkspace /></Suspense>
      </>
    );
  }
  return <PitchOverview />;
}

export function DemoRouter() {
  return (
    <Router base={APP_BASE}>
      <Switch>
        <Route path="/partners/ireckonu" component={IreckonuPitch} />
        <Route path="/partners/torus-legacy" component={TorusLegacyPitch} />
        <Route component={PresentationEntry} />
      </Switch>
    </Router>
  );
}
