
import React, { useState } from 'react';
// Fix: Use namespace import for react-router-dom to resolve member export error
import * as RouterDOM from 'react-router-dom';
import { 
  User as UserIcon, 
  Mail, 
  MapPin, 
  Fingerprint, 
  ShieldCheck, 
  ArrowLeft, 
  Edit3, 
  Shield, 
  CreditCard,
  CheckCircle2,
  LogOut,
  Camera,
  Save,
  ChevronRight,
  Zap,
  Calendar
} from 'lucide-react';
import { User as UserType } from '../types';
import { updateUserProfile } from '../services/mockData';

const { useNavigate } = RouterDOM;

interface ProfileProps {
  user: UserType;
  onRefreshUser: () => void;
  onLogout: () => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onRefreshUser, onLogout }) => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user.name,
    location: user.location || '',
    uniqueId: user.uniqueId || ''
  });
  const [saveLoading, setSaveLoading] = useState(false);

  const handleSave = async () => {
    setSaveLoading(true);
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 800));
    updateUserProfile(editForm);
    onRefreshUser();
    setIsEditing(false);
    setSaveLoading(false);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  const formatExpiry = (dateStr?: string) => {
    if (!dateStr) return 'Lifetime Access';
    return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 pb-24 max-w-5xl mx-auto font-inter">
      {/* PROFESSIONAL HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)} 
            className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all active:scale-95 text-slate-400 shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Identity Management</h1>
            <p className="text-slate-500 font-medium text-sm">Secure Auditor Profile & Workspace Analytics</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {isEditing ? (
            <>
              <button 
                onClick={() => setIsEditing(false)}
                className="px-6 py-3 bg-white text-slate-500 border border-slate-200 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                disabled={saveLoading}
                className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all disabled:opacity-50"
              >
                {saveLoading ? <span className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full" /> : <Save className="w-4 h-4" />}
                <span>Save Changes</span>
              </button>
            </>
          ) : (
            <button 
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: IDENTITY CARD (Profile Overview) */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-[3rem] shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden sticky top-8">
            <div className="bg-slate-900 p-12 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <ShieldCheck className="w-32 h-32 text-white rotate-12" />
              </div>
              <div className="relative z-10">
                <div className="group relative w-32 h-32 bg-white/10 rounded-[2.5rem] flex items-center justify-center text-white border border-white/20 mx-auto mb-6 backdrop-blur-md overflow-hidden transition-all">
                  <span className="text-4xl font-black tracking-tighter">{getInitials(user.name)}</span>
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <Camera className="w-6 h-6" />
                  </div>
                </div>
                {isEditing ? (
                  <input 
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white text-center font-bold outline-none focus:bg-white/20"
                    placeholder="Full Name"
                  />
                ) : (
                  <h2 className="text-2xl font-black text-white tracking-tight">{user.name}</h2>
                )}
                <p className="text-slate-400 font-medium text-sm mt-1">{user.email}</p>
                
                <div className="mt-6 inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 rounded-full border border-emerald-400/30">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                  <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">{user.subscription} License</span>
                </div>
              </div>
            </div>

            <div className="p-10 space-y-8">
              <div className="grid grid-cols-1 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-3 mb-1">
                    <Fingerprint className="w-4 h-4 text-slate-400" />
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">System Fingerprint</p>
                  </div>
                  {isEditing ? (
                    <input 
                      type="text"
                      value={editForm.uniqueId}
                      onChange={(e) => setEditForm({...editForm, uniqueId: e.target.value})}
                      className="w-full bg-transparent font-bold text-slate-900 outline-none border-b border-indigo-200"
                    />
                  ) : (
                    <p className="text-sm font-bold text-indigo-600 font-mono tracking-tight">{user.uniqueId || 'NOT_ASSIGNED'}</p>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-3 mb-1">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Work Location</p>
                  </div>
                  {isEditing ? (
                    <input 
                      type="text"
                      value={editForm.location}
                      onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                      className="w-full bg-transparent font-bold text-slate-900 outline-none border-b border-indigo-200"
                    />
                  ) : (
                    <p className="text-sm font-bold text-slate-900">{user.location || 'Global Headquarters'}</p>
                  )}
                </div>
              </div>

              <button 
                onClick={onLogout}
                className="w-full py-4 bg-red-50 text-red-600 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-red-100 transition-all border border-red-100"
              >
                <LogOut className="w-4 h-4" />
                <span>Secure Sign Out</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ACCOUNT INFORMATION & ACTIONS */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* ACCOUNT STATS PANEL */}
          <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="text-lg font-black text-slate-900 tracking-tight mb-8 flex items-center gap-3">
                <Shield className="w-5 h-5 text-indigo-600" />
                <span>Account Information</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 group hover:border-emerald-200 transition-all">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Subscription Tier</p>
                  <div className="flex items-center justify-between">
                    <p className={`text-2xl font-black ${user.subscription === 'PRO' ? 'text-emerald-600' : 'text-slate-900'}`}>{user.subscription}</p>
                    <div className={`p-2 rounded-xl ${user.subscription === 'PRO' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-400'}`}>
                      <CreditCard className="w-5 h-5" />
                    </div>
                  </div>
                  {user.subscription === 'PRO' && (
                    <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-emerald-600 uppercase tracking-widest bg-emerald-100/50 px-3 py-1.5 rounded-full w-fit">
                      <Calendar className="w-3 h-3" />
                      Ends: {formatExpiry(user.subscriptionExpiry)}
                    </div>
                  )}
                  {user.subscription !== 'PRO' && (
                    <button 
                      onClick={() => navigate('/subscription')}
                      className="mt-4 text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                    >
                      Upgrade to Pro <ChevronRight className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fleet Deployment</p>
                  <div className="flex items-center justify-between">
                    <p className="text-2xl font-black text-slate-900">{user.appCount} Apps</p>
                    <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
                      <Zap className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-600 rounded-full transition-all duration-1000" 
                      style={{ width: `${Math.min((user.appCount / 2) * 100, 100)}%` }} 
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* OPERATIONAL HUB (Navigation & Actions) */}
          <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm">
            <h3 className="text-lg font-black text-slate-900 tracking-tight mb-8 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <span>Operational Actions</span>
            </h3>

            <div className="space-y-4">
              <button 
                onClick={() => navigate('/subscription')}
                className="w-full flex items-center justify-between p-6 bg-slate-900 text-white rounded-[2rem] group hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
              >
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-indigo-400">
                    <Zap className="w-6 h-6 fill-current" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-black uppercase tracking-widest">Subscription Hub</p>
                    <p className="text-xs text-slate-400">Manage billing and tier limits</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button 
                onClick={() => navigate('/')}
                className="w-full flex items-center justify-between p-6 bg-white border border-slate-200 rounded-[2rem] group hover:bg-slate-50 transition-all"
              >
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-indigo-600 transition-colors">
                    <ArrowLeft className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-black uppercase tracking-widest text-slate-900">Workspace Fleet</p>
                    <p className="text-xs text-slate-400">Return to your audit dashboard</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-200 group-hover:translate-x-1 group-hover:text-indigo-600 transition-all" />
              </button>
            </div>
          </div>

          {/* FOOTER METRICS */}
          <div className="text-center pt-4">
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mb-1">Corporate Auth Node: PROD-RSA-4096</p>
            <p className="text-[9px] font-mono text-slate-400">Session ID: {user.id.toUpperCase()}</p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Profile;
