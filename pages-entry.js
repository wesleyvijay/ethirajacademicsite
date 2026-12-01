import { routeToCollegePortal, installPortalNavigation } from './pages-bridge.js';

// A public study link can be opened without an account or contact with the college server.
if (!routeToCollegePortal(location.hash)) {
  if (!location.hash) history.replaceState(history.state, '', '#home');
  installPortalNavigation();
  await import('./app.js');
}
