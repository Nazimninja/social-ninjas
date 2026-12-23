import React, { useState } from 'react';
import SEO from '../components/SEO';
import { getApiUrl } from '../services/api';
import HQWorkspace, { type Me } from './admin/HQ';

const KEY = 'sn_admin_key';

// Sign-in for HQ. The server is the only judge of the login: the browser bundle must never contain
// or compare against any key. Nazim uses the owner key, team members use the login made for them in Team.
export const Admin: React.FC = () => {
  const [login, setLogin] = useState<string>(() => sessionStorage.getItem(KEY) || '');
  const [me, setMe] = useState<Me | null>(null);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const tried = React.useRef(false);

  const signIn = async (candidate: string) => {
    setBusy(true); setError('');
    try {
      const r = await fetch(getApiUrl('/api/data?resource=me'), { headers: { Authorization: `Bearer ${candidate}`, 'x-admin-key': candidate } });
      if (r.ok) {
        const who = await r.json();
        sessionStorage.setItem(KEY, candidate);
        setLogin(candidate); setMe(who); setInput('');
      } else if (r.status === 401) {
        sessionStorage.removeItem(KEY); setLogin('');
        setError('That password does not work. Check it and try again.');
      } else setError('HQ could not check your login. Try again in a minute.');
    } catch { setError('Could not reach HQ. Check your internet and try again.'); }
    finally { setBusy(false); }
  };

  React.useEffect(() => { if (login && !tried.current) { tried.current = true; signIn(login); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const logout = React.useCallback(() => { sessionStorage.removeItem(KEY); setLogin(''); setMe(null); }, []);

  if (login && me) return <HQWorkspace adminKey={login} me={me} onLogout={logout} />;

  return (
    <div data-lenis-prevent="true" style={{ fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif' }} className="[color-scheme:dark] [&_button]:[font-family:inherit] [&_input]:[font-family:inherit] min-h-screen bg-[#0B111D] text-white flex items-center justify-center p-4">
      <SEO title="HQ | Social Ninja's" description="Daily workspace" />
      <form onSubmit={e => { e.preventDefault(); if (input.trim()) signIn(input.trim()); }} className="w-full max-w-sm space-y-4">
        <img src="/ninja-logo.png" alt="" className="w-14 h-14 object-contain" />
        <h1 className="text-2xl font-extrabold">Social Ninja's <span className="text-[#8DB9DF]">HQ</span></h1>
        <label htmlFor="password" className="block text-sm text-[#B4C2D3]">Password
          <input id="password" name="password" type="password" placeholder="Enter your password" autoFocus required autoComplete="current-password" value={input} onChange={e => setInput(e.target.value)}
            className="mt-1.5 w-full min-h-[48px] px-3.5 rounded-xl bg-[#111C2D] border border-[#56789B] text-white text-base" />
        </label>
        {error && <p role="alert" className="text-sm text-[#F4B183]">{error}</p>}
        <button type="submit" disabled={busy} className="w-full min-h-[48px] rounded-xl bg-[#8DB9DF] text-[#0B111D] font-extrabold disabled:opacity-60">{busy ? 'Opening…' : 'Open HQ'}</button>
        <p className="text-sm text-[#B4C2D3]">Work here? Nazim gives you your own password.</p>
      </form>
    </div>
  );
};

export default Admin;
