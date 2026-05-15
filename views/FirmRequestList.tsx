
import React, { useEffect, useState } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  ArrowLeft, History, Search, Calendar, Banknote, Hash, 
  Trash2, Edit3, ChevronRight, CheckCircle2, Lock, AlertTriangle, X, FileText, Clock
} from 'lucide-react';
import { getAppById, getAppSession, getAppFormEntries, updateFormEntryStatus, getAppUsers } from '../services/mockData';
import { AuditApp, AppUser, AuditFormEntry, AppUserRole } from '../types';

const { useParams, useNavigate } = RouterDOM;

const FirmRequestList: React.FC = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<AuditApp | null>(null);
  const [me, setMe] = useState<AppUser | null>(null);
  const [forms, setForms] = useState<AuditFormEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const refreshData = () => {
    if (!appId || !me) return;
    const all = getAppFormEntries(appId);
    const myName = me.name.trim().toLowerCase();
    
    // Console View: We filter to only show 'pending' or 'reviewed' forms. 
    // Completed forms (submitted) are filtered out to keep this workspace clean.
    setForms(all.filter(f => 
      f.firmName.trim().toLowerCase() === myName && 
      (f.status === 'pending' || f.status === 'reviewed')
    ));
  };

  useEffect(() => {
    if (appId) {
      const foundApp = getAppById(appId);
      const session = getAppSession(appId);
      if (!foundApp || !session) { navigate(`/app/${appId}/login`); return; }
      
      setApp(foundApp);
      setMe(session);
      refreshData();
    }
  }, [appId]);

  useEffect(() => {
    if (me) refreshData();
  }, [me]);

  const handleEdit = (e: React.MouseEvent, form: AuditFormEntry) => {
    e.stopPropagation();
    navigate(`/app/${appId}/firm-request/${form.id}`);
  };

  const handlePurge = (id: string) => {
    updateFormEntryStatus(id, 'deleted');
    setDeleteConfirm(null);
    refreshData();
  };

  if (!app || !me) return null;

  const filtered = forms.filter(f => 
    f.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-inter">
      <header className="bg-white border-b border-slate-200 px-10 py-6 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(`/app/${appId}/firm-dashboard`)} 
              className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:text-slate-900 transition-all border border-slate-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">Active Requests</h1>
              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Master Audit Log • {forms.length} Active</p>
            </div>
          </div>

          <div className="relative hidden md:block">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input 
              type="text" 
              placeholder="Search site location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-80 pl-12 pr-6 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none shadow-inner"
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-10 py-12">
        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden min-h-[500px]">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  <th className="px-10 py-6">Audit Site</th>
                  <th className="px-10 py-6">Fees (₹)</th>
                  <th className="px-10 py-6">Status</th>
                  <th className="px-10 py-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-10 py-40 text-center">
                       <div className="flex flex-col items-center gap-4 opacity-20">
                          <History className="w-16 h-16" />
                          <p className="text-sm font-black uppercase tracking-widest italic">No Active Handshakes Recorded</p>
                       </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((form) => (
                    <tr 
                      key={form.id} 
                      className="hover:bg-slate-50/80 transition-all group"
                    >
                      <td className="px-10 py-8">
                         <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-50 text-blue-600">
                               <FileText className="w-5 h-5" />
                            </div>
                            <div>
                               <p className="font-black text-slate-900 tracking-tight text-lg leading-none uppercase">{form.location}</p>
                               <p className="text-[10px] text-slate-400 font-bold mt-1.5 flex items-center gap-1.5">
                                  <Calendar className="w-3 h-3" /> {form.expectedDate}
                                </p>
                            </div>
                         </div>
                      </td>
                      <td className="px-10 py-8">
                         <div className="flex items-center gap-2 font-black text-slate-700">
                            <Banknote className="w-4 h-4 text-emerald-500" />
                            <span>{form.postEditFees || form.feesRange || 'Pending'}</span>
                         </div>
                      </td>
                      <td className="px-10 py-8">
                         <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter ${
                            form.status === 'pending' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 
                            'bg-blue-50 text-blue-600 border border-blue-100'
                         }`}>
                            {form.status === 'pending' ? 'Reviewing' : 'In Field'}
                         </span>
                      </td>
                      <td className="px-10 py-8">
                         <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={(e) => handleEdit(e, form)}
                              className="p-3 bg-white border border-slate-100 text-slate-400 rounded-xl hover:text-blue-600 hover:border-blue-200 transition-all group-hover:shadow-md"
                              title="View/Edit"
                            >
                               <ChevronRight className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => setDeleteConfirm(form.id)}
                              className="p-3 bg-white border border-slate-100 text-slate-300 rounded-xl hover:text-red-500 hover:border-red-100 transition-all group-hover:shadow-md"
                              title="Delete Request"
                            >
                               <Trash2 className="w-4 h-4" />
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
      </main>

      {deleteConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] p-12 max-w-sm w-full shadow-2xl text-center border border-slate-100 relative">
             <button onClick={() => setDeleteConfirm(null)} className="absolute top-8 right-8 text-slate-300 hover:text-slate-900"><X className="w-6 h-6" /></button>
             <div className="w-20 h-20 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner shadow-red-100">
               <AlertTriangle className="w-10 h-10" />
             </div>
             <h4 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight">Purge Request</h4>
             <p className="text-slate-500 font-medium mb-10 leading-relaxed text-sm italic">Are you sure you want to remove this audit request permanently?</p>
             <div className="space-y-3">
                <button onClick={() => handlePurge(deleteConfirm)} className="w-full py-4 bg-red-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-red-100 active:scale-95 transition-all">Confirm Delete</button>
                <button onClick={() => setDeleteConfirm(null)} className="w-full py-4 bg-white text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest">Cancel</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FirmRequestList;
