import { Route, Router, Switch } from 'wouter';

import App from './ProgrammeApp';
import { FujairahApp } from './FujairahApp';
import { IreckonuPitch } from './partners/Ireckonu';
import { TorusLegacyPitch } from './partners/TorusLegacy';
import { APP_BASE, PARTNER_ROUTES, appHref } from './partners/routes';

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

function CollabTabs() {
  const obsolete = new URLSearchParams(window.location.search).get('tab') === 'obsolete';
  return (
    <div className="collab-tabs-shell">
      <nav className="collab-tabs" aria-label="Collaboration demos">
        <a href={appHref('/')} aria-current={!obsolete ? 'page' : undefined}>InnMetric x Fujairah</a>
        <a href={appHref('/?tab=obsolete')} aria-current={obsolete ? 'page' : undefined}>Obsolete</a>
      </nav>
      {obsolete ? <App /> : <FujairahApp />}
    </div>
  );
}

export function DemoRouter() {
  return (
    <Router base={APP_BASE}>
      <Switch>
        <Route path="/partners/ireckonu" component={IreckonuPitch} />
        <Route path="/partners/torus-legacy" component={TorusLegacyPitch} />
        <Route component={CollabTabs} />
      </Switch>
    </Router>
  );
}
