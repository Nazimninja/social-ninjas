/* The one way a message from the website reaches us: /api/jarvis saves it in HQ and tells Nazim on Telegram.
   Answers true only when it was really saved. (Until 31 Dec 2026 formsubmit.co also mailed a copy. That service is gone.) */
export async function sendLead(l: { name: string; email: string; phone?: string; goals: string; source: string }): Promise<boolean> {
  try {
    const r = await fetch('/api/jarvis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...l, name: l.name.trim(), email: l.email.trim(), phone: l.phone?.trim() || null, budget: 'Not asked' }) });
    return r.ok && (await r.json()).saved === true;
  } catch { return false; }
}
