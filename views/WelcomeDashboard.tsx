
import React, { useState, useEffect } from 'react';
// Fix: Use namespace import for react-router-dom to resolve member export error
import * as RouterDOM from 'react-router-dom';
import { PlusCircle, CreditCard, Layout, Shield, ArrowRight, CheckCircle2, LayoutTemplate } from 'lucide-react';
import { User, AuditApp, SubscriptionType } from '../types';
import { getStoredApps } from '../services/mockData';

const { useNavigate } = RouterDOM;

interface WelcomeDashboardProps {
  user: User;
}

const WelcomeDashboard: React.FC<WelcomeDashboardProps> = ({ user }) => {
  const navigate = useNavigate();
  const [apps, setApps] = useState<AuditApp[]>([]);

  useEffect(() => {
    setApps(getStoredApps(user.id));
  }, [user.id]);

  const appLimitReached = user.subscription === SubscriptionType.FREE && apps.length >= 2;

  return (
    <div className="max-w-5xl mx-auto py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="mb-12">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-tight">
          Welcome, <span className="text-indigo-600">{user.name}</span>
        </h1>
        <p className="text-slate-500 font-medium text-lg mt-2">Professional Audit Control Center</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* CREATE APP CARD */}
        <button 
          onClick={() => navigate('/create-app')}
          className="group relative bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-100/50 hover:shadow-2xl hover:shadow-indigo-100 transition-all text-left overflow-hidden active:scale-[0.98]"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <Layout className="w-40 h-40 text-indigo-600 rotate-12" />
          </div>
          <div className="relative z-10">
            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
              <PlusCircle className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-3">Create App</h2>
            <p className="text-slate-500 font-medium leading-relaxed mb-8">Deploy a new specialized audit workspace with custom protocols and checklists.</p>
            <div className="inline-flex items-center gap-2 text-indigo-600 font-black uppercase tracking-widest text-xs">
              <span>Start Provisioning</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </button>

        {/* SUBSCRIPTION CARD */}
        <button 
          onClick={() => navigate('/subscription')}
          className="group relative bg-slate-900 p-10 rounded-[3rem] shadow-xl shadow-slate-200 hover:shadow-2xl hover:shadow-indigo-900/20 transition-all text-left overflow-hidden active:scale-[0.98]"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <Shield className="w-40 h-40 text-white -rotate-12" />
          </div>
          <div className="relative z-10">
            <div className="w-16 h-16 bg-white/10 text-white rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
              <CreditCard className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-white mb-3">Subscription</h2>
            <p className="text-slate-400 font-medium leading-relaxed mb-8">Manage your enterprise license, billing history, and scale your deployment limits.</p>
            <div className="inline-flex items-center gap-2 text-indigo-400 font-black uppercase tracking-widest text-xs">
              <span>View Premium Plans</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </button>
      </div>

      {/* RECENT ACTIVITY / STATS */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Instance Overview</h3>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
               <span className={`w-2 h-2 rounded-full ${user.subscription === SubscriptionType.PRO ? 'bg-emerald-500' : 'bg-indigo-500'}`} />
               {user.subscription} TIER
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fleet Usage</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">{apps.length}</span>
                <span className="text-slate-400 font-bold">/ {user.subscription === SubscriptionType.PRO ? '∞' : '2'} Apps</span>
              </div>
              <div className="mt-4 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${appLimitReached ? 'bg-amber-500' : 'bg-indigo-600'}`} 
                  style={{ width: `${user.subscription === SubscriptionType.PRO ? 100 : (apps.length / 2) * 100}%` }}
                />
              </div>
           </div>

           <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Security Status</p>
              <div className="flex items-center gap-3">
                <span className="text-xl font-bold text-slate-900">Encrypted</span>
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              </div>
              <p className="text-[10px] text-slate-400 font-medium mt-2">AES-256 VAULT ACTIVE</p>
           </div>

           <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Recent Instance</p>
              <div className="flex items-center gap-3">
                <LayoutTemplate className="w-5 h-5 text-slate-400" />
                <span className="text-sm font-bold text-slate-900 truncate">
                  {apps.length > 0 ? apps[apps.length-1].name : 'No active apps'}
                </span>
              </div>
              {apps.length > 0 && (
                <button onClick={() => navigate(`/app/${apps[apps.length-1].id}`)} className="text-[10px] text-indigo-600 font-black uppercase mt-2 hover:underline">Open Last Workspace</button>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeDashboard;
