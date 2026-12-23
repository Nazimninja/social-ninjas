import React from 'react';
import { Mail, MessageCircle, Instagram } from 'lucide-react';
import { igHandle, isWebsiteLead, realEmail, waDigits } from './lib';

// Colours come from the Social Ninja's logo palette.
export const muted = 'text-[#B4C2D3]';
export const card = 'bg-[#111C2D] border border-[#22344D] rounded-2xl';
export const inputCls = 'mt-1.5 block w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#0B111D] border border-[#56789B] text-white text-[15px] placeholder:text-[#9FB0C4]';
export const lbl = `block text-sm ${muted}`;
const base = 'inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl text-[15px] disabled:opacity-50';
export const primary = `${base} px-5 bg-[#8DB9DF] hover:bg-[#A6CBEA] text-[#0B111D] font-extrabold`;
export const second = `${base} px-4 border border-[#56789B] hover:border-[#8DB9DF] text-white font-semibold`;
export const quiet = `${base} px-1 text-[#8DB9DF] hover:underline font-bold`;
export const h1 = 'text-[28px] leading-tight font-extrabold';
export const h2 = 'text-[17px] font-extrabold';
export const warn = 'text-[#F4B183]';
export const pill = (on: boolean) => `${base} px-3.5 border font-semibold ${on ? 'bg-[#152A45] border-[#8DB9DF] text-white' : 'border-[#30465F] text-white hover:border-[#56789B]'}`;

export const contacts = (l: any) => {
  const ig = igHandle(l), wa = waDigits(l.phone);
  const out: { id: string; label: string; href: string; icon: any }[] = [];
  if (ig) out.push({ id: 'ig', label: 'Open Instagram', href: `https://instagram.com/${ig}`, icon: Instagram });
  if (wa.length >= 10) out.push({ id: 'wa', label: 'Open WhatsApp', href: `https://wa.me/${wa}`, icon: MessageCircle });
  if (realEmail(l.email)) out.push({ id: 'email', label: 'Write an email', href: `mailto:${l.email}`, icon: Mail });
  return isWebsiteLead(l) ? out.reverse() : out; // form leads gave us an email, so answer there first
};
export const ContactLinks: React.FC<{ lead: any; first?: boolean }> = ({ lead, first }) => (
  <>{contacts(lead).map((c, i) => (
    <a key={c.id} href={c.href} target={c.id === 'email' ? undefined : '_blank'} rel="noreferrer" className={first && !i ? primary : second}><c.icon size={17} aria-hidden="true" /> {c.label}</a>
  ))}</>
);
export const Check: React.FC<{ on: boolean; onChange: () => void; disabled?: boolean; children: React.ReactNode }> = ({ on, onChange, disabled, children }) => (
  <label className="flex items-start gap-3 min-h-[44px] py-2 cursor-pointer">
    <input type="checkbox" checked={on} disabled={disabled} onChange={onChange} className="w-5 h-5 mt-0.5 shrink-0 accent-[#8DB9DF]" />
    <span className="min-w-0 flex-1">{children}</span>
  </label>
);
