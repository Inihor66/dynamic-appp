
import React, { useState } from 'react';
import * as RouterDOM from 'react-router-dom';
import { LayoutDashboard, CreditCard, LogOut, ShieldCheck, MessageCircle, User as UserIcon, CalendarDays, Lock, X, ArrowRight, ShieldAlert } from 'lucide-react';
import { User, SubscriptionType } from '../types';

const { useNavigate, useLocation } = RouterDOM;

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [clickCount, setClickCount] = useState(0);
  const [showSecretAuth, setShowSecretAuth] = useState(false);
  const [secretPass, setSecretPass] = useState('');
  const [error, setError] = useState(false);

  if (!user) return <>{children}</>;

  const menuItems = [
    { name: 'Fleet Control', path: '/', icon: LayoutDashboard },
    { name: 'Licensing', path: '/subscription', icon: CreditCard },
    { name: 'My Profile', path: '/profile', icon: UserIcon },
  ];

  const handleWhatsAppHelp = () => {
    const phoneNumber = "9422332475";
    const message = encodeURIComponent("Hello, I need assistance with my AuditPro account.");
    window.open(`https://wa.me/91${phoneNumber}?text=${message}`, '_blank');
  };

  const handleSecretTrigger = () => {
    const newCount = clickCount + 1;
    if (newCount >= 7) {
      setClickCount(0);
      setShowSecretAuth(true);
    } else {
      setClickCount(newCount);
      // Reset count if not clicked again within 3 seconds
      setTimeout(() => setClickCount(0), 3000);
    }
  };

  const verifySecretCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (secretPass === '2754') {
      setShowSecretAuth(false);
      setSecretPass('');
      setError(false);
      navigate('/admin-portal-secret');
    } else {
      setError(true);
      setSecretPass('');
      setTimeout(() => setError(false), 2000);
    }
  };

  const formatExpiry = (dateStr?: string) => {
    if (!dateStr) return 'Lifetime Access';
    return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC]">
      {/* SECRET AUTH OVERLAY */}
      {showSecretAuth && (
        <div className="fixed inset-0 z-[2000] bg-slate-950 flex items-center justify-center p-6 backdrop-blur-xl">
           <div className="max-w-sm w-full bg-slate-900 border border-white/10 p-10 rounded-[3rem] shadow-2xl text-center animate-in zoom-in duration-300">
              <button onClick={() => setShowSecretAuth(false)} className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
              
              <div className="w-20 h-20 bg-indigo-600/20 text-indigo-500 rounded-3xl flex items-center justify-center mx-auto mb-8 ring-1 ring-indigo-500/30">
                 <Lock className="w-10 h-10" />
              </div>

              <h2 className="text-xl font-black text-white uppercase tracking-[0.2em] mb-2">Backdoor Access</h2>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-10">Restricted Developer Node</p>

              <form onSubmit={verifySecretCode} className="space-y-6">
                 <div className="relative">
                    <input 
                       autoFocus
                       type="password" 
                       value={secretPass}
                       onChange={(e) => setSecretPass(e.target.value)}
                       placeholder="ENTER PROTOCOL CODE" 
                       className={`w-full bg-black/40 border ${error ? 'border-red-500 ring-4 ring-red-500/20' : 'border-white/10'} rounded-2xl px-6 py-5 text-center text-xl font-black tracking-[0.5em] text-white outline-none focus:border-indigo-500 transition-all placeholder:text-slate-800 placeholder:tracking-normal placeholder:text-xs`}
                    />
                    {error && <p className="text-red-500 text-[10px] font-black uppercase mt-3 tracking-widest animate-bounce">Access Denied</p>}
                 </div>

                 <button 
                    type="submit"
                    className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black uppercase text-xs tracking-[0.2em] transition-all shadow-xl shadow-indigo-900/40 flex items-center justify-center gap-3"
                 >
                    <span>Initialize Hub</span>
                    <ArrowRight className="w-4 h-4" />
                 </button>
              </form>
              
              <div className="mt-12 flex items-center justify-center gap-2 text-slate-600">
                 <ShieldAlert className="w-3 h-3" />
                 <span className="text-[9px] font-black uppercase tracking-widest">Unauthorized Access is Logged</span>
              </div>
           </div>
        </div>
      )}

      {/* Platform Sidebar */}
      <aside className="w-full md:w-72 bg-slate-950 text-white flex-shrink-0 relative flex flex-col">
        <div 
          onClick={handleSecretTrigger}
          className="p-8 flex items-center space-x-4 cursor-pointer select-none group active:scale-95 transition-transform"
        >
          <div className="bg-indigo-600 p-2.5 rounded-2xl group-active:bg-indigo-500 transition-colors shadow-lg shadow-indigo-900/40">
            <ShieldCheck className="w-7 h-7 text-white" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tighter block leading-none">AuditPro</span>
            <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mt-1 block">Platform Hub</span>
          </div>
        </div>

        <nav className="mt-4 px-6 space-y-2 flex-1">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center space-x-3 px-5 py-4 rounded-2xl transition-all duration-300 ${
                location.pathname === item.path
                  ? 'bg-white text-slate-900 shadow-xl shadow-black/10'
                  : 'text-slate-500 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-bold text-sm uppercase tracking-wider">{item.name}</span>
            </button>
          ))}
          
          <div className="pt-8">
            <button
              onClick={handleWhatsAppHelp}
              className="w-full flex items-center space-x-3 px-5 py-4 rounded-2xl text-emerald-400 hover:bg-emerald-500/10 transition-colors border border-emerald-500/20"
            >
              <MessageCircle className="w-5 h-5" />
              <span className="font-black text-xs uppercase tracking-widest">Cloud Support</span>
            </button>
          </div>
        </nav>

        <div className="p-6">
           <div className="p-6 bg-slate-900 rounded-[2rem] border border-white/5 shadow-2xl">
             <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Master Node</span>
                <span className={`w-2.5 h-2.5 rounded-full ${user.subscription === SubscriptionType.PRO ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-indigo-500 animate-pulse'}`} />
             </div>
             <p className="text-sm font-black text-white truncate">{user.name}</p>
             <div className="mt-1">
                <p className={`text-[10px] font-black uppercase inline-flex items-center gap-1.5 ${user.subscription === SubscriptionType.PRO ? 'text-emerald-400' : 'text-indigo-400'}`}>
                  {user.subscription === SubscriptionType.PRO && <ShieldCheck className="w-3 h-3" />}
                  {user.subscription} License
                </p>
                {user.subscription === SubscriptionType.PRO && (
                  <p className="text-[9px] font-bold text-slate-500 uppercase mt-1 flex items-center gap-1.5">
                    <CalendarDays className="w-3 h-3" />
                    Exp: {formatExpiry(user.subscriptionExpiry)}
                  </p>
                )}
             </div>
             
             <button
              onClick={onLogout}
              className="w-full flex items-center justify-center space-x-2 mt-6 py-3 bg-white/5 hover:bg-red-500/10 hover:text-red-500 text-slate-500 rounded-xl transition-all text-xs font-black uppercase tracking-widest"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
           </div>
        </div>
      </aside>

      {/* Platform Content Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-12">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
