
import React, { useEffect, useState } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  LogOut, Briefcase, FileCheck, UserCircle, GraduationCap, ChevronRight, MessageSquare
} from 'lucide-react';
import { getAppById, getAppSession, setAppSession, getAppFormEntries } from '../services/mockData';
import { AuditApp, AppUser, AppUserRole } from '../types';

const { useParams, useNavigate } = RouterDOM;

const StudentDashboard: React.FC = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<AuditApp | null>(null);
  const [me, setMe] = useState<AppUser | null>(null);
  const [availableCount, setAvailableCount] = useState(0);
  const [reportCount, setReportCount] = useState(0);

  useEffect(() => {
    if (appId) {
      const foundApp = getAppById(appId);
      const session = getAppSession(appId);
      if (!foundApp) { navigate('/'); return; }
      if (!session || session.role !== AppUserRole.STUDENT) { navigate(`/app/${appId}/login?role=STUDENT`); return; }
      
      setApp(foundApp);
      setMe(session);
      
      const allForms = getAppFormEntries(appId);
      setAvailableCount(allForms.filter(f => f.status === 'reviewed').length);
      setReportCount(allForms.filter(f => f.status === 'submitted' && f.studentId === session.id).length);
    }
  }, [appId]);

  const handleLogout = () => {
    if (appId) {
      setAppSession(appId, null);
      navigate(`/app/${appId}/join`);
    }
  };

  if (!app || !me) return null;

  return (
    <div className="min-h-screen bg-slate-50 font-inter text-slate-900">
      <header className="bg-slate-900 border-b border-slate-800 px-8 py-5 flex items-center justify-between sticky top-0 z-50 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-900/40">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-black text-white tracking-tight leading-none uppercase">{me.name}</h1>
            <div className="flex items-center gap-2 mt-1">
               <p className="text-[10px] text-orange-500 font-black uppercase tracking-widest">Field Investigator</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate(`/app/${appId}/chat`)} 
            className="p-3 bg-white/5 text-white/40 hover:text-white hover:bg-white/10 rounded-2xl transition-all"
            title="Direct Chats"
          >
            <MessageSquare className="w-5 h-5" />
          </button>
          <button 
            onClick={() => navigate(`/app/${appId}/profile`)} 
            className="p-3 bg-white/5 text-white/40 hover:text-white rounded-2xl transition-all"
            title="Profile"
          >
            <UserCircle className="w-5 h-5" />
          </button>
          <button 
            onClick={handleLogout} 
            className="p-3 text-white/20 hover:text-red-500 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-8 py-12">
        <div className="mb-12">
          <h2 className="text-5xl font-black text-slate-900 tracking-tighter mb-2 uppercase">Investigator Hub</h2>
          <p className="text-slate-500 text-lg font-medium italic">Active workspace: {app.name}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <button 
            onClick={() => navigate(`/app/${appId}/work-list`)}
            className="group h-card h-card-hover bg-white p-10 flex flex-col items-start gap-10 border-2 border-transparent hover:border-blue-100"
          >
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-[1.5rem] flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
              <Briefcase className="w-8 h-8" />
            </div>
            <div className="text-left flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Available Jobs</h3>
                <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-[10px] font-black">{availableCount}</span>
              </div>
              <p className="text-slate-500 font-medium leading-relaxed">Select a site to begin auditing procedures.</p>
            </div>
            <div className="w-full pt-6 border-t border-slate-50 flex items-center justify-between text-blue-600">
               <span className="text-[10px] font-black uppercase tracking-widest">Open Work List</span>
               <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          <button 
            onClick={() => navigate(`/app/${appId}/report-list`)}
            className="group h-card h-card-hover bg-white p-10 flex flex-col items-start gap-10 border-2 border-transparent hover:border-emerald-100"
          >
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-[1.5rem] flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
              <FileCheck className="w-8 h-8" />
            </div>
            <div className="text-left flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">My History</h3>
                <span className="px-3 py-1 bg-emerald-600 text-white rounded-full text-[10px] font-black">{reportCount}</span>
              </div>
              <p className="text-slate-500 font-medium leading-relaxed">History of your completed reports.</p>
            </div>
            <div className="w-full pt-6 border-t border-slate-50 flex items-center justify-between text-emerald-600">
               <span className="text-[10px] font-black uppercase tracking-widest">View Archives</span>
               <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
