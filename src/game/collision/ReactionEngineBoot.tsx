import { useEffect } from 'react';
import { bootReactionEngine } from './reactionEngine';

// Boots the collision reaction engine once (subscribes to the collision bus). Mounted once at the app root
// (non-visual). Idempotent — bootReactionEngine guards against double-subscribe.
export const ReactionEngineBoot = () => {
  useEffect(() => { bootReactionEngine(); }, []);
  return null;
};
