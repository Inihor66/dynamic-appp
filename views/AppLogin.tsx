
import React, { useState, useEffect } from 'react';
import * as RouterDOM from 'react-router-dom';
import { Shield, Mail, Lock, ArrowRight, ChevronLeft, AlertCircle } from 'lucide-react';
import { getAppById, loginAppUser, setAppSession } from '../services/mockData';
import { AuditApp, AppUserRole, AppUser } from '../types';

const { useParams, useNavigate, useLocation, Link } = RouterDOM;

const AppLogin: React.FC = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [app, setApp] = useState<AuditApp | null>(null);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const queryParams = new URLSearchParams(location.search);
  const selectedRole = (queryParams.get('role') as AppUserRole) || AppUserRole.STUDENT;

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
      const result = loginAppUser(appId, formData.email, selectedRole);
      
      if (result === null) {
        setError(`Account not found for ${selectedRole} role. Check your email or signup.`);
        setLoading(false);
        return;
      }

      if (typeof result === 'object' && 'error' in result) {
        if (result.error === 'ROLE_MISMATCH') {
          setError(`This email is already registered as a different role. Please go back and select the correct login section.`);
        }
        setLoading(false);
        return;
      }

      const user = result as AppUser;

      if (formData.password !== user.password) {
        setError("Incorrect password. Please try again.");
        setLoading(false);
        return;
      }

      setAppSession(appId, user);
      
      if (user.role === AppUserRole.ADMIN) {
        navigate(`/app/${appId}/dashboard`);
      } else if (user.role === AppUserRole.FIRM) {
        navigate(`/app/${appId}/firm-dashboard`);
      } else {
        navigate(`/app/${appId}/student-dashboard`);
      }
      
      setLoading(false);
    }, 500);
  };

  if (!app) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 font-inter text-slate-900">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-black mb-2 uppercase tracking-tight">{app.name}</h1>
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
            selectedRole === AppUserRole.ADMIN ? 'bg-slate-900 text-white' : 
            selectedRole === AppUserRole.FIRM ? 'bg-blue-600 text-white' : 'bg-orange-600 text-white'
          }`}>
            {selectedRole} Login Portal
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

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input 
                  required 
                  type="email" 
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})} 
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-slate-50 border border-slate-100 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 font-bold text-sm transition-all" 
                  placeholder="Enter your email" 
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input 
                  required 
                  type="password" 
                  value={formData.password} 
                  onChange={e => setFormData({...formData, password: e.target.value})} 
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-slate-50 border border-slate-100 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 font-bold text-sm transition-all" 
                  placeholder="••••••••" 
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-slate-900 text-white font-black py-4 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 mt-6 active:scale-[0.98] disabled:opacity-50 shadow-xl shadow-slate-200"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In Now'}</span>
              {!loading && <ArrowRight className="w-5 h-5" />}
            </button>
          </form>

          <div className="mt-8 text-center border-t border-slate-50 pt-6">
            <p className="text-xs text-slate-500 font-medium">
              Don't have a {selectedRole} account?{' '}
              <Link to={`/app/${appId}/signup?role=${selectedRole}`} className="text-indigo-600 font-bold hover:underline">Create Account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppLogin;
