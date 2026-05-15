
import React, { useState, useEffect, useRef } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  ArrowLeft, Crown, Check, Zap, ShieldCheck, Star, X, Lock, ArrowRight, Smartphone, MessageCircle, Loader2, AlertCircle, RotateCcw, Clock, Copy
} from 'lucide-react';
import { getAppById, apiVerifyPayment, updateSubscription, getStoredUser } from '../services/mockData';
import { AuditApp, SubscriptionType } from '../types';

const { useParams, useNavigate } = RouterDOM;

const AppSubscription: React.FC = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<AuditApp | null>(null);
  const [user, setUser] = useState(getStoredUser());
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [txnId, setTxnId] = useState('');
  const [isPolling, setIsPolling] = useState(false);
  const pollingRef = useRef<number | null>(null);

  const UPI_ID = '9422332475@ibl';
  const MERCHANT_NAME = 'AuditPro Enterprise';

  useEffect(() => {
    if (appId) {
      const found = getAppById(appId);
      if (found) setApp(found);
      else navigate('/');
    }
    
    if (user?.subscription === SubscriptionType.PRO_PENDING) {
      const storedTxn = localStorage.getItem('active_txn_id');
      if (storedTxn) setTxnId(storedTxn);
      startVerificationTracking();
    }

    return () => stopPolling();
  }, [appId, user?.subscription]);

  const startVerificationTracking = () => {
    if (pollingRef.current) return;
    setIsPolling(true);
    
    pollingRef.current = window.setInterval(async () => {
      const storedTxn = localStorage.getItem('active_txn_id') || txnId;
      if (storedTxn) {
        const result = await apiVerifyPayment(storedTxn);
        if (result.status === 'CONFIRMED') {
          updateSubscription(SubscriptionType.PRO);
          stopPolling();
          const updatedUser = getStoredUser();
          if (updatedUser) setUser(updatedUser);
        }
      }
    }, 5000);
  };

  const stopPolling = () => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    setIsPolling(false);
  };

  const generateSecureTxnId = () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const randomBits = Array.from(crypto.getRandomValues(new Uint8Array(5)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
    return `TXN-APP-${timestamp}-${randomBits}`;
  };

  const handleStartPayment = (plan: any) => {
    setSelectedPlan(plan);
    const newTxnId = generateSecureTxnId();
    setTxnId(newTxnId);
    localStorage.setItem('active_txn_id', newTxnId);
    
    updateSubscription(SubscriptionType.PRO_PENDING);
    const updatedUser = getStoredUser();
    if (updatedUser) setUser(updatedUser);
    setIsCheckoutOpen(true);
  };

  const handleWhatsAppHelp = () => {
    const phoneNumber = "9422332475";
    const currentTxn = txnId || localStorage.getItem('active_txn_id');
    const msg = `Hi Support, I've paid for the ${selectedPlan?.title || 'Growth'} plan. Txn: ${currentTxn}. System ID: ${user?.uniqueId}`;
    window.open(`https://wa.me/91${phoneNumber}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const plans = [
    { title: 'Standard', priceUSD: 6, priceINR: '500', duration: '1 Month', icon: Zap, features: ['Unlimited Data Entries', 'Shareable Link', 'Email Support', 'Basic Analytics'] },
    { title: 'Professional', priceUSD: 30, priceINR: '2500', duration: '6 Months', icon: Star, popular: true, features: ['Everything in Standard', '6 Month Retention', 'Priority Support', 'Advanced Logic'] },
    { title: 'Platinum', priceUSD: 65, priceINR: '5500', duration: '12 Months', icon: Crown, features: ['Full Governance', 'Dedicated Vault', '24/7 Concierge', 'White Labeling'] },
  ];

  const upiUrl = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${selectedPlan?.priceINR || '500'}&cu=INR&tr=${txnId}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUrl)}`;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-inter">
      <header className="bg-white border-b border-slate-200 px-8 py-6 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-100 transition-all border border-slate-100"><ArrowLeft className="w-5 h-5" /></button>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">Scale {app?.name}</h1>
              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Plan Hub</p>
            </div>
          </div>
        </div>
      </header>

      {user?.subscription === SubscriptionType.PRO_PENDING && (
        <div className="max-w-6xl mx-auto mt-8 px-6">
          <div className="bg-amber-50 border border-amber-200 rounded-[2rem] p-8 shadow-sm">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-amber-500 shadow-sm border border-amber-100"><Clock className="w-8 h-8 animate-pulse" /></div>
                <div>
                   <h4 className="text-xl font-black text-slate-900 uppercase">Awaiting Activation</h4>
                   <div className="mt-2 flex flex-wrap gap-4">
                      <div className="flex items-center gap-2"><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Txn ID:</p><code className="text-[11px] font-black text-indigo-600 bg-white px-2 py-1 rounded border">{txnId}</code></div>
                      <div className="flex items-center gap-2"><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">System ID:</p><code className="text-[11px] font-black text-slate-600 bg-white px-2 py-1 rounded border">{user.uniqueId}</code></div>
                   </div>
                </div>
              </div>
              <div className="flex gap-3 w-full md:w-auto">
                <button onClick={() => setIsCheckoutOpen(true)} className="flex-1 px-8 py-4 bg-white border border-slate-200 rounded-xl font-black text-[10px] uppercase tracking-widest">Resume Checkout</button>
                <button onClick={handleWhatsAppHelp} className="flex-1 px-8 py-4 bg-emerald-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-100">Help (WA)</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end">
          {plans.map((plan, i) => (
            <div key={i} className={`bg-white p-10 rounded-[3rem] shadow-xl border relative flex flex-col transition-all duration-300 hover:shadow-2xl ${plan.popular ? 'border-indigo-600 scale-105 z-10' : 'border-slate-100 opacity-90'}`}>
              {plan.popular && <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-6 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-xl">Recommended</div>}
              <div className="flex-1">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-8 ${plan.popular ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-400'}`}><plan.icon className="w-7 h-7" /></div>
                <h3 className="text-lg font-black text-slate-900 mb-2 uppercase tracking-tight">{plan.title} Plan</h3>
                <div className="flex items-baseline gap-2 mb-8"><span className="text-4xl font-black text-slate-900 tracking-tighter">₹{plan.priceINR}</span><span className="text-slate-400 font-bold text-xs">/ {plan.duration}</span></div>
                <ul className="space-y-4 mb-10">{plan.features.map((f, j) => (<li key={j} className="flex items-center gap-3 text-xs font-bold text-slate-600"><div className="shrink-0 w-5 h-5 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center"><Check className="w-3 h-3" /></div><span>{f}</span></li>))}</ul>
              </div>
              <button onClick={() => handleStartPayment(plan)} disabled={user?.subscription === SubscriptionType.PRO} className={`w-full py-5 flex items-center justify-center gap-3 rounded-2xl font-black uppercase tracking-widest transition-all text-xs ${user?.subscription === SubscriptionType.PRO ? 'bg-emerald-500 text-white' : plan.popular ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 hover:bg-indigo-700' : 'bg-slate-900 text-white hover:bg-slate-800'}`}>{user?.subscription === SubscriptionType.PRO ? <ShieldCheck className="w-5 h-5" /> : <Zap className="w-4 h-4 fill-current" />}<span>{user?.subscription === SubscriptionType.PRO ? 'Activated' : 'Scale Up'}</span></button>
            </div>
          ))}
        </div>
      </div>

      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/95 backdrop-blur-md p-4">
          <div className="w-full max-w-md bg-white rounded-[2.5rem] p-8 relative shadow-2xl text-center max-h-[95vh] overflow-y-auto">
            <button onClick={() => setIsCheckoutOpen(false)} className="absolute top-6 right-6 p-2 text-slate-300 hover:text-slate-600"><X className="w-6 h-6" /></button>
            <div className="flex items-center gap-2 justify-center mb-6"><div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Lock className="w-4 h-4" /></div><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secure Settlement</span></div>
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 text-left mb-6 flex justify-between items-center"><div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Plan</p><p className="font-bold text-slate-900">{selectedPlan?.title}</p></div><ArrowRight className="w-4 h-4 text-slate-300" /><div className="text-right"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</p><p className="font-black text-indigo-600">₹{selectedPlan?.priceINR || '0'}</p></div></div>
            <button onClick={() => window.location.href = upiUrl} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 mb-6 active:scale-95"><Smartphone className="w-5 h-5" /><span>Launch UPI App</span></button>
            <div className="relative mb-6"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div><div className="relative flex justify-center text-[10px] uppercase"><span className="bg-white px-4 text-slate-400 font-black tracking-widest">Scan QR</span></div></div>
            <div className="mb-6"><div className="inline-block p-4 bg-white border-2 border-slate-100 rounded-[2rem] shadow-sm mb-4"><img src={qrUrl} alt="UPI QR" className="w-44 h-44" /></div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">All UPI Apps Supported</p></div>
            <div className="space-y-4"><div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl text-left"><div className="flex gap-3"><AlertCircle className="w-5 h-5 text-amber-500 shrink-0" /><p className="text-[11px] text-amber-800 font-medium leading-relaxed">Ensure you give the <span className="font-black">Transaction ID</span> to the Admin for instant activation via the Secret Hub.</p></div></div><button onClick={handleWhatsAppHelp} className="w-full py-4 bg-emerald-600 text-white rounded-2xl flex items-center justify-center gap-2 font-black hover:bg-emerald-700 transition-all text-xs uppercase tracking-widest shadow-lg active:scale-95"><MessageCircle className="w-4 h-4" /><span>Notify Support (WA)</span></button><div className="flex items-center justify-center gap-2 text-[9px] font-black text-indigo-600 uppercase tracking-[0.2em] animate-pulse"><Loader2 className="w-3 h-3 animate-spin" />Syncing with Secret Vault...</div></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppSubscription;
