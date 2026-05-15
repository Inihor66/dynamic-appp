
import React, { useState, useEffect } from 'react';
import { Plus, Layout, ArrowRight, Crown, ShieldCheck, PlayCircle, Briefcase, Calendar } from 'lucide-react';
import { User, AuditApp, SubscriptionType } from '../types';
import { getStoredApps, getStoredUser } from '../services/mockData';
import * as RouterDOM from 'react-router-dom';

const { useNavigate } = RouterDOM;

interface DashboardProps {
  user: User;
  onRefreshUser: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user: initialUser, onRefreshUser }) => {
  const [apps, setApps] = useState<AuditApp[]>([]);
  const [user, setUser] = useState(initialUser);
  const navigate = useNavigate();

  const syncState = () => {
    const freshUser = getStoredUser();
    if (freshUser) {
      setUser(freshUser);
      setApps(getStoredApps(freshUser.id));
    }
    onRefreshUser();
  };

  useEffect(() => {
    syncState();
    
    // Auto-sync UI on plan upgrade event
    window.addEventListener('AUDIT_PRO_PLAN_UPDATED', syncState);
    return () => window.removeEventListener('AUDIT_PRO_PLAN_UPDATED', syncState);
  }, [initialUser.id]);

  const handleCreateClick = () => navigate('/create-app');
  const handleAppClick = (appId: string) => navigate(`/app/${appId}/dashboard`);
  
  const handleTestJoin = (e: React.MouseEvent, appId: string) => {
    e.stopPropagation();
    navigate(`/app/${appId}/join`);
  };

  const formatExpiry = (dateStr?: string) => {
    if (!dateStr) return 'Lifetime Access';
    return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <div className="animate-in fade-in duration-500 pb-20 font-inter">
      <header className="mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-4 mb-4">
             <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none">Workspaces</h1>
             {user.subscription === SubscriptionType.PRO && (
               <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100 shadow-sm animate-in zoom-in duration-500">
                  <ShieldCheck className="w-5 h-5" />
                  <div className="text-left">
                     <p className="text-[10px] font-black uppercase tracking-widest leading-none">Pro Active</p>
                     <p className="text-[8px] font-bold uppercase opacity-70 mt-1">Expiry: {formatExpiry(user.subscriptionExpiry)}</p>
                  </div>
               </div>
             )}
          </div>
          <p className="text-slate-500 font-medium text-lg">Managing {apps.length} high-security audit environments.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
           <button 
             onClick={handleCreateClick}
             className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center space-x-3 active:scale-95"
           >
             <Plus className="w-5 h-5" />
             <span>New Audit App</span>
           </button>
        </div>
      </header>

      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
        <div className="px-10 py-8 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Audit Nodes</h2>
          {user.subscription === SubscriptionType.FREE && apps.length >= 2 && (
             <span className="text-[9px] font-black text-amber-600 bg-amber-50 px-3 py-1 rounded-full uppercase tracking-widest border border-amber-100">Plan Limit Reached</span>
          )}
        </div>

        {apps.length === 0 ? (
          <div className="p-24 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
              <Briefcase className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">No Apps Created Yet</h3>
            <p className="text-slate-500 mt-2 font-medium">Deploy your first workspace to start auditing.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
            {apps.map((app) => (
              <div 
                key={app.id}
                className="group p-8 hover:bg-slate-50 border border-slate-100 rounded-[2.5rem] transition-all flex flex-col h-full bg-white shadow-sm"
              >
                <div className="flex items-center justify-between mb-8">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                    <Layout className="w-6 h-6" />
                  </div>
                  <button 
                    onClick={(e) => handleTestJoin(e, app.id)}
                    className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all shadow-md active:scale-90"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Join Link
                  </button>
                </div>
                <h3 className="text-xl font-bold text-slate-900">{app.name}</h3>
                <div className="mt-2 text-xs font-medium text-slate-400 flex items-center gap-2">
                   <Calendar className="w-3.5 h-3.5" />
                   {new Date(app.createdAt).toLocaleDateString()}
                </div>
                
                <div className="mt-10 pt-6 border-t border-slate-50">
                   <button onClick={() => handleAppClick(app.id)} className="w-full flex items-center justify-between font-bold text-sm text-indigo-600 group-hover:gap-3 transition-all">
                      <span>Launch Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                   </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
