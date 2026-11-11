import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * PageTransition
 * Re-keys page content on pathname changes so each route fades/lifts in once.
 * Only `pathname` is used as the key: query-string updates (QR start points,
 * destinations) update the existing map view instead of remounting it.
 */
export default function PageTransition({ children }) {
  const { pathname } = useLocation();

  useEffect(() => {
    // New route starts at the top so the entrance transition is always visible.
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div key={pathname} className="page-shell">
      {children}
    </div>
  );
}
