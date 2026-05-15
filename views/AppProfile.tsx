
import React, { useEffect, useState, useRef } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  User as UserIcon, 
  LogOut, 
  ChevronRight, 
  Shield, 
  Mail, 
  Fingerprint, 
  ArrowLeft,
  Crown,
  Zap,
  Camera,
  Trash2,
  Save,
  Loader2,
  Hash
} from 'lucide-react';
import { AuditApp, AppUser, AppUserRole } from '../types';
import { getAppById, getAppSession, setAppSession, updateAppUser } from '../services/mockData';

const { useParams, useNavigate } = RouterDOM;

const AppProfile: React.FC = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<AuditApp | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    uniqueId: ''
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (appId) {
      const foundApp = getAppById(appId);
      const session = getAppSession(appId);
      
      if (!foundApp) { navigate('/'); return; }
      if (!session) { navigate(`/app/${appId}/login`); return; }
      
      setApp(foundApp);
      setAppUser(session);
      setEditForm({
        name: session.name,
        email: session.email,
        uniqueId: session.uniqueId
      });
    }
  }, [appId]);

  const handleLogout = () => {
    if (appId) {
      setAppSession(appId, null);
      navigate('/');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && appId && appUser) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        updateAppUser(appId, appUser.id, { photoUrl: base64 });
        setAppUser(prev => prev ? { ...prev, photoUrl: base64 } : null);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    if (appId && appUser) {
      updateAppUser(appId, appUser.id, { photoUrl: undefined });
      setAppUser(prev => prev ? { ...prev, photoUrl: undefined } : null);
    }
  };

  const handleSaveChanges = async () => {
    if (!appId || !appUser) return;
    setSaveLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    updateAppUser(appId, appUser.id, editForm);
    setAppUser({ ...appUser, ...editForm });
    setIsEditing(false);
    setSaveLoading(false);
  };

  if (!app || !appUser) return null;

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 font-inter">
      <div className="px-6 py-4 border-b border-slate-200 bg-white flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm">Back</span>
        </button>
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-600" />
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Profile Configuration</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <div className="lg:col-span-4">
            <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/40 border border-slate-100 p-10 text-center">
              <div className="relative group w-48 h-48 mx-auto mb-8">
                <div className="w-full h-full rounded-full overflow-hidden bg-slate-100 border-4 border-white shadow-2xl relative">
                  {appUser.photoUrl ? (
                    <img src={appUser.photoUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-900 text-white text-5xl font-black">
                      {getInitials(appUser.name)}
                    </div>
                  )}
                  
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white"
                  >
                    <Camera className="w-8 h-8 mb-2" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Change Photo</span>
                  </div>
                </div>

                {appUser.photoUrl && (
                  <button 
                    onClick={removePhoto}
                    className="absolute bottom-2 right-2 p-3 bg-red-600 text-white rounded-full shadow-lg hover:bg-red-700 transition-all scale-0 group-hover:scale-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handlePhotoUpload} 
                  className="hidden" 
                  accept="image/*" 
                />
              </div>

              <h2 className="text-2xl font-black text-slate-900 mb-1 uppercase tracking-tight">{appUser.name}</h2>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-10">
                {appUser.role} Portal
              </div>

              <button 
                onClick={handleLogout}
                className="w-full py-4 border-2 border-slate-100 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all active:scale-95"
              >
                Sign Out from Workspace
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-10">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Identity Credentials</h3>
                {isEditing ? (
                  <div className="flex gap-2">
                    <button onClick={() => setIsEditing(false)} className="px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900">Cancel</button>
                    <button onClick={handleSaveChanges} disabled={saveLoading} className="px-6 py-2 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-lg">
                      {saveLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                      Sync Changes
                    </button>
                  </div>
                ) : (
                  <button onClick={() => setIsEditing(true)} className="px-6 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-black text-[10px] uppercase tracking-widest border border-indigo-100 hover:bg-indigo-100 transition-all">Edit Info</button>
                )}
              </div>

              <div className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="relative">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                      <UserIcon className="w-3 h-3" /> Full Name
                    </p>
                    {isEditing ? (
                      <input type="text" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-indigo-600 outline-none transition-all" />
                    ) : (
                      <p className="text-xl font-black text-slate-900 uppercase tracking-tight">{appUser.name}</p>
                    )}
                  </div>

                  {appUser.role === AppUserRole.ADMIN && appUser.uniqueCode && (
                    <div className="relative">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                        <Hash className="w-3 h-3 text-indigo-500" /> Admin Sharing Code
                      </p>
                      <div className="px-6 py-4 bg-indigo-600 text-white rounded-2xl font-black text-lg tracking-widest shadow-xl shadow-indigo-100">
                        {appUser.uniqueCode}
                      </div>
                      <p className="text-[9px] text-slate-400 font-bold mt-2 uppercase tracking-widest">Share this with firms to receive joint audit forms.</p>
                    </div>
                  )}
                </div>

                <div className="relative border-t border-slate-50 pt-8">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                    <Mail className="w-3 h-3" /> Email Address
                  </p>
                  {isEditing ? (
                    <input type="email" value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-indigo-600 outline-none transition-all" />
                  ) : (
                    <p className="text-xl font-black text-slate-900 truncate">{appUser.email}</p>
                  )}
                </div>

                <div className="relative border-t border-slate-50 pt-8">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                    <Fingerprint className="w-3 h-3" /> System Identifier
                  </p>
                  {isEditing ? (
                    <input type="text" value={editForm.uniqueId} onChange={e => setEditForm({...editForm, uniqueId: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-indigo-600 focus:ring-2 focus:ring-indigo-600 outline-none transition-all font-mono" />
                  ) : (
                    <p className="text-xl font-black text-indigo-600 tracking-tighter font-mono">{appUser.uniqueId.toUpperCase()}</p>
                  )}
                </div>
              </div>
            </div>

            {/* ONLY SHOW UPGRADE CARD FOR ADMIN AND FIRM ROLES */}
            {appUser.role !== AppUserRole.STUDENT && (
              <div className="bg-slate-900 rounded-[3rem] p-10 relative overflow-hidden group shadow-2xl">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-all">
                  <Crown className="w-40 h-40 text-white rotate-12" />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-indigo-500 rounded-[2rem] flex items-center justify-center text-white shadow-xl">
                      <Zap className="w-8 h-8 fill-current" />
                    </div>
                    <div className="text-left">
                      <h4 className="text-xl font-black text-white tracking-tight uppercase">Workspace Tier</h4>
                      <p className="text-sm text-slate-400 font-medium mt-1">Check your current feature limitations.</p>
                    </div>
                  </div>
                  <button onClick={() => navigate(`/app/${appId}/upgrade`)} className="px-8 py-4 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:bg-slate-50 transition-all shadow-xl">
                    <span>Upgrade License</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppProfile;
