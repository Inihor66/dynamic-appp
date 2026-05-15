
import React, { useEffect, useState } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  ArrowRight, 
  FileText, 
  Trash2, 
  AlertTriangle,
  Search,
  Briefcase,
  Banknote,
  Clock
} from 'lucide-react';
import { getAppById, getAppSession, getAppFormEntries, updateFormEntryStatus } from '../services/mockData';
import { AuditApp, AppUser, AuditFormEntry } from '../types';

const { useParams, useNavigate } = RouterDOM;

interface StudentWorkListProps {
  type: 'available' | 'reports';
}

const StudentWorkList: React.FC<StudentWorkListProps> = ({ type }) => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<AuditApp | null>(null);
  const [studentUser, setStudentUser] = useState<AppUser | null>(null);
  const [forms, setForms] = useState<AuditFormEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    if (appId) {
      const foundApp = getAppById(appId);
      const session = getAppSession(appId);
      if (!foundApp || !session) { navigate(`/app/${appId}/login`); return; }
      
      setApp(foundApp);
      setStudentUser(session);
      refreshData();
    }
  }, [appId, type]);

  const refreshData = () => {
    if (!appId) return;
    const all = getAppFormEntries(appId);
    if (type === 'available') {
      setForms(all.filter(f => f.status === 'reviewed'));
    } else {
      const session = getAppSession(appId);
      setForms(all.filter(f => f.status === 'submitted' && f.studentId === session?.id));
    }
  };

  const handlePurgeReport = (entryId: string) => {
    updateFormEntryStatus(entryId, 'deleted');
    setDeleteConfirm(null);
    refreshData();
  };

  // Fixed Navigation: explicit path to avoid app exit
  const handleBack = () => {
    navigate(`/app/${appId}/student-dashboard`);
  };

  if (!app || !studentUser) return null;

  const filtered = forms.filter(f => 
    f.firmName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-inter">
      <header className="bg-white border-b border-slate-200 px-10 py-6 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={handleBack} 
              className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:text-slate-900 transition-all border border-slate-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-black text-slate-900 leading-tight uppercase tracking-tight">
                {type === 'available' ? 'Job Market' : 'Audit History'}
              </h1>
              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{type === 'available' ? 'Find New Sites' : 'Archived Results'}</p>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input 
              type="text" 
              placeholder="Search Site or Firm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-80 pl-12 pr-6 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-indigo-50 outline-none transition-all shadow-inner"
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-10 py-12">
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <th className="px-10 py-6">Firm Entity</th>
                  <th className="px-10 py-6">Audit Site</th>
                  <th className="px-10 py-6">Audit Date</th>
                  <th className="px-10 py-6">Fixed Fee</th>
                  <th className="px-10 py-6 text-center">Lifecycle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-10 py-40 text-center">
                       <div className="flex flex-col items-center gap-4">
                          <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200">
                             {type === 'available' ? <Briefcase className="w-12 h-12" /> : <FileText className="w-12 h-12" />}
                          </div>
                          <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No entries found</p>
                       </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-10 py-8">
                        <p className="font-black text-slate-900 tracking-tight text-lg leading-none uppercase">{entry.firmName}</p>
                      </td>
                      <td className="px-10 py-8">
                         <div className="flex items-center gap-2 text-slate-500 font-bold">
                            <MapPin className="w-4 h-4 text-indigo-400" />
                            <span>{entry.location}</span>
                         </div>
                      </td>
                      <td className="px-10 py-8">
                         <div className="flex items-center gap-2 text-slate-500 font-bold">
                            <Clock className="w-4 h-4 text-amber-400" />
                            <div className="flex flex-col">
                               <span className="text-xs">{type === 'available' ? 'Deadline:' : 'Completed:'}</span>
                               <span className="text-slate-900 font-black tracking-tight">{type === 'available' ? entry.expectedDate : (entry.auditDate ? new Date(entry.auditDate).toLocaleDateString() : 'Pending')}</span>
                            </div>
                         </div>
                      </td>
                      <td className="px-10 py-8">
                         <div className="flex items-center gap-2 text-emerald-600 font-black">
                            <Banknote className="w-4 h-4" />
                            <span>₹{entry.postEditFees || 'N/A'}</span>
                         </div>
                      </td>
                      <td className="px-10 py-8">
                         <div className="flex items-center justify-center">
                            {type === 'available' ? (
                              <button 
                                onClick={() => navigate(`/app/${appId}/execute/${entry.id}`)}
                                className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-3 hover:bg-slate-800 transition-all active:scale-95 shadow-xl shadow-slate-200"
                              >
                                <span>Execute Audit</span>
                                <ArrowRight className="w-4 h-4" />
                              </button>
                            ) : (
                              <div className="flex items-center gap-2">
                                <button 
                                  onClick={() => navigate(`/app/${appId}/report/${entry.id}`)}
                                  className="p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                                  title="View Report"
                                >
                                  <FileText className="w-5 h-5" />
                                </button>
                                <button 
                                  onClick={() => setDeleteConfirm(entry.id)}
                                  className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                                  title="Delete Record"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </div>
                            )}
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
          <div className="bg-white rounded-[3rem] p-12 max-w-sm w-full shadow-2xl text-center border border-slate-100">
             <div className="w-20 h-20 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner shadow-red-100">
               <AlertTriangle className="w-10 h-10" />
             </div>
             <h4 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight">Purge Records</h4>
             <p className="text-slate-500 font-medium mb-10 leading-relaxed text-sm italic">This will remove the report permanently.</p>
             <div className="space-y-3">
                <button onClick={() => handlePurgeReport(deleteConfirm)} className="w-full py-4 bg-red-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-red-100 active:scale-95 transition-all">Confirm Delete</button>
                <button onClick={() => setDeleteConfirm(null)} className="w-full py-4 bg-white text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest">Cancel</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentWorkList;
