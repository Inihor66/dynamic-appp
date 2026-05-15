
import React, { useEffect, useState } from 'react';
import * as RouterDOM from 'react-router-dom';
import { Building2, GraduationCap, ArrowLeft, ArrowRight, ShieldCheck, Globe, Download, Smartphone, Info, Apple, Monitor, X } from 'lucide-react';
import { getAppById } from '../services/mockData';
import { AuditApp, AppUserRole } from '../types';

const { useParams, useNavigate } = RouterDOM;

const AppJoin: React.FC = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<AuditApp | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    if (appId) {
      const found = getAppById(appId);
      if (found) setApp(found);
      else navigate('/');
    }

    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsStandalone(true);
    }

    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      console.log('Install prompt captured');
    };
    
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, [appId]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsStandalone(true);
      }
    } else {
      setShowInstallGuide(true);
    }
  };

  if (!app) return null;

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-6 font-inter relative">
      <div className="max-w-2xl w-full animate-in fade-in duration-700">
        <div className="flex items-center justify-between mb-10">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-slate-400 font-bold hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Exit
          </button>
          
          {!isStandalone && (
            <button 
              onClick={handleInstallClick}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 transition-all"
            >
              <Download className="w-4 h-4" /> 
              Install App
            </button>
          )}
        </div>

        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
             <Globe className="w-3 h-3" /> Secure Gateway
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight uppercase leading-none">{app.name}</h1>
          <p className="text-slate-500 text-lg font-medium italic">Join this workspace as a partner or auditor</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button 
            onClick={() => navigate(`/app/${appId}/login?role=${AppUserRole.FIRM}`)}
            className="h-card h-card-hover text-left flex flex-col gap-6 group border-2 border-transparent hover:border-blue-100"
          >
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-inner">
              <Building2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Business / Firm</h3>
              <p className="text-sm text-slate-500 font-medium mt-1">Audit your sites & get reports.</p>
            </div>
            <div className="mt-auto flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest group-hover:gap-3 transition-all">
              <span>Sign In / Join</span>
              <ArrowRight className="w-3 h-3" />
            </div>
          </button>

          <button 
            onClick={() => navigate(`/app/${appId}/login?role=${AppUserRole.STUDENT}`)}
            className="h-card h-card-hover text-left flex flex-col gap-6 group border-2 border-transparent hover:border-orange-100"
          >
            <div className="w-16 h-16 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-all shadow-inner">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Auditor / Student</h3>
              <p className="text-sm text-slate-500 font-medium mt-1">Accept jobs & upload evidence.</p>
            </div>
            <div className="mt-auto flex items-center gap-2 text-[10px] font-black text-orange-600 uppercase tracking-widest group-hover:gap-3 transition-all">
              <span>Sign In / Join</span>
              <ArrowRight className="w-3 h-3" />
            </div>
          </button>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-100 flex items-center justify-center gap-3 text-slate-300">
           <ShieldCheck className="w-4 h-4 text-emerald-500" />
           <span className="text-[10px] font-black uppercase tracking-widest">End-to-End Encryption Active</span>
        </div>
      </div>

      {/* INSTALL GUIDE MODAL */}
      {showInstallGuide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white rounded-[3rem] w-full max-w-lg overflow-hidden shadow-2xl">
              <header className="p-8 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                 <h4 className="font-black text-slate-900 uppercase text-sm tracking-widest">Installation Guide</h4>
                 <button onClick={() => setShowInstallGuide(false)} className="p-2 text-slate-300 hover:text-slate-900 transition-colors">
                    <X className="w-6 h-6" />
                 </button>
              </header>
              <div className="p-10 space-y-8">
                 <div className="flex gap-5">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0"><Smartphone className="w-6 h-6" /></div>
                    <div>
                       <h5 className="font-bold text-slate-900 mb-1">For Android / Chrome</h5>
                       <p className="text-sm text-slate-500">Tap the <span className="font-black">three dots (⋮)</span> in your browser and select <span className="text-indigo-600 font-bold">"Install App"</span> or <span className="font-bold">"Add to Home Screen"</span>.</p>
                    </div>
                 </div>
                 <div className="flex gap-5">
                    <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center shrink-0"><Apple className="w-6 h-6" /></div>
                    <div>
                       <h5 className="font-bold text-slate-900 mb-1">For iPhone / Safari</h5>
                       <p className="text-sm text-slate-500">Tap the <span className="font-black">Share icon (⎙)</span> at bottom and scroll down to select <span className="text-indigo-600 font-bold">"Add to Home Screen"</span>.</p>
                    </div>
                 </div>
                 <div className="flex gap-5">
                    <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-2xl flex items-center justify-center shrink-0"><Monitor className="w-6 h-6" /></div>
                    <div>
                       <h5 className="font-bold text-slate-900 mb-1">For Desktop / PC</h5>
                       <p className="text-sm text-slate-500">Click the <span className="font-black">App Icon</span> in your URL address bar or select <span className="text-indigo-600 font-bold">"Install"</span> from browser menu.</p>
                    </div>
                 </div>
                 <button onClick={() => setShowInstallGuide(false)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95">Got it, Let's go!</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default AppJoin;