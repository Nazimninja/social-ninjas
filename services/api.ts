// VITE_API_BASE lets a local test point the admin at a local API; production uses Vercel.
export const getApiUrl = (path: string): string => {
  const base = (import.meta as any).env?.VITE_API_BASE || 'https://social-ninjas.vercel.app';
  return `${base}${path}`;
};
