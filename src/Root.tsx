import React, { useEffect, useState } from 'react';
import App from './App';
import { ModelStudioApp } from './studio/ModelStudioApp';
import { isStudioRoute } from './studio/openStudioWindow';

// Phase 87 — route the `#/studio` hash to the full-window Model Studio editor;
// everything else renders the game. Re-renders on hashchange.
export const Root: React.FC = () => {
  const [studio, setStudio] = useState(isStudioRoute());
  useEffect(() => {
    const onHash = () => setStudio(isStudioRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return studio ? <ModelStudioApp /> : <App />;
};
