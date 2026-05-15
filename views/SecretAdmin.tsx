
import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldAlert, Check, Trash2, Key, Database, ArrowLeft, 
  Search, ShieldCheck, Fingerprint, Zap, 
  Crown, Box, ClipboardList, RefreshCw, Users, CheckCircle2, Calendar, Globe, Monitor, MessageSquare, Send, User, LifeBuoy, Sparkles, Filter, Clock, Building2, Ban
} from 'lucide-react';
import * as RouterDOM from 'react-router-dom';
import { 
  getVerifiedVault, authorizeTransaction, removeTransaction, 
  updatePlatformFeatures, updateAppNodeFeatures, getAllManageableIdentities, getSupportSessions, getChatMessages, sendChatMessage, deactivateIdentity 
} from '../services/mockData';
import { ChatMessage, AppUserRole } from '../types';

const { useNavigate } = RouterDOM;

const SecretAdmin: React.FC = () => {
  const [txnInput, setTxnInput] = useState('');
  const [identities, setIdentities] = useState<any[]>([]);
  const [vault, setVault] = useState<string[]>([]);
  const [activeView, setActiveView] = useState<'licensing' | 'vault' | 'messages'>('licensing');
  const [selectedDuration, setSelectedDuration] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const [supportSessions, setSupportSessions] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [replyInput, setReplyInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const refreshData = () => {
    setIdentities(getAllManageableIdentities());
    setVault(getVerifiedVault());
    const sessions = getSupportSessions();
    setSupportSessions(sessions);
    
    if (selectedChat) {
       setChatMessages(getChatMessages(selectedChat.appId, 'support-desk'));
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 5000); 
    return () => clearInterval(interval);
  }, [selectedChat]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [chatMessages]);

  const handleActivate = (identity: any) => {
    let success = false;
    if (identity.type === 'PLATFORM') {
      success = updatePlatformFeatures(identity.id, selectedDuration);
      if (success) alert(`✅ PLATFORM UPGRADED: ${identity.name} is now PRO for ${selectedDuration} Months.`);
    } else {
      const result: any = updateAppNodeFeatures(identity.id, selectedDuration);
      if (result && result.success) {
        success = true;
        alert(`🚀 NODE ACTIVATED: Unlimited entries enabled for "${identity.name}" (${identity.roleLabel}) for ${selectedDuration} Months.`);
      }
    }
    if (success) refreshData();
    else alert("❌ Activation failed. Identity mismatch.");
  };

  const handleDeactivate = (identity: any) => {
    if (window.confirm(`Are you sure you want to deactivate ${identity.name}'s plan?`)) {
      const success = deactivateIdentity(identity.id);
      if (success) {
        alert(`❌ Plan Revoked for ${identity.id}`);
        refreshData();
      }
    }
  };

  const handleAuthorizeTxn = () => {
    if (!txnInput.trim()) return;
    authorizeTransaction(txnInput.trim());
    refreshData();
    setTxnInput('');
    alert("TXN Added to Verification Vault.");
  };

  const handleDeleteLog = (id: string) => {
    removeTransaction(id);
    refreshData();
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyInput.trim() || !selectedChat) return;

    const msg: ChatMessage = {
       id: Date.now().toString(),
       appId: selectedChat.appId,
       sessionId: 'support-desk',
       senderId: 'support-desk',
       senderName: 'Platform Support',
       senderRole: AppUserRole.ADMIN,
       text: replyInput.trim(),
       isRead: false,
       timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    sendChatMessage(msg);
    setChatMessages(prev => [...prev, msg]);
    setReplyInput('');
    refreshData();
  };

  const filteredIdentities = identities.filter(i => 
    i.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (i.appName && i.appName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    i.roleLabel.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatExpiry = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-300 font-inter py-10 px-6">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-slate-400 hover:text-slate-900 transition-all font-bold text-sm bg-white px-5 py-3 rounded-2xl border border-slate-100 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Developer HQ</span>
        </button>
        <div className="flex bg-slate-100 p-1.5 rounded-2xl shadow-inner">
           <button onClick={() => setActiveView('licensing')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeView === 'licensing' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>Licensing Hub</button>
           <button onClick={() => setActiveView('messages')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeView === 'messages' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>Transmissions</button>
           <button onClick={() => setActiveView('vault')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeView === 'vault' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>TXN Vault</button>
        </div>
      </div>

      {activeView === 'licensing' ? (
        <div className="space-y-10">
          <div className="bg-slate-900 p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden ring-8 ring-indigo-500/10">
             <div className="absolute top-0 right-0 p-8 opacity-10"><Calendar className="w-40 h-40 rotate-12" /></div>
             <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div>
                   <h2 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 mb-2">Configuration</h2>
                   <p className="text-xl font-black uppercase tracking-widest">Select Activation Period</p>
                </div>
                <div className="grid grid-cols-3 gap-3 bg-white/5 p-1.5 rounded-2xl border border-white/10 w-full md:w-auto">
                   {[1, 6, 12].map(m => (
                     <button 
                       key={m} 
                       onClick={() => setSelectedDuration(m)}
                       className={`px-8 py-4 rounded-xl text-[11px] font-black uppercase transition-all ${selectedDuration === m ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40 scale-105' : 'text-slate-400 hover:bg-white/5'}`}
                     >
                       {m} Month
                     </button>
                   ))}
                </div>
             </div>
          </div>

          <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-xl overflow-hidden min-h-[500px]">
             <header className="px-10 py-8 border-b bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg"><Sparkles className="w-6 h-6" /></div>
                   <div>
                      <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 leading-none">Granular Node Registry</h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mt-1.5">{identities.length} Tracked Identity Nodes</p>
                   </div>
                </div>
                <div className="relative">
                   <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                   <input 
                      type="text" 
                      value={searchTerm} 
                      onChange={e => setSearchTerm(e.target.value)} 
                      placeholder="Search Name, UID, Role or App..." 
                      className="pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-2xl text-xs font-black uppercase outline-none focus:ring-4 focus:ring-indigo-50 transition-all w-full md:w-80 shadow-inner" 
                   />
                </div>
             </header>

             <div className="overflow-x-auto">
                <table className="w-full text-left">
                   <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                      <tr>
                         <th className="px-10 py-6">Identity & UID</th>
                         <th className="px-10 py-6">Status & Validity</th>
                         <th className="px-10 py-6 text-center">Operational Actions</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-50">
                      {filteredIdentities.length === 0 ? (
                        <tr><td colSpan={3} className="px-10 py-32 text-center text-slate-300 font-black uppercase italic tracking-widest opacity-30">No matching nodes found</td></tr>
                      ) : (
                        filteredIdentities.map((identity) => (
                           <tr key={`${identity.id}-${identity.roleLabel}`} className="hover:bg-slate-50/80 transition-colors">
                              <td className="px-10 py-8">
                                 <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${identity.type === 'PLATFORM' ? 'bg-indigo-50 text-indigo-600' : 'bg-blue-50 text-blue-600'}`}>
                                       {identity.type === 'PLATFORM' ? <Globe className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
                                    </div>
                                    <div>
                                       <p className="font-black text-slate-900 text-sm uppercase leading-none">{identity.name}</p>
                                       <div className="flex items-center gap-2 mt-1.5">
                                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${identity.roleLabel.includes('Master') ? 'bg-slate-900 text-white' : identity.roleLabel.includes('Firm') ? 'bg-blue-600 text-white' : 'bg-indigo-600 text-white'}`}>
                                             {identity.roleLabel}
                                          </span>
                                          <code className="text-[9px] font-black text-slate-400 bg-slate-100 px-1.5 rounded uppercase tracking-widest">{identity.id}</code>
                                       </div>
                                       {identity.appName && <p className="text-[9px] font-bold text-slate-400 uppercase mt-1 italic leading-none">Workspace: {identity.appName}</p>}
                                    </div>
                                 </div>
                              </td>
                              <td className="px-10 py-8">
                                 <div className="space-y-1.5">
                                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter border ${
                                       (identity.status === 'PRO' || identity.status === 'UNLIMITED') ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                                       identity.status === 'EXPIRED' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                                    }`}>
                                       {identity.status}
                                    </span>
                                    {identity.expiryDate && (
                                       <div className="flex items-center gap-1.5 text-slate-400">
                                          <Clock className="w-3 h-3" />
                                          <span className="text-[9px] font-bold uppercase">Valid Until: {formatExpiry(identity.expiryDate)}</span>
                                       </div>
                                    )}
                                 </div>
                              </td>
                              <td className="px-10 py-8">
                                 <div className="flex items-center justify-center gap-3">
                                    <button 
                                      onClick={() => handleActivate(identity)}
                                      className="flex items-center gap-2 px-5 py-3 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-xl shadow-slate-200 active:scale-90 transition-all"
                                    >
                                       <Zap className="w-3 h-3 fill-current" />
                                       Activate {selectedDuration}M
                                    </button>
                                    <button 
                                      onClick={() => handleDeactivate(identity)}
                                      className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm active:scale-90"
                                      title="Manually Revoke License"
                                    >
                                       <Ban className="w-4 h-4" />
                                    </button>
                                 </div>
                              </td>
                           </tr>
                        ))
                      )}
                   </tbody>
                </table>
             </div>
          </div>
        </div>
      ) : activeView === 'messages' ? (
        /* Support Transmission Section */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[700px]">
           <div className="lg:col-span-4 bg-white rounded-[3rem] border border-slate-100 shadow-sm flex flex-col overflow-hidden">
              <header className="p-8 border-b bg-slate-50/50 flex items-center gap-4">
                 <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><MessageSquare className="w-5 h-5" /></div>
                 <h3 className="font-black text-xs uppercase tracking-widest text-slate-900">Direct Nodes</h3>
              </header>
              <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-slate-50">
                 {supportSessions.length === 0 ? (
                    <div className="p-20 text-center text-slate-300 font-bold italic text-xs uppercase tracking-widest">No Transmissions Found</div>
                 ) : (
                    supportSessions.map(session => (
                       <div key={session.userId} onClick={() => setSelectedChat(session)} className={`p-6 flex items-center gap-5 cursor-pointer hover:bg-slate-50 transition-all ${selectedChat?.userId === session.userId ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}>
                          <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black">{session.userName[0]}</div>
                          <div className="flex-1 overflow-hidden">
                             <p className="font-black text-slate-900 text-sm truncate uppercase tracking-tight">{session.userName}</p>
                             <p className="text-[10px] text-slate-400 truncate font-medium mt-1 italic">"{session.lastMessage}"</p>
                          </div>
                       </div>
                    ))
                 )}
              </div>
           </div>

           <div className="lg:col-span-8 bg-white rounded-[3rem] border border-slate-100 shadow-sm flex flex-col overflow-hidden">
              {selectedChat ? (
                 <>
                    <header className="px-10 py-6 border-b flex items-center justify-between bg-slate-900 text-white">
                       <div className="flex items-center gap-5">
                          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center"><User className="w-6 h-6 text-indigo-400" /></div>
                          <div>
                             <h4 className="font-black text-sm uppercase tracking-widest">{selectedChat.userName}</h4>
                             <p className="text-[9px] text-indigo-400 font-black uppercase tracking-widest">Master Secure Link</p>
                          </div>
                       </div>
                       <LifeBuoy className="w-6 h-6 text-emerald-400 animate-pulse" />
                    </header>

                    <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-6 no-scrollbar bg-slate-50/30">
                       {chatMessages.map(m => (
                          <div key={m.id} className={`flex ${m.senderId === 'support-desk' ? 'justify-end' : 'justify-start'}`}>
                             <div className={`p-5 rounded-2xl max-w-[80%] shadow-sm ${m.senderId === 'support-desk' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-slate-100 text-slate-900 rounded-tl-none'}`}>
                                <p className="text-sm font-medium leading-relaxed">{m.text}</p>
                                <p className={`text-[8px] font-black uppercase tracking-widest mt-2 ${m.senderId === 'support-desk' ? 'text-indigo-200' : 'text-slate-300'}`}>{m.timestamp}</p>
                             </div>
                          </div>
                       ))}
                    </div>

                    <footer className="p-8 border-t bg-white">
                       <form onSubmit={handleSendReply} className="flex gap-4">
                          <input 
                             type="text" 
                             value={replyInput}
                             onChange={(e) => setReplyInput(e.target.value)}
                             placeholder="Type developer reply..." 
                             className="flex-1 px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-50 font-bold transition-all" 
                          />
                          <button type="submit" disabled={!replyInput.trim()} className="p-5 bg-slate-900 text-white rounded-2xl shadow-xl active:scale-90 transition-all disabled:opacity-30"><Send className="w-6 h-6" /></button>
                       </form>
                    </footer>
                 </>
              ) : (
                 <div className="flex-1 flex flex-col items-center justify-center opacity-10 grayscale">
                    <LifeBuoy className="w-32 h-32 mb-6" />
                    <p className="font-black uppercase tracking-[0.4em] text-sm text-center">Choose Communication Node<br/>To Start Transmission</p>
                 </div>
              )}
           </div>
        </div>
      ) : (
        /* TXN Vault View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
           <div className="lg:col-span-5">
              <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
                 <div>
                    <div className="flex items-center gap-3 mb-6">
                       <Database className="w-5 h-5 text-emerald-500" />
                       <h3 className="text-xs font-black uppercase tracking-widest">Vault Authorization</h3>
                    </div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1 tracking-widest">Verify Secure Transaction ID</label>
                    <div className="flex gap-2">
                       <input type="text" value={txnInput} onChange={(e) => setTxnInput(e.target.value)} placeholder="TXN-XXXXXX..." className="flex-1 px-5 py-4 rounded-xl bg-slate-50 border border-slate-100 font-mono text-xs outline-none focus:ring-2 focus:ring-emerald-500/30" />
                       <button onClick={handleAuthorizeTxn} className="px-6 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase shadow-lg shadow-black/20">Verify</button>
                    </div>
                 </div>
                 <div className="p-6 bg-amber-50 border border-amber-100 rounded-2xl flex gap-4">
                    <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
                    <p className="text-[10px] text-amber-800 font-bold leading-relaxed italic">Authorizing a TXN allows the user to self-activate from the Licensing screen.</p>
                 </div>
              </div>
           </div>
           <div className="lg:col-span-7">
              <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-sm overflow-hidden h-full min-h-[400px]">
                 <div className="px-10 py-8 bg-slate-50/50 border-b flex items-center justify-between">
                    <h3 className="font-black text-xs uppercase tracking-widest text-slate-500">Active Vault Logs</h3>
                    <span className="text-[10px] font-black px-3 py-1 bg-white border rounded-full">{vault.length} Codes</span>
                 </div>
                 <div className="divide-y divide-slate-50">
                    {vault.map(id => (
                       <div key={id} className="px-10 py-5 flex items-center justify-between group hover:bg-slate-50/50 transition-all">
                          <code className="text-xs font-black text-slate-600 uppercase tracking-widest">{id}</code>
                          <button onClick={() => handleDeleteLog(id)} className="p-2 text-slate-300 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100 active:scale-90"><Trash2 className="w-5 h-5" /></button>
                       </div>
                    ))}
                    {vault.length === 0 && <div className="py-24 text-center text-slate-200 uppercase text-[10px] font-black italic">Vault Empty</div>}
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default SecretAdmin;
