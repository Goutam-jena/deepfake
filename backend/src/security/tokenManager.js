// tokenManager.js
import {
  MAX_TOKEN,
  activeTokenMap,
  activeTokenQueue,
  blacklist,
} from './tokenStore.js';

/**
 * Register newly issued token
 */
export function registerToken(token, userId) {
  // Enforce max active tokens
  if (activeTokenQueue.length >= MAX_TOKEN) {
    const oldToken = activeTokenQueue.shift();

    activeTokenMap.delete(oldToken);
    blacklist.add(oldToken);
  }

  activeTokenMap.set(token, {
    userId: userId.toString(),
    issuedAt: Date.now(),
  });

  activeTokenQueue.push(token);
}

/**
 * Logout by TOKEN (NOT userId)
 */
export function logoutToken(token) {
  if (!token) return false;

  // Remove from active map
  activeTokenMap.delete(token);

  // Add to blacklist
  blacklist.add(token);

  // Remove from queue
  const index = activeTokenQueue.indexOf(token);
  if (index !== -1) {
    activeTokenQueue.splice(index, 1);
  }

  // Keep blacklist bounded
  while (blacklist.size > MAX_TOKEN) {
    const first = blacklist.values().next().value;
    blacklist.delete(first);
  }

  return true;
}

/**
 * Check if token is revoked
 */
export function isBlacklisted(token) {
  return blacklist.has(token);
}

export { activeTokenMap, activeTokenQueue, blacklist }; 
