
import React, { useEffect, useState } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  MessageSquare, ShieldCheck, LayoutDashboard, LogOut, Plus, Trash2, Edit, AlertTriangle, ArrowLeft, Share2, Check, Clock, Briefcase, UserCircle, History, CheckCircle2, FileStack, ClipboardList, Copy, X, CalendarDays
} from 'lucide-react';
import { AuditApp, AppUser, AuditFormEntry, SubscriptionType } from '../types';
import { getAppById, getAppSession, setAppSession, getAppFormEntries, updateFormEntryStatus, getStoredUser } from '../services/mockData';

const { useParams, useNavigate } = RouterDOM;

const AuditWorkspace: React.FC = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<AuditApp | null>(null);
  const [me, setMe] = useState<AppUser | null>(null);
  const [forms, setForms] = useState<AuditFormEntry[]>([]);
  const [masterUser, setMasterUser] = useState(getStoredUser());
  const [activeTab, setActiveTab] = useState<'hub' | 'pending' | 'total' | 'ongoing' | 'completed'>('hub');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [shareModal, setShareModal] = useState<AuditFormEntry | null>(null);

  const refreshWorkspace = () => {
    if (appId) {
      const foundApp = getAppById(appId);
      const session = getAppSession(appId);
      if (!foundApp) { navigate('/'); return; }
      if (!session || session.role !== 'ADMIN') { navigate(`/app/${appId}/login?role=ADMIN`); return; }
      
      setApp(foundApp);
      setMe(session);
      setForms(getAppFormEntries(appId));
      setMasterUser(getStoredUser());
    }
  };

  useEffect(() => {
    refreshWorkspace();
    window.addEventListener('AUDIT_PRO_PLAN_UPDATED', refreshWorkspace);
    return () => window.removeEventListener('AUDIT_PRO_PLAN_UPDATED', refreshWorkspace);
  }, [appId, activeTab]);

  const handleLogout = () => {
    setAppSession(appId!, null);
    navigate('/'); 
  };

  const formatExpiry = (dateStr?: string) => {
    if (!dateStr) return 'Lifetime Access';
    const date = new Date(dateStr);
    if (date < new Date()) return 'EXPIRED';
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const AuditTable = () => {
    let data = forms;
    let title = "All Audit Logs";
    if (activeTab === 'pending') { data = pendingApps; title = "New Requests"; }
    else if (activeTab === 'ongoing') { data = ongoingAudits; title = "Working in Field"; }
    else if (activeTab === 'completed') { data = completedReports; title = "Finished Audits"; }

    return (
      <div className="animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between mb-8">
           <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{title}</h3>
           <span className="px-5 py-1.5 bg-white border border-slate-100 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-400">
             {data.length} Total
           </span>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <th className="px-10 py-5">Firm & Location</th>
                  <th className="px-10 py-5">Due Date</th>
                  <th className="px-10 py-5 text-center">Status</th>
                  <th className="px-10 py-5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {data.length === 0 ? (
                  <tr><td colSpan={4} className="px-10 py-20 text-center text-slate-300 font-bold italic">No records here yet.</td></tr>
                ) : (
                  data.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-10 py-6">
                        <p className="font-black text-slate-900 tracking-tight">{entry.location}</p>
                        <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-widest">{entry.firmName}</p>
                      </td>
                      <td className="px-10 py-6"><div className="flex items-center gap-2 text-slate-500 text-sm font-bold"><Clock className="w-4 h-4 text-slate-200" />{entry.expectedDate}</div></td>
                      <td className="px-10 py-6 text-center">
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter ${entry.status === 'pending' ? 'bg-amber-50 text-amber-600' : entry.status === 'reviewed' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                          {entry.status === 'pending' ? 'Needs Review' : entry.status === 'reviewed' ? 'In Progress' : 'Done'}
                        </span>
                      </td>
                      <td className="px-10 py-6">
                        <div className="flex items-center justify-center gap-2">
                          {entry.status === 'reviewed' && (
                            <button onClick={() => setShareModal(entry)} className="p-2.5 text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm" title="Share Form with Student"><Share2 className="w-4 h-4" /></button>
                          )}
                          <button onClick={() => entry.status === 'submitted' ? navigate(`/app/${appId}/report/${entry.id}`) : navigate(`/app/${appId}/edit/${entry.id}`)} className="p-2.5 text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm" title="Review Setup"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => setDeleteConfirm(entry.id)} className="p-2.5 text-red-600 bg-red-50 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm" title="Delete"><Trash2 className="w-4 h-4" /></button>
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
  };

  if (!app || !me) return null;

  const today = new Date().toISOString().split('T')[0];
  const pendingApps = forms.filter(f => f.status === 'pending');
  const ongoingAudits = forms.filter(f => f.status === 'reviewed' && f.expectedDate >= today);
  const completedReports = forms.filter(f => f.status === 'submitted');

  // CRITICAL: Granular Check - Platform Pro OR My specific AppUser Node is unlocked
  const isPlatformPro = masterUser?.subscription === SubscriptionType.PRO && !(new Date(masterUser?.subscriptionExpiry || '') < new Date());
  const isMyNodeUnlimited = me?.isUnlocked === true && !(new Date(me?.nodeExpiry || '') < new Date());

  const isActive = isPlatformPro || isMyNodeUnlimited;

  return (
    <div className="min-h-screen bg-slate-50 flex font-inter text-slate-900">
      <aside className="w-80 bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen z-50">
        <div className="p-10 border-b border-slate-50">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-200"><ShieldCheck className="w-6 h-6" /></div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Workspace Admin</p>
              <h1 className="text-sm font-black text-slate-900 truncate w-40 uppercase tracking-tighter leading-none">{me.uniqueCode || app.name}</h1>
            </div>
          </div>

          <div className={`mb-8 p-4 rounded-2xl border flex items-center gap-3 transition-all duration-500 ${isActive ? 'bg-emerald-50 border-emerald-100 text-emerald-700 shadow-sm shadow-emerald-100' : 'bg-indigo-50 border-indigo-100 text-indigo-700'}`}>
            {isActive ? <ShieldCheck className="w-5 h-5 shrink-0 animate-in zoom-in" /> : <Clock className="w-5 h-5 shrink-0" />}
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest leading-none mb-1">{isActive ? 'ADMIN PRO ACTIVE' : 'FREE'} LICENSE</p>
              <p className="text-[10px] font-bold">
                {isActive ? `Exp: ${formatExpiry(isPlatformPro ? masterUser?.subscriptionExpiry : me?.nodeExpiry)}` : 'Limit: 700 Entries'}
              </p>
            </div>
          </div>

          <button onClick={() => navigate(`/app/${appId}/profile`)} className="w-full p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl flex items-center gap-4 border border-slate-100 transition-all text-left">
             <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-300 border border-slate-100 shadow-sm"><UserCircle className="w-6 h-6" /></div>
             <div><p className="text-xs font-black text-slate-900 truncate">Settings</p><p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">My Account</p></div>
          </button>
        </div>
        <nav className="flex-1 p-6 space-y-2">
          <button onClick={() => setActiveTab('hub')} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'hub' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}><LayoutDashboard className="w-5 h-5" /> Hub</button>
          <button onClick={() => setActiveTab('total')} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'total' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}><ClipboardList className="w-5 h-5" /> Audits</button>
          <button onClick={() => navigate(`/app/${appId}/chat`)} className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all"><MessageSquare className="w-5 h-5" /> Chat Room</button>
        </nav>
        <div className="p-8 border-t border-slate-50"><button onClick={handleLogout} className="w-full flex items-center justify-center gap-3 py-4 bg-red-50 text-red-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all shadow-sm"><LogOut className="w-4 h-4" /> Sign Out</button></div>
      </aside>

      <main className="flex-1 p-16 overflow-y-auto">
        {activeTab === 'hub' ? (
          <div className="animate-in fade-in duration-500 max-w-6xl">
            <header className="mb-12"><h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase leading-none mb-3">Audit Hub</h2><p className="text-slate-500 font-medium text-lg tracking-tight">Managing {forms.length} shared audit nodes.</p></header>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
               <button onClick={() => setActiveTab('pending')} className="p-8 bg-amber-50 border border-amber-100 rounded-[2.5rem] text-left hover:scale-[1.02] transition-transform">
                  <div className="flex items-center justify-between mb-4"><History className="w-6 h-6 text-amber-600" /><span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">New</span></div>
                  <p className="text-3xl font-black text-slate-900">{pendingApps.length}</p><p className="text-xs font-bold text-slate-500 uppercase mt-1">Pending Approval</p>
               </button>
               <button onClick={() => setActiveTab('ongoing')} className="p-8 bg-blue-50 border border-blue-100 rounded-[2.5rem] text-left hover:scale-[1.02] transition-transform">
                  <div className="flex items-center justify-between mb-4"><Clock className="w-6 h-6 text-blue-600" /><span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Active</span></div>
                  <p className="text-3xl font-black text-slate-900">{ongoingAudits.length}</p><p className="text-xs font-bold text-slate-500 uppercase mt-1">Live in Field</p>
               </button>
               <button onClick={() => setActiveTab('completed')} className="p-8 bg-emerald-50 border border-emerald-100 rounded-[2.5rem] text-left hover:scale-[1.02] transition-transform">
                  <div className="flex items-center justify-between mb-4"><CheckCircle2 className="w-6 h-6 text-emerald-600" /><span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Done</span></div>
                  <p className="text-3xl font-black text-slate-900">{completedReports.length}</p><p className="text-xs font-bold text-slate-500 uppercase mt-1">Total Completed</p>
               </button>
               <div className="p-8 bg-slate-900 border border-slate-800 rounded-[2.5rem] text-left">
                  <div className="flex items-center justify-between mb-4"><FileStack className="w-6 h-6 text-slate-400" /><span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Master</span></div>
                  <p className="text-3xl font-black text-white">{isActive ? '∞' : forms.length}</p><p className="text-xs font-bold text-slate-500 uppercase mt-1">Audit Entries</p>
               </div>
            </div>
          </div>
        ) : <AuditTable />}
      </main>
    </div>
  );
};

export default AuditWorkspace;
