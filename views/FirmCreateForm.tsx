
import React, { useState, useEffect } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  ArrowLeft, LogOut, Save, MapPin, Calendar, Building2, Hash, IndianRupee, Clock, FileText, BellRing, CheckCircle2, Shield, AlertCircle, Lock, Crown
} from 'lucide-react';
import { getAppById, getAppSession, setAppSession, saveFormEntry, getAppEntryCount, getStoredUser } from '../services/mockData';
import { AuditApp, AppUser, SubscriptionType } from '../types';

const { useParams, useNavigate } = RouterDOM;

const FirmCreateForm: React.FC = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<AuditApp | null>(null);
  const [firmUser, setFirmUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [entryCount, setEntryCount] = useState(0);
  const [masterUser, setMasterUser] = useState(getStoredUser());

  const ENTRY_LIMIT = 700;
  
  // ACCURATE WORK: Priority to App-level unlimited flag, fallback to Global-level
  const isEntriesUnlimited = app?.unlimitedEntries === true || masterUser?.unlimitedEntries === true;
  const isLimitReached = !isEntriesUnlimited && entryCount >= ENTRY_LIMIT;

  const [formData, setFormData] = useState({
    firmName: '',
    location: '',
    expectedDate: '',
    adminCodes: '',
    feesRange: '',
    paymentTerm: '30',
    tc: '',
    paymentReminder: true
  });

  useEffect(() => {
    if (appId) {
      const foundApp = getAppById(appId);
      const session = getAppSession(appId);
      if (!foundApp) { navigate('/'); return; }
      if (!session) { navigate(`/app/${appId}/login`); return; }
      setApp(foundApp);
      setFirmUser(session);
      setFormData(prev => ({ ...prev, firmName: session.name }));
      setEntryCount(getAppEntryCount(appId));
      setMasterUser(getStoredUser());
    }
  }, [appId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appId || isLimitReached) return;

    setLoading(true);
    setTimeout(() => {
      saveFormEntry(appId, {
        ...formData,
        status: 'pending',
        isFutureDated: new Date(formData.expectedDate) > new Date()
      });
      setLoading(false);
      setShowSuccess(true);
      setTimeout(() => navigate(`/app/${appId}/firm-dashboard`), 2000);
    }, 1200);
  };

  if (!app || !firmUser) return null;

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-8">
        <div className="bg-white p-16 rounded-[4rem] text-center shadow-2xl border border-emerald-100 animate-in zoom-in duration-500">
          <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Request Submitted</h2>
          <p className="text-slate-500 font-medium">Audit request has been successfully recorded.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-inter">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-6 sticky top-0 z-40 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate(-1)} className="p-3 bg-slate-50 text-slate-400 hover:text-blue-600 rounded-2xl transition-all border border-slate-100">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <h1 className="text-xl font-black text-slate-900 tracking-tight">New Request</h1>
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Entry Limit: {isEntriesUnlimited ? 'Unlimited' : `${entryCount}/${ENTRY_LIMIT}`}</p>
          </div>
        </div>
        <button onClick={() => { setAppSession(appId!, null); navigate(`/app/${appId}/login`); }} className="p-3 text-slate-300 hover:text-red-500 transition-colors">
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <main className="max-w-4xl mx-auto mt-16 px-8">
        {isLimitReached && (
          <div className="mb-8 p-10 bg-amber-50 border-2 border-amber-200 rounded-[3rem] flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
             <div className="flex items-center gap-6">
                <Lock className="w-12 h-12 text-amber-600" />
                <div>
                   <h4 className="text-xl font-black text-slate-900 uppercase">Entries Exhausted</h4>
                   <p className="text-sm text-slate-500 font-medium">Your node has reached the 700 audit limit. Please unlock via Secret Panel.</p>
                </div>
             </div>
             <button onClick={() => navigate(`/app/${appId}/upgrade`)} className="px-10 py-5 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase">Upgrade Now</button>
          </div>
        )}

        <form onSubmit={handleSubmit} className={`bg-white p-12 rounded-[3.5rem] shadow-xl border border-slate-100 space-y-12 ${isLimitReached ? 'opacity-50 pointer-events-none' : ''}`}>
           <div className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Business Name</label>
                  <input required type="text" value={formData.firmName} onChange={e => setFormData({...formData, firmName: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-900" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Location</label>
                  <input required type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-900" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Audit Date</label>
                    <input required type="date" value={formData.expectedDate} onChange={e => setFormData({...formData, expectedDate: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900" />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Fee Estimate</label>
                    <input type="text" value={formData.feesRange} onChange={e => setFormData({...formData, feesRange: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900" placeholder="e.g. 5000" />
                 </div>
              </div>
           </div>
           <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl active:scale-95">
             Submit Audit Request
           </button>
        </form>
      </main>
    </div>
  );
};

export default FirmCreateForm;
