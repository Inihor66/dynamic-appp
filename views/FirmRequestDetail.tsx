
import React, { useState, useEffect } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  ArrowLeft, Save, Building2, MapPin, Calendar, Hash, IndianRupee, 
  Clock, FileText, BellRing, CheckCircle2, Lock, ShieldCheck, RefreshCw
} from 'lucide-react';
import { getAppById, getAppSession, getAppFormEntries, saveFormEntry } from '../services/mockData';
import { AuditApp, AppUser, AuditFormEntry } from '../types';

const { useParams, useNavigate } = RouterDOM;

const FirmRequestDetail: React.FC = () => {
  const { appId, entryId } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<AuditApp | null>(null);
  const [me, setMe] = useState<AppUser | null>(null);
  const [entry, setEntry] = useState<AuditFormEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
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
    if (appId && entryId) {
      const foundApp = getAppById(appId);
      const session = getAppSession(appId);
      const allEntries = getAppFormEntries(appId);
      const currentEntry = allEntries.find(e => e.id === entryId);

      if (!foundApp || !session || !currentEntry) { 
        navigate(`/app/${appId}/firm-dashboard`); 
        return; 
      }
      
      setApp(foundApp);
      setMe(session);
      setEntry(currentEntry);

      setFormData({
        firmName: currentEntry.firmName,
        location: currentEntry.location,
        expectedDate: currentEntry.expectedDate,
        adminCodes: currentEntry.adminCodes || '',
        feesRange: currentEntry.feesRange || '',
        paymentTerm: currentEntry.paymentTerm || '30',
        tc: currentEntry.tc || '',
        paymentReminder: currentEntry.paymentReminder ?? true
      });
    }
  }, [appId, entryId]);

  const isApproved = entry?.status !== 'pending';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appId || !entryId || isApproved) return;

    setLoading(true);
    setTimeout(() => {
      saveFormEntry(appId, {
        ...entry,
        ...formData,
        status: 'pending' // Re-ensure pending if edited
      });
      setLoading(false);
      setShowSuccess(true);
      // Redirect back to Dashboard Table as requested by user
      setTimeout(() => navigate(`/app/${appId}/firm-dashboard`), 2000);
    }, 1000);
  };

  if (!app || !me || !entry) return null;

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-8">
        <div className="bg-white p-16 rounded-[4rem] text-center shadow-2xl border border-emerald-100 animate-in zoom-in duration-500">
          <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Update Success</h2>
          <p className="text-slate-500 font-medium">Your audit request has been successfully updated.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-inter">
      <header className="bg-white border-b border-slate-200 px-10 py-6 sticky top-0 z-40 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate(-1)} className="p-3 bg-slate-50 text-slate-400 hover:text-indigo-600 rounded-2xl transition-all border border-slate-100">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">Request Details</h1>
            <div className="flex items-center gap-2">
               <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-[0.2em] ${isApproved ? 'bg-indigo-100 text-indigo-600' : 'bg-amber-100 text-amber-600'}`}>
                 {isApproved ? 'Admin Approved' : 'Review Pending'}
               </span>
               <span className="text-[10px] text-slate-300 font-black uppercase tracking-widest">• ID: {entry.id.toUpperCase()}</span>
            </div>
          </div>
        </div>

        {isApproved && (
           <div className="hidden md:flex items-center gap-3 px-5 py-2.5 bg-slate-900 text-white rounded-2xl shadow-xl shadow-slate-200">
              <Lock className="w-4 h-4 text-indigo-400" />
              <span className="text-[10px] font-black uppercase tracking-widest">Locked: Read Only</span>
           </div>
        )}
      </header>

      <main className="max-w-4xl mx-auto mt-12 px-8">
        <form onSubmit={handleSubmit} className={`bg-white p-12 rounded-[3.5rem] shadow-xl border border-slate-100 space-y-12 transition-all ${isApproved ? 'opacity-80' : ''}`}>
          
          <div className="space-y-10">
             {/* Section 1: Identity */}
             <div className="space-y-8">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center"><Building2 className="w-4 h-4" /></div>
                   <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Organization Metrics</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Entity Identity</label>
                      <input 
                        disabled={isApproved}
                        required 
                        type="text" 
                        value={formData.firmName}
                        onChange={e => setFormData({...formData, firmName: e.target.value})}
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 transition-all disabled:bg-slate-50/50 disabled:text-slate-400" 
                      />
                   </div>
                   <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Assigned Location</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input 
                          disabled={isApproved}
                          required 
                          type="text" 
                          value={formData.location}
                          onChange={e => setFormData({...formData, location: e.target.value})}
                          className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 transition-all disabled:bg-slate-50/50 disabled:text-slate-400" 
                        />
                      </div>
                   </div>
                </div>
             </div>

             {/* Section 2: Chrono & Auth */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-50">
                <div>
                   <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Filing Date</label>
                   <div className="relative">
                     <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                     <input 
                       disabled={isApproved}
                       required 
                       type="date" 
                       value={formData.expectedDate}
                       onChange={e => setFormData({...formData, expectedDate: e.target.value})}
                       className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 transition-all disabled:bg-slate-50/50 disabled:text-slate-400" 
                     />
                   </div>
                </div>
                <div>
                   <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Admin Auth Link Code</label>
                   <div className="relative">
                     <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                     <input 
                       disabled={isApproved}
                       type="text" 
                       value={formData.adminCodes}
                       onChange={e => setFormData({...formData, adminCodes: e.target.value})}
                       className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-2xl font-bold text-indigo-600 outline-none focus:ring-2 focus:ring-blue-500 transition-all disabled:bg-slate-50/50 disabled:text-indigo-300" 
                       placeholder="Default System Code"
                     />
                   </div>
                </div>
             </div>

             {/* Section 3: Commercials */}
             <div className="pt-8 border-t border-slate-50">
                <div className="flex items-center gap-3 mb-8">
                   <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center"><IndianRupee className="w-4 h-4" /></div>
                   <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Financial Reminders</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Fee Estimate</label>
                      <input 
                        disabled={isApproved}
                        type="text" 
                        value={formData.feesRange}
                        onChange={e => setFormData({...formData, feesRange: e.target.value})}
                        className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 transition-all disabled:bg-slate-50/50 disabled:text-slate-400" 
                      />
                   </div>
                   <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">Credit Window (Days)</label>
                      <div className="relative">
                        <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input 
                          disabled={isApproved}
                          type="number" 
                          value={formData.paymentTerm}
                          onChange={e => setFormData({...formData, paymentTerm: e.target.value})}
                          className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 transition-all disabled:bg-slate-50/50 disabled:text-slate-400" 
                        />
                      </div>
                   </div>
                </div>
             </div>

             {/* Section 4: Narrative */}
             <div className="pt-8 border-t border-slate-50">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1 flex items-center gap-2">
                   <FileText className="w-3.5 h-3.5" /> Site Protocols / Internal Instructions
                </label>
                <textarea 
                  disabled={isApproved}
                  rows={5} 
                  value={formData.tc}
                  onChange={e => setFormData({...formData, tc: e.target.value})}
                  className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none disabled:bg-slate-50/50 disabled:text-slate-400 italic" 
                />
             </div>
          </div>

          <div className="pt-10 border-t border-slate-50 flex items-center justify-between">
             <div className="flex items-center gap-2 text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span className="text-[10px] font-black uppercase tracking-widest">End-to-End Vault Protected</span>
             </div>
             {!isApproved ? (
                <button 
                  type="submit" 
                  disabled={loading}
                  className="px-10 py-5 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-3 shadow-xl hover:bg-slate-800 transition-all active:scale-95"
                >
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {loading ? 'Processing...' : 'Save Updated Request'}
                </button>
             ) : (
                <div className="px-8 py-4 bg-indigo-50 text-indigo-600 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2">
                   <Lock className="w-4 h-4" /> Finalized: Changes Disabled
                </div>
             )}
          </div>
        </form>
      </main>
    </div>
  );
};

export default FirmRequestDetail;
