/* How the house (house.ts) asks the first screen (hero.ts) to let the ninja go down or come back */
export const guide: { hero: null | { /* he waits there, no business is picked */ free: () => boolean; go: (what: 'leave' | 'return') => Promise<boolean> } } = { hero: null };
