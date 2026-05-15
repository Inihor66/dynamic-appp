
import React, { useState, useEffect } from 'react';
import * as RouterDOM from 'react-router-dom';
import { Layout, ArrowRight, Sparkles, ShieldCheck, AlertCircle } from 'lucide-react';
import { User, AuditApp, SubscriptionType, AppUserRole } from '../types';
import { saveNewApp, getStoredApps } from '../services/mockData';

const { useNavigate } = RouterDOM;

interface AppCreationProps {
  user: User;
  onRefreshUser: () => void;
}

const AppCreation: React.FC<AppCreationProps> = ({ user, onRefreshUser }) => {
  const [appName, setAppName] = useState('');
  const [limitReached, setLimitReached] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const apps = getStoredApps(user.id);
    // If user has 'unlimitedApps' flag unlocked, ignore the count
    if (!user.unlimitedApps && user.subscription === SubscriptionType.FREE && apps.length >= 2) {
      setLimitReached(true);
    } else {
      setLimitReached(false);
    }
  }, [user]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName.trim() || limitReached) return;
    
    const newAppId = Math.random().toString(36).substr(2, 9);
    const newApp: AuditApp = {
      id: newAppId,
      userId: user.id,
      name: appName.trim(),
      type: 'Enterprise Audit',
      createdAt: new Date().toISOString(),
      status: 'active',
      // If user has 'unlimitedEntries' flag, pass it to the app level too
      unlimitedEntries: user.unlimitedEntries
    };

    saveNewApp(newApp);
    onRefreshUser();
    navigate(`/app/${newAppId}/signup?role=${AppUserRole.ADMIN}`);
  };

  if (limitReached) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[3rem] p-10 text-center shadow-xl border border-slate-100">
          <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-3xl flex items-center justify-center mb-6 mx-auto">
            <AlertCircle className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">App Limit Reached</h2>
          <p className="mt-4 text-slate-500 font-medium leading-relaxed">
            Free accounts are restricted to <span className="font-bold text-slate-900">2 applications</span>. Please upgrade to Enterprise Pro or use the Secret Panel to unlock unlimited workspaces.
          </p>
          <div className="mt-10 space-y-3">
            <button 
              onClick={() => navigate('/subscription')}
              className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all flex items-center justify-center space-x-2 shadow-xl shadow-indigo-100"
            >
              <span>View Upgrade Hub</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button 
              onClick={() => navigate('/')}
              className="w-full py-5 text-slate-400 font-bold hover:text-slate-600 transition-colors"
            >
              Back to Fleet Control
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-3 bg-indigo-100 text-indigo-600 rounded-2xl mb-4 shadow-sm">
          <Sparkles className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none">New Audit Node</h1>
        <p className="mt-4 text-slate-500 font-medium text-lg italic">Initializing secure environment parameters...</p>
      </div>

      <div className="bg-white p-12 rounded-[3.5rem] shadow-2xl border border-slate-100">
        <form onSubmit={handleCreate} className="space-y-8">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Instance Identity</label>
            <div className="relative">
              <Layout className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300" />
              <input
                autoFocus
                type="text"
                required
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="w-full pl-14 pr-6 py-5 rounded-2xl border-2 border-slate-100 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none text-xl font-bold transition-all placeholder:text-slate-200"
                placeholder="e.g. South Branch Audit"
              />
            </div>
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 px-8 py-5 border-2 border-slate-100 text-slate-400 font-black rounded-2xl hover:bg-slate-50 transition-all text-[10px] uppercase tracking-widest"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!appName.trim()}
              className="flex-[2] bg-slate-900 text-white font-black py-5 rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3 shadow-xl active:scale-[0.98] text-[10px] uppercase tracking-widest"
            >
              Establish Node
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AppCreation;
