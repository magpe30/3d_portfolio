import { useSyncExternalStore } from 'react';

const isDecember = () => new Date().getMonth() === 11;

function subscribe(onChange) {
  let timer;
  const refresh = () => {
    clearTimeout(timer);
    onChange();
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    timer = setTimeout(refresh, midnight.getTime() - now.getTime());
  };
  refresh();
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('focus', refresh);
  return () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', refresh);
    window.removeEventListener('focus', refresh);
  };
}

// Evaluate the visitor's local calendar, not the deployment date. Static HTML
// stays undecorated so a December build cannot leave lights up all year.
export function useDecember() {
  return useSyncExternalStore(subscribe, isDecember, () => false);
}
