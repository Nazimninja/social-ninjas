import React, { useCallback, useEffect, useState } from 'react';
import { Activity, AlertCircle, Calendar as CalendarIcon, Clock, Dumbbell, Sparkles, TrendingUp, X, Zap } from 'lucide-react';
import { getApiUrl } from '../../services/api';

const fmtDate = (d?: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

// Fit Ninja member accounts (owner only). Moved here unchanged from the old admin page.
export const FitNinja: React.FC<{ adminKey: string }> = ({ adminKey }) => {
  const [fitClients, setFitClients] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [fitFilter, setFitFilter] = useState<'all' | 'paid' | 'unpaid' | 'active' | 'inactive'>('all');
  const [viewFitClientDetails, setViewFitClientDetails] = useState<any>(null);
  const [manageFitStatus, setManageFitStatus] = useState<any>(null);
  const [newFitStatus, setNewFitStatus] = useState<string>('free');

  const loadAllData = useCallback(async () => {
    try {
      const r = await fetch(getApiUrl('/api/fit-clients'), { headers: { Authorization: `Bearer ${adminKey}`, 'x-admin-key': adminKey } });
      const data = r.ok ? await r.json() : null;
      if (!Array.isArray(data)) throw new Error();
      setFitClients(data); setError('');
    } catch { setError('The member list did not load. Try again in a minute.'); }
  }, [adminKey]);
  useEffect(() => { loadAllData(); }, [loadAllData]);

  const handleSaveFitStatus = async () => {
    if (!manageFitStatus) return;
    try {
      const res = await fetch(getApiUrl('/api/fit-clients'), {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminKey}`,
          'x-admin-key': adminKey
        },
        body: JSON.stringify({ id: manageFitStatus.id, plan_status: newFitStatus })
      });
      if (res.ok) {
        setManageFitStatus(null);
        await loadAllData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const premiumFitCount = fitClients.filter(f => f.plan_status === 'premium').length;
  const unpaidFitCount = fitClients.filter(f => f.plan_status !== 'premium').length;
  const activeFitCount = fitClients.filter(f => f.is_active === true).length;
  const inactiveFitCount = fitClients.length - activeFitCount;

  const filteredFitClients = fitClients.filter(f => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      (f.name || '').toLowerCase().includes(term) ||
      (f.email || '').toLowerCase().includes(term) ||
      (f.assessment_data?.goal || '').toLowerCase().includes(term) ||
      (f.physiological?.goal || '').toLowerCase().includes(term);
    if (!matchesSearch) return false;

    if (fitFilter === 'paid') return f.plan_status === 'premium';
    if (fitFilter === 'unpaid') return f.plan_status !== 'premium';
    if (fitFilter === 'active') return f.is_active === true;
    if (fitFilter === 'inactive') return f.is_active !== true;
    return true;
  });

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-[#F4B183]">{error}</p>}
      <label className="block text-sm text-[#B4C2D3]">Find a member
        <input type="search" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Name, email or goal" className="mt-1.5 w-full min-h-[46px] px-3.5 rounded-xl bg-[#111C2D] border border-[#56789B] text-white" />
      </label>
          <div className="bg-[#0e1424] border border-white/[0.08] rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Dumbbell size={18} className="text-amber-400" /> Fit Ninja Member Accounts & Nutrition Engine
                </h2>
                <p className="text-xs text-slate-400">Live synchronized database from fit.socialninjas.in</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-400">Total: {fitClients.length}</span>
                <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/30">
                  {premiumFitCount} PRO PASS Active
                </span>
                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/30">
                  {activeFitCount} Actively Using
                </span>
              </div>
            </div>

            {/* Interactive Filter Pills */}
            <div className="flex items-center gap-2 flex-wrap pt-1">
              <button
                onClick={() => setFitFilter('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  fitFilter === 'all'
                    ? 'bg-white text-slate-950 shadow-md'
                    : 'bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 border border-white/[0.08]'
                }`}
              >
                All Members ({fitClients.length})
              </button>
              <button
                onClick={() => setFitFilter('paid')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  fitFilter === 'paid'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}
              >
                <Zap size={13} className="shrink-0" /> PRO PASS / Paid ({premiumFitCount})
              </button>
              <button
                onClick={() => setFitFilter('unpaid')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  fitFilter === 'unpaid'
                    ? 'bg-sky-500 text-slate-950 shadow-md'
                    : 'bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30'
                }`}
              >
                <Clock size={13} className="shrink-0" /> Free / Unpaid ({unpaidFitCount})
              </button>
              <button
                onClick={() => setFitFilter('active')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  fitFilter === 'active'
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Actively Using ({activeFitCount})
              </button>
              <button
                onClick={() => setFitFilter('inactive')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  fitFilter === 'inactive'
                    ? 'bg-slate-700 text-white shadow-md'
                    : 'bg-white/[0.03] hover:bg-white/[0.08] text-slate-400 border border-white/[0.06]'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-slate-500 inline-block"></span> Inactive ({inactiveFitCount})
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pr-4">Athlete / Member</th>
                    <th className="pb-3 pr-4">Physiological Profile & Goal</th>
                    <th className="pb-3 pr-4">Plan Status</th>
                    <th className="pb-3 pr-4">Metabolic Blueprint</th>
                    <th className="pb-3 pr-4">Activity Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] text-xs">
                  {filteredFitClients.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500 italic">
                        No members match the selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredFitClients.map(fit => {
                      const isPaid = fit.plan_status === 'premium';
                      const phys = fit.physiological || fit.assessment_data || {};
                      const bp = fit.generated_plan || {};
                      const prog = fit.progress || {};

                      return (
                        <tr key={fit.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-4 pr-4">
                            <div className="flex items-center gap-3">
                              {fit.avatar ? (
                                <img src={fit.avatar} alt="" className="w-9 h-9 rounded-full object-cover border border-white/20" />
                              ) : (
                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center font-black text-slate-950 text-sm shadow-md">
                                  {(fit.name || 'N').charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <div className="font-bold text-white text-sm flex items-center gap-2">
                                  {fit.name || 'Athlete'}
                                  {isPaid && (
                                    <span className="text-[9px] bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded font-black tracking-wider uppercase">
                                      PRO
                                    </span>
                                  )}
                                </div>
                                <div className="text-slate-400 text-[11px] font-mono">{fit.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 pr-4">
                            {fit.onboarded ? (
                              <div>
                                <div className="font-bold text-white capitalize text-xs flex items-center gap-1.5">
                                  <span>{phys.goal || 'General Fitness'}</span>
                                  {prog.weight_delta ? (
                                    <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                                      prog.weight_delta < 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-sky-500/20 text-sky-300'
                                    }`}>
                                      {prog.weight_delta > 0 ? `+${prog.weight_delta}` : prog.weight_delta} kg
                                    </span>
                                  ) : null}
                                </div>
                                <div className="text-slate-400 text-[11px]">
                                  {phys.gender && phys.gender !== '—' && phys.gender !== 'Not specified' ? `${phys.gender} · ` : ''}
                                  {phys.age && phys.age !== '—' ? `${phys.age}y · ` : ''}
                                  {phys.weight && phys.weight !== '—' ? `${phys.weight}kg` : ''}
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-0.5">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/25">
                                  <Clock size={10} /> Onboarding Pending
                                </span>
                                <div className="text-[10px] text-slate-500">Google sign-in completed</div>
                              </div>
                            )}
                          </td>
                          <td className="py-4 pr-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-black rounded-full uppercase tracking-wider border ${
                              isPaid 
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/40 shadow-sm shadow-amber-500/10' 
                                : 'bg-slate-800/80 text-slate-400 border-slate-700'
                            }`}>
                              {isPaid && <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>}
                              {isPaid ? 'PRO PASS' : 'FREE'}
                            </span>
                          </td>
                          <td className="py-4 pr-4">
                            {bp.kcal ? (
                              <div className="space-y-0.5">
                                <div className="font-bold text-emerald-400">{bp.kcal} kcal/day</div>
                                <div className="text-[11px] text-slate-400">
                                  <span className="text-sky-400 font-semibold">{bp.protein}g protein</span>
                                  {bp.creatine && bp.creatine !== '—' && <span className="text-amber-400 font-semibold"> · {bp.creatine} creatine</span>}
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-500 italic text-[11px]">Intake pending</span>
                            )}
                          </td>
                          <td className="py-4 pr-4">
                            <div className="flex items-center gap-1.5">
                              <span className={`w-2 h-2 rounded-full ${fit.is_active ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`}></span>
                              <span className={`font-semibold text-xs ${fit.is_active ? 'text-emerald-300' : 'text-slate-400'}`}>
                                {fit.active_label || fmtDate(fit.last_active_at || fit.created_at)}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {prog.workouts_count > 0 || prog.checkins_count > 0 ? (
                                <span className="text-slate-400 font-medium">
                                  {prog.workouts_count} workouts · {prog.checkins_count} check-ins
                                </span>
                              ) : (
                                `Joined ${fmtDate(fit.created_at)}`
                              )}
                            </div>
                          </td>
                          <td className="py-4 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setViewFitClientDetails(fit)}
                                className="bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 hover:text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all border border-sky-500/20 active:scale-95 flex items-center gap-1.5"
                              >
                                <Activity size={12} /> Progress &amp; Plan
                              </button>
                              <button
                                onClick={() => {
                                  setManageFitStatus(fit);
                                  setNewFitStatus(fit.plan_status || 'free');
                                }}
                                className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 hover:text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all border border-amber-500/20 active:scale-95"
                              >
                                Manage
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

      {/* FIT NINJA MANAGE MODAL */}
      {manageFitStatus && (
        <div data-lenis-prevent="true" className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto overscroll-contain">
          <div data-lenis-prevent="true" className="bg-[#0e1424] border border-white/[0.1] rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Dumbbell size={16} className="text-amber-400" /> Manage Member Access
              </h3>
              <button onClick={() => setManageFitStatus(null)} className="text-slate-400 hover:text-white"><X size={16} /></button>
            </div>
            <div>
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2">Subscription Tier</label>
              <select
                value={newFitStatus}
                onChange={e => setNewFitStatus(e.target.value)}
                className="w-full bg-[#070b14] border border-white/[0.08] rounded-xl p-3 text-xs text-white"
              >
                <option value="premium">Premium (Full Unlimited Access)</option>
                <option value="free">Free (Onboarding Quiz Only)</option>
                <option value="suspended">Suspended</option>
                <option value="expired">Expired</option>
              </select>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setManageFitStatus(null)} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold">Cancel</button>
              <button onClick={handleSaveFitStatus} className="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-600/20">Save Status</button>
            </div>
          </div>
        </div>
      )}


      {/* FIT NINJA FULL DETAILS MODAL */}
      {viewFitClientDetails && (() => {
        const fit = viewFitClientDetails;
        const isPaid = fit.plan_status === 'premium';
        const phys = fit.physiological || fit.assessment_data || {};
        const bp = fit.generated_plan || {};
        const prog = fit.progress || {};
        const checkins = prog.recent_checkins || [];
        const healthConditions = Array.isArray(phys.health_conditions) ? phys.health_conditions : [];

        return (
          <div data-lenis-prevent="true" className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto overscroll-contain">
            <div data-lenis-prevent="true" className="bg-[#0b0f19] border border-white/[0.12] rounded-3xl w-full max-w-xl max-h-[92vh] overflow-y-auto overscroll-contain p-6 space-y-5 shadow-2xl text-xs text-white">
              
              {/* Athlete Header */}
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="relative">
                    {fit.avatar ? (
                      <img src={fit.avatar} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-white/20 shadow-md" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center font-black text-slate-950 text-lg shadow-md border-2 border-white/20">
                        {(fit.name || 'N').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#0b0f19] ${
                      fit.is_active ? 'bg-emerald-400' : 'bg-slate-500'
                    }`}></span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black text-white">{fit.name || 'Athlete'}</h3>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded tracking-wider uppercase border ${
                        isPaid 
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm' 
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}>
                        {isPaid ? 'PRO PASS' : 'FREE TIER'}
                      </span>
                      {fit.onboarded ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          Onboarded
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                          Onboarding Pending
                        </span>
                      )}
                    </div>
                    <div className="text-slate-400 text-[11px] mt-0.5">
                      <span>{fit.email}</span> • <span className="text-emerald-400 font-semibold">{fit.active_label || 'Active Protocol'}</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setViewFitClientDetails(null)} 
                  className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Onboarding Pending Banner */}
              {!fit.onboarded && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3.5 flex items-start gap-3 text-amber-200">
                  <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-amber-300">Intake Questionnaire Pending</div>
                    <p className="text-[11px] text-amber-200/80 leading-relaxed">
                      This athlete has signed in with Google but hasn't completed their onboarding fitness quiz yet. Their exact age, bodyweight, medical guardrails, and metabolic plan will sync here automatically once submitted.
                    </p>
                  </div>
                </div>
              )}

              {/* Physiological Identity Card */}
              <div className="bg-[#121929] border border-white/[0.08] rounded-2xl p-4 space-y-3">
                <div className="text-[10.5px] font-black text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Dumbbell size={13} className="text-amber-400" /> Physiological Profile &amp; Onboarding
                </div>
                
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Biological Sex</span>
                      <div className="bg-[#0b0f19] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-bold text-slate-200 capitalize">
                        {phys.gender || '—'}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Age</span>
                      <div className="bg-[#0b0f19] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-bold text-white text-center">
                        {phys.age !== '—' && phys.age ? `${phys.age} yrs` : '—'}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Current Bodyweight</span>
                      <div className="bg-[#0b0f19] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-bold text-white text-center">
                        {phys.weight !== '—' && phys.weight ? `${phys.weight} kg` : '—'}
                        {phys.starting_weight && phys.starting_weight !== '—' && phys.starting_weight !== phys.weight ? (
                          <span className="text-[10px] text-slate-400 block font-normal mt-0.5">
                            Started: {phys.starting_weight} kg
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Height</span>
                      <div className="bg-[#0b0f19] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-bold text-white text-center">
                        {phys.height !== '—' && phys.height ? `${phys.height} cm` : '—'}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Primary Goal</span>
                      <div className="bg-[#0b0f19] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-bold text-amber-300 capitalize">
                        {phys.goal || 'General Fitness'}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Target WT Goal</span>
                      <div className="bg-[#0b0f19] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-bold text-white text-center">
                        {phys.goal_weight !== '—' && phys.goal_weight ? `${phys.goal_weight} kg` : '—'}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Training Frequency</span>
                      <div className="bg-[#0b0f19] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-semibold text-slate-300">
                        {phys.days_per_week !== '—' && phys.days_per_week ? `${phys.days_per_week} days / week` : '—'}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Workout Split</span>
                      <div className="bg-[#0b0f19] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 capitalize">
                        {phys.split_preference || 'Coach Decides'}
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Clinical Health Guardrails</span>
                    <div className="bg-[#0b0f19] border border-white/[0.08] rounded-xl px-3 py-2 text-xs">
                      {healthConditions.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {healthConditions.map((cond, i) => (
                            <span key={i} className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[10px] font-bold capitalize">
                              🛡️ {cond.replace(/_/g, ' ')}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-emerald-400 font-semibold text-[11px]">✓ No medical restrictions active (Optimal Health)</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Weekly Progress & Check-in Audit (The requested tracking section) */}
              <div className="bg-[#121929] border border-white/[0.08] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-[10.5px] font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp size={13} className="text-emerald-400" /> Weekly Progress &amp; Check-ins
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {prog.checkins_count || 0} check-ins • {prog.workouts_count || 0} workouts
                  </span>
                </div>

                {/* Progress Metric Highlights */}
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="bg-[#0b0f19] p-2.5 rounded-xl border border-white/[0.08]">
                    <div className="text-sm font-black text-white">{prog.starting_weight ? `${prog.starting_weight}kg` : '—'}</div>
                    <div className="text-[8px] font-extrabold text-slate-400 mt-0.5 uppercase">Starting WT</div>
                  </div>
                  <div className="bg-[#0b0f19] p-2.5 rounded-xl border border-white/[0.08]">
                    <div className="text-sm font-black text-white">{prog.current_weight ? `${prog.current_weight}kg` : '—'}</div>
                    <div className="text-[8px] font-extrabold text-slate-400 mt-0.5 uppercase">Current WT</div>
                  </div>
                  <div className="bg-[#0b0f19] p-2.5 rounded-xl border border-white/[0.08]">
                    <div className={`text-sm font-black ${
                      prog.weight_delta < 0 ? 'text-emerald-400' : prog.weight_delta > 0 ? 'text-sky-400' : 'text-slate-300'
                    }`}>
                      {prog.weight_delta > 0 ? `+${prog.weight_delta}` : (prog.weight_delta || '0.0')}kg
                    </div>
                    <div className="text-[8px] font-extrabold text-slate-400 mt-0.5 uppercase">Net Change</div>
                  </div>
                  <div className="bg-[#0b0f19] p-2.5 rounded-xl border border-white/[0.08]">
                    <div className="text-sm font-black text-amber-400">{prog.workouts_count || 0}</div>
                    <div className="text-[8px] font-extrabold text-slate-400 mt-0.5 uppercase">Sessions</div>
                  </div>
                </div>

                {/* Check-ins Timeline / List */}
                <div className="space-y-2 pt-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Recent Weekly Check-ins</div>
                  {checkins.length === 0 ? (
                    <div className="bg-[#0b0f19] rounded-xl p-3.5 text-center text-slate-500 italic text-[11px] border border-white/[0.04]">
                      No weekly check-ins recorded yet. When this athlete completes their weekly check-in, their logged weights, soreness, and progress notes will appear here.
                    </div>
                  ) : (
                    <div data-lenis-prevent="true" className="space-y-2 max-h-48 overflow-y-auto overscroll-contain pr-1">
                      {checkins.map((chk, idx) => (
                        <div key={chk.id || idx} className="bg-[#0b0f19] border border-white/[0.06] rounded-xl p-3 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-white flex items-center gap-1.5">
                              <CalendarIcon size={12} className="text-sky-400" />
                              {fmtDate(chk.date)}
                            </span>
                            <span className="font-black text-emerald-400 text-sm">
                              {chk.weight} kg
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 flex-wrap">
                            <span className="bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.06] capitalize">
                              Difficulty: <b className="text-slate-200">{chk.difficulty}</b>
                            </span>
                            <span className="bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.06] capitalize">
                              Soreness: <b className="text-slate-200">{chk.soreness}</b>
                            </span>
                            <span className="bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.06] capitalize">
                              Diet: <b className="text-slate-200">{chk.diet_rating?.replace('_', ' ')}</b>
                            </span>
                          </div>
                          {chk.notes && (
                            <div className="text-[11px] text-slate-300 italic bg-white/[0.02] p-2 rounded-lg border border-white/[0.04] mt-1">
                              "{chk.notes}"
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Active Metabolic & Ergogenic Blueprint */}
              <div className="bg-[#121929] border border-white/[0.08] rounded-2xl p-4 space-y-3">
                <div className="text-[10.5px] font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={13} className="text-sky-400" /> Active Metabolic &amp; Ergogenic Blueprint
                </div>
                {bp.kcal ? (
                  <div className="grid grid-cols-5 gap-1.5 text-center">
                    <div className="bg-[#0b0f19] p-2.5 rounded-xl border border-white/[0.08]">
                      <div className="text-sm font-black text-white">{bp.kcal}</div>
                      <div className="text-[8px] font-extrabold text-slate-400 mt-1 uppercase">Kcal/Day</div>
                    </div>
                    <div className="bg-[#0b0f19] p-2.5 rounded-xl border border-white/[0.08]">
                      <div className="text-sm font-black text-sky-400">{bp.protein || '—'}g</div>
                      <div className="text-[8px] font-extrabold text-sky-400 mt-1 uppercase">Protein</div>
                    </div>
                    <div className="bg-[#0b0f19] p-2.5 rounded-xl border border-white/[0.08]">
                      <div className="text-sm font-black text-amber-400">{bp.creatine || '5g'}</div>
                      <div className="text-[8px] font-extrabold text-amber-400 mt-1 uppercase">Creatine</div>
                    </div>
                    <div className="bg-[#0b0f19] p-2.5 rounded-xl border border-white/[0.08]">
                      <div className="text-sm font-black text-slate-300">{bp.bmr || '—'}</div>
                      <div className="text-[8px] font-extrabold text-slate-400 mt-1 uppercase">BMR Kcal</div>
                    </div>
                    <div className="bg-[#0b0f19] p-2.5 rounded-xl border border-white/[0.08]">
                      <div className="text-sm font-black text-emerald-400">{bp.bmi || '—'}</div>
                      <div className="text-[8px] font-extrabold text-emerald-400 mt-1 uppercase">BMI</div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#0b0f19] p-3 rounded-xl border border-white/[0.06] text-center text-slate-500 italic text-[11px]">
                    Blueprint pending athlete onboarding assessment.
                  </div>
                )}
              </div>

              {/* Telemetry & Account Information */}
              <div className="bg-[#121929] border border-white/[0.08] rounded-2xl p-4 space-y-2">
                <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Account Telemetry</div>
                <div className="grid grid-cols-2 gap-3 text-[11px]">
                  <div><span className="text-slate-500">Last Seen / Synced:</span> <b className="text-emerald-400">{fit.active_label || fmtDate(fit.last_active_at)}</b></div>
                  <div><span className="text-slate-500">Joined:</span> <b className="text-slate-300">{fmtDate(fit.created_at)}</b></div>
                  <div className="col-span-2 text-slate-500 font-mono text-[10px]">ID: {fit.id}</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 justify-end pt-1">
                <button
                  onClick={async () => {
                    const nextStatus = isPaid ? 'free' : 'premium';
                    await fetch(getApiUrl('/api/fit-clients'), {
                      method: 'POST',
                      headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${adminKey}`,
                        'x-admin-key': adminKey
                      },
                      body: JSON.stringify({ id: fit.id, plan_status: nextStatus })
                    });
                    setViewFitClientDetails({ ...fit, plan_status: nextStatus });
                    await loadAllData();
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isPaid
                      ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-md shadow-amber-500/20'
                  }`}
                >
                  {isPaid ? 'Downgrade to Free Tier' : 'Upgrade to PRO PASS Active'}
                </button>
                <button
                  onClick={() => setViewFitClientDetails(null)}
                  className="px-4 py-2.5 bg-white/[0.08] hover:bg-white/[0.14] text-white rounded-xl text-xs font-bold transition-colors"
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
};
