
import React, { useState, useEffect, useRef } from 'react';
import { Check, Shield, Crown, Zap, X, Smartphone, ShieldCheck, AlertCircle, Loader2, ArrowRight, Lock, Clock, MessageCircle, Globe, RotateCcw, Fingerprint, Copy } from 'lucide-react';
import { User, SubscriptionType } from '../types';
import { apiVerifyPayment, updateSubscription } from '../services/mockData';

interface SubscriptionProps {
  user: User;
  onRefreshUser: () => void;
}

const Subscription: React.FC<SubscriptionProps> = ({ user, onRefreshUser }) => {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [txnId, setTxnId] = useState('');
  const [isPolling, setIsPolling] = useState(false);
  const pollingRef = useRef<number | null>(null);

  // International Pricing Config
  const AMOUNT_USD = 39;
  const EXCHANGE_RATE = 83.35; 
  const AMOUNT_INR = (AMOUNT_USD * EXCHANGE_RATE).toFixed(2);
  
  const UPI_ID = '9422332475@ibl';
  const MERCHANT_NAME = 'AuditPro Enterprise';

  useEffect(() => {
    if (user.subscription === SubscriptionType.PRO_PENDING) {
      const storedTxn = localStorage.getItem('active_txn_id');
      if (storedTxn) setTxnId(storedTxn);
      startVerificationTracking();
    }
    return () => stopPolling();
  }, [user.subscription]);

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
          onRefreshUser();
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
    // Generate a secure, non-repeating ID using timestamp + cryptographically random hex
    const timestamp = Date.now().toString(36).toUpperCase();
    const randomBits = Array.from(crypto.getRandomValues(new Uint8Array(4)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
    return `TXN-${timestamp}-${randomBits}`;
  };

  const handleStartPayment = () => {
    const newTxnId = generateSecureTxnId();
    setTxnId(newTxnId);
    localStorage.setItem('active_txn_id', newTxnId);
    
    updateSubscription(SubscriptionType.PRO_PENDING);
    onRefreshUser();
    setIsCheckoutOpen(true);
  };

  const handleResumePayment = () => {
    setIsCheckoutOpen(true);
  };

  const handleWhatsAppHelp = () => {
    const phoneNumber = "9422332475";
    const currentTxn = txnId || localStorage.getItem('active_txn_id');
    const message = encodeURIComponent(`Hi Support, I have paid $39 (₹${AMOUNT_INR}). Please authorize my Transaction ID: ${currentTxn}. My System ID is ${user.uniqueId}`);
    window.open(`https://wa.me/91${phoneNumber}?text=${message}`, '_blank');
  };

  const upiUrl = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${AMOUNT_INR}&cu=INR&tr=${txnId}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUrl)}`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 pb-24">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-tight">Secure <span className="text-indigo-600">Enterprise</span> Licensing</h1>
        <p className="mt-4 text-slate-500 font-medium text-lg">World-class audit tools. Trusted by professionals globally.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-100 shadow-sm opacity-50 grayscale flex flex-col">
          <Shield className="w-12 h-12 mb-6 text-slate-300" />
          <h3 className="text-2xl font-bold text-slate-900">Starter</h3>
          <div className="my-6 font-black text-4xl text-slate-900">$0</div>
          <ul className="space-y-4 mb-10 flex-1">
            {['2 Applications', 'Standard PDF Reports', 'Basic Checklists'].map((f, i) => (
              <li key={i} className="flex items-center space-x-3 text-sm text-slate-400 font-medium"><Check className="w-4 h-4" /><span>{f}</span></li>
            ))}
          </ul>
          <div className="py-4 text-center text-slate-400 font-bold text-sm">Free Tier</div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border-2 border-indigo-600 flex flex-col shadow-2xl relative scale-105 z-10">
          {user.subscription === SubscriptionType.PRO_PENDING && (
            <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-8 text-center rounded-[2.5rem]">
              <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-4">
                <Clock className="w-8 h-8 text-amber-500 animate-pulse" />
              </div>
              <h4 className="text-xl font-black text-slate-900 uppercase tracking-tight">Pending Approval</h4>
              
              <div className="mt-6 w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl text-left space-y-4">
                 <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Transaction ID (Secret Panel)</p>
                    <div className="flex items-center justify-between">
                       <code className="text-xs font-black text-indigo-600 truncate">{txnId || 'TXN-GENERATING...'}</code>
                       <button onClick={() => copyToClipboard(txnId)} className="p-1.5 hover:bg-indigo-100 rounded-md transition-colors text-indigo-400"><Copy className="w-3.5 h-3.5" /></button>
                    </div>
                 </div>
                 <div className="pt-3 border-t border-slate-200">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">System Identifier</p>
                    <div className="flex items-center justify-between">
                       <code className="text-xs font-black text-slate-600 truncate">{user.uniqueId}</code>
                       <button onClick={() => copyToClipboard(user.uniqueId || '')} className="p-1.5 hover:bg-slate-200 rounded-md transition-colors text-slate-400"><Copy className="w-3.5 h-3.5" /></button>
                    </div>
                 </div>
              </div>

              <div className="mt-8 w-full space-y-3">
                <button onClick={handleResumePayment} className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl">
                  <RotateCcw className="w-4 h-4" /> Resume Checkout
                </button>
                <button onClick={handleWhatsAppHelp} className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all">
                  <MessageCircle className="w-4 h-4" /> Send Receipt (WA)
                </button>
              </div>

              <div className="mt-8 flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <Loader2 className="w-3 h-3 animate-spin" /> Node Sync Active
              </div>
            </div>
          )}

          <div className="absolute top-6 right-6 bg-indigo-600 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
            <Globe className="w-3 h-3" /> Worldwide
          </div>
          <Crown className="w-12 h-12 text-indigo-600 mb-6" />
          <h3 className="text-2xl font-bold text-slate-900">Enterprise Pro</h3>
          <div className="my-6">
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-bold text-slate-400">$</span>
              <span className="font-black text-5xl text-slate-900">{AMOUNT_USD}</span>
              <span className="text-sm font-bold text-slate-400">/ Lifetime</span>
            </div>
            <div className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">Pay in INR: ₹{AMOUNT_INR}</div>
          </div>
          <ul className="space-y-4 mb-10 flex-1">
            {['Unlimited Applications', 'Advanced AI Auditing', 'Custom White-labeling', '24/7 VIP Support'].map((f, i) => (
              <li key={i} className="flex items-center space-x-3 text-sm text-slate-700 font-bold"><Check className="w-4 h-4 text-emerald-500" /><span>{f}</span></li>
            ))}
          </ul>
          
          {user.subscription === SubscriptionType.PRO ? (
            <button disabled className="w-full py-5 bg-emerald-500 text-white rounded-2xl font-black flex items-center justify-center gap-2">
              <ShieldCheck className="w-5 h-5" /> Enterprise Activated
            </button>
          ) : (
            <button 
              onClick={handleStartPayment}
              className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
            >
              <Zap className="w-5 h-5 fill-current" /> Upgrade to Pro
            </button>
          )}
        </div>
      </div>

      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/95 backdrop-blur-md p-4">
          <div className="w-full max-w-md bg-white rounded-[2.5rem] p-8 relative shadow-2xl text-center max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsCheckoutOpen(false)} className="absolute top-6 right-6 p-2 text-slate-300 hover:text-slate-600"><X className="w-6 h-6" /></button>
            
            <div className="flex items-center gap-2 justify-center mb-6">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Lock className="w-4 h-4" /></div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secure UPI Settlement</span>
            </div>

            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 text-left mb-6 flex justify-between items-center">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Plan Price</p>
                <p className="font-bold text-slate-900">${AMOUNT_USD} USD</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300" />
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount to Pay</p>
                <p className="font-black text-indigo-600">₹{AMOUNT_INR}</p>
              </div>
            </div>

            <button 
              onClick={() => window.location.href = upiUrl}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 mb-6"
            >
              <Smartphone className="w-5 h-5" />
              <span>Open UPI App</span>
            </button>

            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-white px-4 text-slate-400 font-black tracking-widest">Or scan QR</span>
              </div>
            </div>

            <div className="mb-6">
              <div className="inline-block p-4 bg-white border-2 border-slate-100 rounded-[2rem] shadow-sm mb-4">
                <img src={qrUrl} alt="UPI QR" className="w-40 h-40" />
              </div>
              <p className="text-xs font-bold text-slate-900">Scan QR with any UPI app</p>
            </div>

            <div className="space-y-4">
               <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl text-left">
                 <div className="flex gap-3">
                   <AlertCircle className="w-5 h-5 text-indigo-500 shrink-0" />
                   <p className="text-[11px] text-indigo-700 font-medium leading-relaxed">
                     <span className="font-black">Step 1:</span> Copy your Transaction ID from the main screen.<br/>
                     <span className="font-black">Step 2:</span> Enter it in the <span className="font-black">Secret Panel</span> to activate.
                   </p>
                 </div>
               </div>
               
               <button onClick={handleWhatsAppHelp} className="w-full py-3 bg-emerald-600 text-white rounded-2xl flex items-center justify-center gap-2 font-bold hover:bg-emerald-700 transition-all text-sm shadow-lg">
                 <MessageCircle className="w-4 h-4" />
                 <span>I've Paid (Submit Evidence)</span>
               </button>

               <div className="flex items-center justify-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest animate-pulse">
                 <Loader2 className="w-3 h-3 animate-spin" />
                 Secure Vault Verification Ongoing...
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subscription;
