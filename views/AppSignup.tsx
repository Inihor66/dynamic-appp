
import React, { useState, useEffect } from 'react';
import * as RouterDOM from 'react-router-dom';
import { User, Mail, Lock, ArrowRight, Shield, MapPin, Phone, CreditCard, GraduationCap, Building2, Fingerprint, ChevronLeft, AlertCircle, Hash } from 'lucide-react';
import { getAppById, registerAppUser, setAppSession } from '../services/mockData';
import { AuditApp, AppUserRole } from '../types';

const { useParams, useNavigate, Link, useLocation } = RouterDOM;

const AppSignup: React.FC = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [app, setApp] = useState<AuditApp | null>(null);
  const [error, setError] = useState('');
  
  const queryParams = new URLSearchParams(location.search);
  const initialRole = (queryParams.get('role') as AppUserRole) || AppUserRole.STUDENT;

  const [formData, setFormData] = useState({
    name: '',
    uniqueId: '',
    uniqueCode: '', // Only for Admins
    email: '',
    password: '',
    whatsappNumber: '',
    phoneNo: '',
    aadharNo: '',
    location: ''
  });
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (appId) {
      const found = getAppById(appId);
      if (found) setApp(found);
      else navigate('/');
    }
  }, [appId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appId) return;
    
    setLoading(true);
    setError('');

    setTimeout(() => {
      const result: any = registerAppUser(appId, { 
        ...formData, 
        role: initialRole,
        uniqueId: formData.uniqueId || `UID-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
        uniqueCode: initialRole === AppUserRole.ADMIN ? formData.uniqueCode.toUpperCase().trim() : undefined
      });
      
      if (result.error === 'ALREADY_EXISTS') {
        setError("This account already exists. Please Sign In instead.");
        setLoading(false);
        return;
      }

      if (result.error === 'CODE_EXISTS') {
        setError("This Unique Code is already taken by another admin. Please choose a different one.");
        setLoading(false);
        return;
      }

      setAppSession(appId, result);
      setLoading(false);
      
      if (initialRole === AppUserRole.ADMIN) navigate(`/app/${appId}/dashboard`);
      else if (initialRole === AppUserRole.FIRM) navigate(`/app/${appId}/firm-dashboard`);
      else navigate(`/app/${appId}/student-dashboard`);
    }, 1000);
  };

  if (!app) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 font-inter text-slate-900">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-black mb-2 uppercase tracking-tight">{app.name}</h1>
          <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
            initialRole === AppUserRole.ADMIN ? 'bg-slate-900 text-white' :
            initialRole === AppUserRole.FIRM ? 'bg-blue-600/10 text-blue-600' : 'bg-orange-600/10 text-orange-600'
          }`}>
            Create {initialRole} Account
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
          <button 
            onClick={() => navigate(`/app/${appId}/join`)}
            className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase mb-8 hover:text-indigo-600 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Go Back
          </button>

          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-100 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-1.5 ml-1">Your Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-50 border border-slate-100 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 font-bold text-sm transition-all" placeholder="Enter name" />
              </div>
            </div>

            {initialRole === AppUserRole.ADMIN && (
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1.5 ml-1">Admin Unique Code</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  <input required type="text" value={formData.uniqueCode} onChange={e => setFormData({...formData, uniqueCode: e.target.value})} className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-50 border border-slate-100 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 font-black uppercase text-sm transition-all" placeholder="E.G. HUB-01" />
                </div>
                <p className="text-[9px] text-slate-400 font-medium mt-2 px-1">This code allows firms to share forms with your admin group.</p>
              </div>
            )}

            {initialRole === AppUserRole.STUDENT && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1.5 ml-1">Phone</label>
                  <input required type="tel" value={formData.phoneNo} onChange={e => setFormData({...formData, phoneNo: e.target.value})} className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold" placeholder="Number" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1.5 ml-1">Aadhar</label>
                  <input required type="text" value={formData.aadharNo} onChange={e => setFormData({...formData, aadharNo: e.target.value})} className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold" placeholder="Aadhar No" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-1.5 ml-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-50 border border-slate-100 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 font-bold text-sm transition-all" placeholder="email@example.com" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-1.5 ml-1">Create Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-50 border border-slate-100 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 font-bold text-sm transition-all" placeholder="••••••••" />
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white font-black py-4 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 mt-6 active:scale-95 disabled:opacity-50 shadow-xl shadow-slate-200">
              <span>{loading ? 'Processing...' : 'Create Account Now'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          <div className="mt-8 text-center border-t border-slate-50 pt-6">
             <p className="text-xs text-slate-500 font-medium">
               Already have an account?{' '}
               <Link to={`/app/${appId}/login?role=${initialRole}`} className="text-indigo-600 font-bold hover:underline">Log In</Link>
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppSignup;
