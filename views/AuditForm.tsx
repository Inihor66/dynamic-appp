
import React, { useState, useEffect } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  ArrowLeft, Save, Building2, Calendar, FileText, CheckCircle, 
  ShieldCheck, AlertCircle, Lock, MapPin, Zap, Hash, IndianRupee, Clock, BellRing 
} from 'lucide-react';
import { getAppEntryCount, saveFormEntry, getAppSession, getStoredUser, getAppById } from '../services/mockData';
import { SubscriptionType } from '../types';

const { useParams, useNavigate } = RouterDOM;

interface AuditFormProps {
  title?: string;
}

const AuditForm: React.FC<AuditFormProps> = ({ title = "Audit Protocol Entry" }) => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [entryCount, setEntryCount] = useState(0);
  const [user, setUser] = useState(getAppSession(appId || ''));
  const [masterUser, setMasterUser] = useState(getStoredUser());
  const [app, setApp] = useState(appId ? getAppById(appId) : null);
  
  const [formData, setFormData] = useState({
    firmName: '',
    location: '',
    expectedDate: new Date().toISOString().split('T')[0],
    adminCodes: '',
    feesRange: '',
    paymentTerm: '30',
    tc: '',
    paymentReminder: true
  });

  const ENTRY_LIMIT = 700;
  
  // Check both user global flag and this specific app instance flag
  const isEntriesUnlimited = masterUser?.unlimitedEntries === true || app?.unlimitedEntries === true;
  const isLimitReached = !isEntriesUnlimited && entryCount >= ENTRY_LIMIT;

  const refreshState = () => {
    if (appId) {
      setEntryCount(getAppEntryCount(appId));
      setMasterUser(getStoredUser());
      setApp(getAppById(appId));
    }
  };

  useEffect(() => {
    refreshState();
    window.addEventListener('AUDIT_PRO_PLAN_UPDATED', refreshState);
    return () => window.removeEventListener('AUDIT_PRO_PLAN_UPDATED', refreshState);
  }, [appId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appId || isLimitReached) return;

    saveFormEntry(appId, {
      ...formData,
      studentId: 'pending',
      status: 'pending',
      isFutureDated: new Date(formData.expectedDate) > new Date()
    });

    setSubmitted(true);
    setTimeout(() => navigate(`/app/${appId}/dashboard`), 2000);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-8">
        <div className="bg-white p-16 rounded-[4rem] text-center shadow-2xl border border-emerald-100 animate-in zoom-in duration-500">
          <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
            <CheckCircle className="w-12 h-12" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight uppercase">Registry Updated</h2>
          <p className="text-slate-500 font-medium">Audit form transmitted successfully to the master ledger.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-inter">
      <header className="bg-white border-b border-slate-100 px-10 py-8 sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button onClick={() => navigate(-1)} className="p-3 text-slate-400 hover:text-indigo-600 transition-all bg-slate-50 rounded-2xl border border-slate-100">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase tracking-widest text-sm">{title}</h1>
              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Master Protocol Link</p>
            </div>
          </div>
          {isEntriesUnlimited && (
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100 shadow-sm">
              <Zap className="w-3 h-3 fill-current" />
              <span className="text-[9px] font-black uppercase tracking-widest">Unlimited Node Active</span>
            </div>
          )}
        </div>
      </header>

      <div className="max-w-4xl mx-auto mt-12 px-8 animate-in slide-in-from-bottom-8 duration-700">
        {isLimitReached && (
          <div className="mb-8 p-8 bg-amber-50 border-2 border-amber-200 rounded-[3rem] flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="flex items-center gap-6">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-amber-500 shadow-sm border border-amber-100">
                <AlertCircle className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-black text-slate-900">Workspace Entries Full</h4>
                <p className="text-xs text-slate-500 font-medium">This workspace is limited to {ENTRY_LIMIT} entries. Use the Secret Panel to unlock unlimited entries.</p>
              </div>
            </div>
            <button onClick={() => navigate(`/app/${appId}/upgrade`)} className="px-6 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase">Upgrade Hub</button>
          </div>
        )}

        <form onSubmit={handleSubmit} className={`space-y-10 bg-white p-12 rounded-[3.5rem] shadow-2xl border border-slate-100 ${isLimitReached ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
          
          {/* Section 1: Entity Details */}
          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center"><Building2 className="w-4 h-4" /></div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Client Identification</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="relative">
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Firm Identity</label>
                <input required type="text" value={formData.firmName} onChange={e => setFormData({...formData, firmName: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold transition-all shadow-inner" placeholder="e.g. Acme Audit Corp" />
              </div>
              <div className="relative">
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Site Location</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  <input required type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold transition-all shadow-inner" placeholder="Building A / City" />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Scheduling & Group Link */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10 border-t border-slate-50">
             <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Target Audit Date</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  <input required type="date" value={formData.expectedDate} onChange={e => setFormData({...formData, expectedDate: e.target.value})} className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold transition-all shadow-inner" />
                </div>
             </div>
             <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Firm Auth Code (Optional)</label>
                <div className="relative">
                  <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  <input type="text" value={formData.adminCodes} onChange={e => setFormData({...formData, adminCodes: e.target.value})} className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-indigo-600 outline-none shadow-inner" placeholder="E.G. HUB-01" />
                </div>
             </div>
          </div>

          {/* Section 3: Financial Framework */}
          <div className="pt-10 border-t border-slate-50">
             <div className="flex items-center gap-3 mb-8">
                <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center"><IndianRupee className="w-4 h-4" /></div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Financial Framework</h3>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                   <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Proposed Fee (INR)</label>
                   <input type="text" value={formData.feesRange} onChange={e => setFormData({...formData, feesRange: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold shadow-inner" placeholder="e.g. 5000" />
                </div>
                <div>
                   <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Payment Window (Days)</label>
                   <div className="relative">
                      <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                      <input type="number" value={formData.paymentTerm} onChange={e => setFormData({...formData, paymentTerm: e.target.value})} className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold shadow-inner" />
                   </div>
                </div>
             </div>
          </div>

          {/* Section 4: Audit Protocols */}
          <div className="pt-10 border-t border-slate-50">
             <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" /> Internal Protocol Instructions
             </label>
             <textarea rows={5} required value={formData.tc} onChange={e => setFormData({...formData, tc: e.target.value})} className="w-full px-8 py-6 bg-slate-50 border border-slate-100 rounded-[2rem] font-bold text-slate-900 outline-none focus:ring-4 focus:ring-indigo-50 transition-all resize-none shadow-inner" placeholder="Outline the scope, security requirements, and mandatory findings for the auditor..." />
          </div>

          <div className="pt-10 flex items-center justify-between border-t border-slate-50">
             <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${formData.paymentReminder ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-300'}`}>
                   <BellRing className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Auto-Reminders Enabled</span>
             </div>
             <button type="submit" className="px-12 py-5 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-2xl shadow-indigo-100 active:scale-95 transition-all flex items-center gap-3">
               <ShieldCheck className="w-5 h-5 text-emerald-400" />
               Initialize Protocol
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuditForm;
