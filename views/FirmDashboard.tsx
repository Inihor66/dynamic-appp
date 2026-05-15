
import React, { useEffect, useState } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  LogOut, Plus, MessageSquare, ArrowRight, Building2, 
  FileText, UserCircle, ChevronRight, ClipboardList, CheckCircle2, 
  History, MapPin, Calendar, Banknote, Clock, ShieldCheck, LayoutDashboard,
  FileStack, Sparkles
} from 'lucide-react';
import { getAppById, getAppSession, setAppSession, getAppFormEntries, getStoredUser } from '../services/mockData';
import { AuditApp, AppUser, AuditFormEntry, SubscriptionType } from '../types';

const { useParams, useNavigate } = RouterDOM;

const FirmDashboard: React.FC = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<AuditApp | null>(null);
  const [me, setMe] = useState<AppUser | null>(null);
  const [forms, setForms] = useState<AuditFormEntry[]>([]);
  const [masterUser, setMasterUser] = useState(getStoredUser());
  const [activeView, setActiveView] = useState<'hub' | 'active' | 'completed'>('hub');

  const refreshData = () => {
    if (appId) {
      const foundApp = getAppById(appId);
      const session = getAppSession(appId);
      if (!foundApp) { navigate('/'); return; }
      if (!session || session.role !== 'FIRM') { navigate(`/app/${appId}/login?role=FIRM`); return; }
      
      setApp(foundApp);
      setMe(session);
      setForms(getAppFormEntries(appId));
      setMasterUser(getStoredUser());
    }
  };

  useEffect(() => {
    refreshData();
    window.addEventListener('AUDIT_PRO_PLAN_UPDATED', refreshData);
    return () => window.removeEventListener('AUDIT_PRO_PLAN_UPDATED', refreshData);
  }, [appId]);

  const handleLogout = () => {
    if (appId) {
      setAppSession(appId, null);
      navigate(`/app/${appId}/join`);
    }
  };

  if (!app || !me) return null;

  // Granular License Check
  const isPlatformPro = masterUser?.subscription === SubscriptionType.PRO && !(new Date(masterUser?.subscriptionExpiry || '') < new Date());
  const isFirmNodeUnlimited = me?.isUnlocked === true && !(new Date(me?.nodeExpiry || '') < new Date());
  const isActive = isPlatformPro || isFirmNodeUnlimited;

  // Filter logic for the firm's specific forms
  const myForms = forms.filter(f => f.firmName.trim().toLowerCase() === me.name.trim().toLowerCase());
  const activeRequests = myForms.filter(f => f.status === 'pending' || f.status === 'reviewed');
  const completedAudits = myForms.filter(f => f.status === 'submitted');

  const formatExpiry = (dateStr?: string) => {
    if (!dateStr) return 'Lifetime Access';
    const date = new Date(dateStr);
    if (date < new Date()) return 'EXPIRED';
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const RequestTable = ({ data, title }: { data: AuditFormEntry[], title: string }) => (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
         <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{title}</h3>
         <button onClick={() => setActiveView('hub')} className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2 hover:underline">
           <LayoutDashboard className="w-3 h-3" /> Back to Hub
         </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                <th className="px-10 py-5">Audit Site</th>
                <th className="px-10 py-5">Due Date</th>
                <th className="px-10 py-5">Status</th>
                <th className="px-10 py-5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.length === 0 ? (
                <tr><td colSpan={4} className="px-10 py-20 text-center text-slate-300 font-bold italic">No records found.</td></tr>
              ) : (
                data.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-10 py-6">
                      <p className="font-black text-slate-900 tracking-tight uppercase">{entry.location}</p>
                      <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-widest">₹{entry.postEditFees || entry.feesRange || 'Pending'}</p>
                    </td>
                    <td className="px-10 py-6">
                       <div className="flex items-center gap-2 text-slate-500 text-sm font-bold">
                          <Clock className="w-4 h-4 text-slate-200" />
                          {entry.expectedDate}
                       </div>
                    </td>
                    <td className="px-10 py-6">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter ${entry.status === 'pending' ? 'bg-amber-50 text-amber-600' : entry.status === 'reviewed' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                        {entry.status === 'pending' ? 'Reviewing' : entry.status === 'reviewed' ? 'In Field' : 'Completed'}
                      </span>
                    </td>
                    <td className="px-10 py-6">
                      <div className="flex items-center justify-center">
                        <button onClick={() => navigate(`/app/${appId}/firm-request/${entry.id}`)} className="p-3 bg-white border border-slate-100 text-slate-400 rounded-xl hover:text-indigo-600 hover:border-indigo-200 transition-all">
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex font-inter text-slate-900">
      {/* SIDEBAR */}
      <aside className="w-80 bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen z-50">
        <div className="p-10 border-b border-slate-50">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-100"><Building2 className="w-6 h-6" /></div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Firm Partner</p>
              <h1 className="text-sm font-black text-slate-900 truncate w-40 uppercase tracking-tighter leading-none">{me.name}</h1>
            </div>
          </div>

          <div className={`mb-8 p-4 rounded-2xl border flex items-center gap-3 transition-all duration-500 ${isActive ? 'bg-emerald-50 border-emerald-100 text-emerald-700 shadow-sm shadow-emerald-100' : 'bg-indigo-50 border-indigo-100 text-indigo-700'}`}>
            {isActive ? <ShieldCheck className="w-5 h-5 shrink-0 animate-in zoom-in" /> : <Clock className="w-5 h-5 shrink-0" />}
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest leading-none mb-1">{isActive ? 'PRO ACTIVE' : 'FREE TIER'}</p>
              <p className="text-[10px] font-bold">
                {isActive ? `Exp: ${formatExpiry(isPlatformPro ? masterUser?.subscriptionExpiry : me?.nodeExpiry)}` : 'Limited Access'}
              </p>
            </div>
          </div>

          <button onClick={() => navigate(`/app/${appId}/profile`)} className="w-full p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl flex items-center gap-4 border border-slate-100 transition-all text-left">
             <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-300 border border-slate-100 shadow-sm"><UserCircle className="w-6 h-6" /></div>
             <div><p className="text-xs font-black text-slate-900 truncate">Settings</p><p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">My Node</p></div>
          </button>
        </div>

        <nav className="flex-1 p-6 space-y-2">
          <button onClick={() => setActiveView('hub')} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeView === 'hub' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}><LayoutDashboard className="w-5 h-5" /> Hub</button>
          <button onClick={() => setActiveView('active')} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeView === 'active' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}><ClipboardList className="w-5 h-5" /> Requests</button>
          <button onClick={() => navigate(`/app/${appId}/chat`)} className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all"><MessageSquare className="w-5 h-5" /> Chat Room</button>
        </nav>

        <div className="p-8 border-t border-slate-50">
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-3 py-4 bg-red-50 text-red-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all shadow-sm"><LogOut className="w-4 h-4" /> Sign Out</button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-16 overflow-y-auto">
        {activeView === 'hub' ? (
          <div className="animate-in fade-in duration-500 max-w-6xl">
            <header className="mb-12">
               <div className="flex items-center gap-4 mb-4">
                  <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase leading-none">Firm Hub</h2>
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-xl"><Sparkles className="w-6 h-6" /></div>
               </div>
               <p className="text-slate-500 font-medium text-lg tracking-tight">Enterprise workspace for {me.name}.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
               {/* 1. INITIALIZE REQUEST (NEW) */}
               <button onClick={() => navigate(`/app/${appId}/firm-create`)} className="p-8 bg-blue-600 text-white rounded-[2.5rem] text-left hover:scale-[1.02] transition-transform shadow-2xl shadow-blue-200">
                  <div className="flex items-center justify-between mb-4"><Plus className="w-6 h-6" /><span className="text-[10px] font-black uppercase tracking-widest opacity-60">Action</span></div>
                  <p className="text-2xl font-black">Initialize</p>
                  <p className="text-xs font-bold uppercase mt-1 opacity-80">Audit Request</p>
               </button>

               {/* 2. ACTIVE REQUESTS */}
               <button onClick={() => setActiveView('active')} className="p-8 bg-amber-50 border border-amber-100 rounded-[2.5rem] text-left hover:scale-[1.02] transition-transform">
                  <div className="flex items-center justify-between mb-4"><History className="w-6 h-6 text-amber-600" /><span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Status</span></div>
                  <p className="text-3xl font-black text-slate-900">{activeRequests.length}</p>
                  <p className="text-xs font-bold text-slate-500 uppercase mt-1">Active Requests</p>
               </button>

               {/* 3. COMPLETED AUDITS */}
               <button onClick={() => setActiveView('completed')} className="p-8 bg-emerald-50 border border-emerald-100 rounded-[2.5rem] text-left hover:scale-[1.02] transition-transform">
                  <div className="flex items-center justify-between mb-4"><CheckCircle2 className="w-6 h-6 text-emerald-600" /><span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Finalized</span></div>
                  <p className="text-3xl font-black text-slate-900">{completedAudits.length}</p>
                  <p className="text-xs font-bold text-slate-500 uppercase mt-1">Closed Reports</p>
               </button>

               {/* 4. CHAT CENTER */}
               <button onClick={() => navigate(`/app/${appId}/chat`)} className="p-8 bg-slate-900 text-white rounded-[2.5rem] text-left hover:scale-[1.02] transition-transform group">
                  <div className="flex items-center justify-between mb-4"><MessageSquare className="w-6 h-6 text-indigo-400" /><span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Nodes</span></div>
                  <p className="text-2xl font-black">Chat Room</p>
                  <p className="text-xs font-bold opacity-50 uppercase mt-1 flex items-center gap-2">Secure Link <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" /></p>
               </button>
            </div>

            {/* RECENT RECORDS PREVIEW */}
            <div className="mt-16">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-8 ml-2">Snapshot Ledger</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {myForms.slice(0, 4).map(f => (
                    <div key={f.id} onClick={() => navigate(`/app/${appId}/firm-request/${f.id}`)} className="p-6 bg-white rounded-3xl border border-slate-100 flex items-center justify-between cursor-pointer hover:border-indigo-200 transition-all shadow-sm">
                       <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${f.status === 'submitted' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}><FileStack className="w-5 h-5" /></div>
                          <div><p className="font-black text-slate-900 text-sm uppercase truncate w-32">{f.location}</p><p className="text-[9px] text-slate-400 font-bold uppercase">{f.expectedDate}</p></div>
                       </div>
                       <span className={`text-[8px] font-black uppercase px-2 py-1 rounded ${f.status === 'submitted' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-50 text-indigo-600'}`}>{f.status}</span>
                    </div>
                  ))}
                  {myForms.length === 0 && <div className="col-span-full py-10 text-center text-slate-300 font-black uppercase italic text-xs tracking-widest">Registry Empty</div>}
               </div>
            </div>
          </div>
        ) : activeView === 'active' ? (
          <RequestTable data={activeRequests} title="Active Audit Requests" />
        ) : (
          <RequestTable data={completedAudits} title="Finalized Master Reports" />
        )}
      </main>
    </div>
  );
};

export default FirmDashboard;
