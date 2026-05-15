
import React, { useState, useEffect, useRef } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  Send, User, Users, Phone, MessageSquare, ChevronLeft, Search, 
  Check, X, Camera, MapPin, LifeBuoy, FileText, Video, Ban, Paperclip,
  Download, RefreshCw, Lock, Plus, Shield, UserPlus, Info, Star,
  Image as ImageIcon, Hash, Fingerprint
} from 'lucide-react';
import { 
  getAppUsers, getChatMessages, sendChatMessage, 
  getAppGroups, createChatGroup, markMessagesAsRead, 
  getPrivateSessionId, getAppById
} from '../../services/mockData';
import { AppUser, AppUserRole, ChatMessage, ChatGroup, AuditApp } from '../../types';

const { useParams, useNavigate } = RouterDOM;

const AdminChatRoom: React.FC<{ me: AppUser }> = ({ me }) => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [app, setApp] = useState<AuditApp | null>(null);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [groups, setGroups] = useState<ChatGroup[]>([]);
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'chats' | 'people' | 'groups'>('chats');
  
  // Group Creation States
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [viewingProfile, setViewingProfile] = useState<AppUser | null>(null);

  // Camera States
  const [cameraMode, setCameraMode] = useState<'off' | 'on' | 'preview'>('off');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  useEffect(() => {
    if (appId) {
      setApp(getAppById(appId));
      refreshData();
    }
  }, [appId]);

  const refreshData = () => {
    if (appId) {
      setUsers(getAppUsers(appId));
      setGroups(getAppGroups(appId));
    }
  };

  useEffect(() => {
    if (selectedSession) {
      setMessages(getChatMessages(appId!, selectedSession.id));
      markMessagesAsRead(appId!, selectedSession.id, me.id);
    }
  }, [selectedSession, messages.length]); 

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSendMessage = (text?: string, type: ChatMessage['attachmentType'] = undefined, url?: string, name?: string) => {
    if (!selectedSession) return;
    const msg: ChatMessage = {
      id: Date.now().toString(),
      appId: appId!,
      sessionId: selectedSession.id,
      senderId: me.id,
      senderName: me.name,
      senderRole: me.role,
      text,
      isRead: false,
      attachmentUrl: url,
      attachmentType: type,
      attachmentName: name,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    sendChatMessage(msg);
    setMessages(prev => [...prev, msg]);
    setInput('');
  };

  const handleCreateGroup = () => {
    if (!groupName.trim() || selectedMembers.length === 0) return;
    const newGroup: ChatGroup = {
      id: `group-${Date.now()}`,
      appId: appId!,
      name: groupName.trim(),
      memberIds: [...selectedMembers, me.id],
      createdBy: me.id
    };
    createChatGroup(newGroup);
    setIsCreatingGroup(false);
    setGroupName('');
    setSelectedMembers([]);
    refreshData();
    setActiveTab('groups');
  };

  const startCamera = async () => {
    setCameraMode('on');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) { alert("Camera Error"); setCameraMode('off'); }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx?.drawImage(videoRef.current, 0, 0);

    navigator.geolocation.getCurrentPosition(pos => {
      const stamp = `LAT: ${pos.coords.latitude.toFixed(4)} LNG: ${pos.coords.longitude.toFixed(4)} | ${new Date().toLocaleString()}`;
      ctx!.fillStyle = "rgba(0,0,0,0.5)";
      ctx!.fillRect(0, canvasRef.current!.height - 60, canvasRef.current!.width, 60);
      ctx!.fillStyle = "white";
      ctx!.font = "bold 20px Inter";
      ctx!.fillText(stamp, 30, canvasRef.current!.height - 25);
      setCapturedImage(canvasRef.current!.toDataURL('image/jpeg'));
      setCameraMode('preview');
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => handleSendMessage(undefined, 'doc', reader.result as string, file.name);
      reader.readAsDataURL(file);
    }
  };

  // ADVANCED SEARCH LOGIC
  const getFilteredUsers = () => {
    return users.filter(u => {
      if (u.id === me.id) return false;
      const match = 
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (u.location && u.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
        u.role.toLowerCase().includes(searchTerm.toLowerCase());
      return match;
    });
  };

  const filteredUsers = getFilteredUsers();
  const filteredGroups = groups.filter(g => g.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="h-screen flex bg-white font-inter overflow-hidden relative">
      {/* CAMERA MODULE Overlay */}
      {cameraMode !== 'off' && (
        <div className="fixed inset-0 z-[1000] bg-black flex flex-col">
          {cameraMode === 'on' ? <video ref={videoRef} autoPlay playsInline className="flex-1 object-cover" /> : <img src={capturedImage!} className="flex-1 object-contain" />}
          <div className="h-32 bg-slate-950 flex items-center justify-center gap-10">
            <button onClick={() => setCameraMode('off')} className="p-4 text-white/50"><X /></button>
            {cameraMode === 'on' ? <button onClick={capturePhoto} className="w-20 h-20 bg-white rounded-full border-8 border-slate-800" /> : 
              <button onClick={() => { handleSendMessage(undefined, 'watermark_photo', capturedImage!); setCameraMode('off'); }} className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center text-white"><Send /></button>}
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}

      {/* SIDEBAR */}
      <aside className={`w-full md:w-[400px] border-r flex flex-col ${selectedSession ? 'hidden md:flex' : 'flex'}`}>
        <header className="p-8 border-b bg-slate-900 text-white flex items-center justify-between">
           <div className="flex items-center gap-4">
              <button onClick={() => navigate(-1)} className="p-2 bg-white/10 rounded-xl"><ChevronLeft /></button>
              <div>
                 <h2 className="font-black text-xs uppercase tracking-widest">Master Admin</h2>
                 <p className="text-[10px] text-indigo-400 font-bold uppercase">{app?.name}</p>
              </div>
           </div>
           <button onClick={() => setIsCreatingGroup(true)} className="p-3 bg-indigo-600 rounded-xl shadow-lg active:scale-95"><Users className="w-5 h-5" /></button>
        </header>

        <div className="flex border-b bg-white text-[10px] font-black uppercase tracking-[0.15em]">
           {['chats', 'people', 'groups'].map(tab => (
             <button key={tab} onClick={() => setActiveTab(tab as any)} className={`flex-1 py-5 transition-all ${activeTab === tab ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}>{tab}</button>
           ))}
        </div>

        <div className="p-5 border-b bg-slate-50">
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
              <input 
                value={searchTerm} 
                onChange={e => setSearchTerm(e.target.value)} 
                placeholder="Search Name, City or Role..." 
                className="w-full pl-12 pr-6 py-3.5 bg-white border border-slate-100 rounded-2xl text-xs font-bold outline-none shadow-sm focus:ring-2 focus:ring-indigo-500/20 transition-all" 
              />
           </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar">
           {activeTab === 'chats' && (
             <div className="divide-y divide-slate-50">
                <div onClick={() => setSelectedSession({id: 'support-desk', name: 'Platform Support'})} className="p-6 flex items-center gap-5 cursor-pointer hover:bg-emerald-50 bg-emerald-50/10">
                   <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg"><LifeBuoy /></div>
                   <div className="flex-1"><p className="font-black text-slate-900 text-sm">Cloud Support</p><p className="text-[10px] text-emerald-600 font-bold">Direct Developer Link</p></div>
                </div>
                {/* Active Private Chats filtered by search */}
                {filteredUsers.map(u => {
                   const sessionId = getPrivateSessionId(me.id, u.id);
                   const lastMsgs = getChatMessages(appId!, sessionId);
                   if (lastMsgs.length === 0) return null;
                   return (
                     <div key={u.id} onClick={() => setSelectedSession({id: sessionId, name: u.name, data: u})} className={`p-6 flex items-center gap-5 cursor-pointer hover:bg-slate-50 ${selectedSession?.id === sessionId ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}>
                        <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 overflow-hidden">
                           {u.photoUrl ? <img src={u.photoUrl} className="w-full h-full object-cover" /> : <User />}
                        </div>
                        <div className="flex-1">
                           <div className="flex items-center justify-between"><p className="font-black text-slate-900 text-sm uppercase">{u.name}</p><span className="text-[8px] font-black text-slate-400">{lastMsgs[lastMsgs.length-1].timestamp}</span></div>
                           <p className="text-[11px] text-slate-500 truncate font-medium">{lastMsgs[lastMsgs.length-1].text || 'Attachment Received'}</p>
                        </div>
                     </div>
                   );
                })}
             </div>
           )}

           {activeTab === 'people' && (
              <div className="divide-y divide-slate-50">
                 {filteredUsers.length === 0 ? (
                   <div className="p-20 text-center text-slate-300 italic text-xs uppercase font-bold tracking-widest opacity-40">No people match "{searchTerm}"</div>
                 ) : (
                   filteredUsers.map(u => (
                     <div key={u.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-all cursor-pointer" onClick={() => setViewingProfile(u)}>
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-300 relative overflow-hidden">
                              {u.photoUrl ? <img src={u.photoUrl} className="w-full h-full object-cover" /> : <User className="w-6 h-6" />}
                           </div>
                           <div>
                              <p className="font-black text-xs uppercase text-slate-900">{u.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                 <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${u.role === AppUserRole.FIRM ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>{u.role} Node</span>
                                 {u.location && <p className="text-[9px] text-slate-400 font-bold uppercase flex items-center gap-1"><MapPin className="w-2.5 h-2.5" /> {u.location}</p>}
                              </div>
                           </div>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); setSelectedSession({id: getPrivateSessionId(me.id, u.id), name: u.name, data: u}); setActiveTab('chats'); }} className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><MessageSquare className="w-4 h-4" /></button>
                     </div>
                   ))
                 )}
              </div>
           )}

           {activeTab === 'groups' && (
             <div className="divide-y divide-slate-50">
                {filteredGroups.length === 0 ? (
                   <div className="p-20 text-center text-slate-300 italic text-xs uppercase font-bold tracking-widest opacity-40">No groups match "{searchTerm}"</div>
                ) : (
                  filteredGroups.map(g => (
                    <div key={g.id} onClick={() => setSelectedSession({id: g.id, name: g.name, type: 'group', data: g})} className={`p-6 flex items-center gap-5 cursor-pointer hover:bg-slate-50 ${selectedSession?.id === g.id ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}>
                       <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-indigo-600"><Hash /></div>
                       <div className="flex-1">
                          <p className="font-black text-slate-900 text-sm uppercase">{g.name}</p>
                          <p className="text-[9px] text-slate-400 font-black uppercase">{g.memberIds.length} Participants</p>
                       </div>
                    </div>
                  ))
                )}
             </div>
           )}
        </div>
      </aside>

      {/* CHAT VIEW */}
      <main className={`flex-1 flex flex-col bg-[#F9FAFB] ${!selectedSession ? 'hidden md:flex' : 'flex'}`}>
         {selectedSession ? (
           <>
              <header className="px-10 py-6 border-b flex items-center justify-between bg-white shadow-sm sticky top-0 z-20">
                 <div className="flex items-center gap-5">
                    <button onClick={() => setSelectedSession(null)} className="md:hidden p-2 text-slate-400"><ChevronLeft /></button>
                    <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl overflow-hidden">
                       {selectedSession.data?.photoUrl ? <img src={selectedSession.data.photoUrl} className="w-full h-full object-cover" /> : selectedSession.type === 'group' ? <Hash /> : <User />}
                    </div>
                    <div>
                       <h3 className="font-black text-slate-900 uppercase tracking-tight leading-none mb-1.5">{selectedSession.name}</h3>
                       <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                          <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Active Transmission</p>
                       </div>
                    </div>
                 </div>
                 {selectedSession.data && !selectedSession.type && (
                    <button onClick={() => setViewingProfile(selectedSession.data)} className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:text-indigo-600"><Info /></button>
                 )}
              </header>

              <div ref={scrollRef} className="flex-1 overflow-y-auto p-12 space-y-8 no-scrollbar">
                 {messages.map(m => (
                    <div key={m.id} className={`flex ${m.senderId === me.id ? 'justify-end' : 'justify-start'}`}>
                       <div className={`max-w-[70%] space-y-1 ${m.senderId === me.id ? 'items-end' : 'items-start'} flex flex-col`}>
                          {selectedSession.type === 'group' && m.senderId !== me.id && <p className="text-[9px] font-black text-indigo-600 uppercase mb-1">{m.senderName} • {m.senderRole}</p>}
                          <div className={`p-6 rounded-[2.5rem] shadow-sm relative ${m.senderId === me.id ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-slate-100 text-slate-900 rounded-tl-none'}`}>
                             {m.attachmentType === 'watermark_photo' && <img src={m.attachmentUrl} className="rounded-2xl mb-4 w-full h-auto shadow-lg" />}
                             {m.attachmentType === 'doc' && (
                                <div className="p-4 bg-black/5 rounded-xl flex items-center gap-4 mb-4 border border-black/5">
                                   <FileText className="w-8 h-8 text-indigo-400" />
                                   <div className="flex-1 overflow-hidden"><p className="text-xs font-bold truncate">{m.attachmentName}</p></div>
                                   <button onClick={() => window.open(m.attachmentUrl)} className="p-2 hover:bg-black/5 rounded-lg"><Download className="w-4 h-4" /></button>
                                </div>
                             )}
                             <p className="text-sm font-medium leading-relaxed">{m.text}</p>
                             <p className={`text-[8px] font-black uppercase mt-3 tracking-widest ${m.senderId === me.id ? 'text-indigo-200' : 'text-slate-300'}`}>{m.timestamp}</p>
                          </div>
                       </div>
                    </div>
                 ))}
              </div>

              <footer className="p-10 bg-white border-t space-y-6">
                 <div className="flex items-center gap-4">
                    <button onClick={startCamera} className="px-6 py-3.5 bg-indigo-50 text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 active:scale-95"><Camera className="w-4 h-4" /> Map Camera</button>
                    <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3.5 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 active:scale-95"><FileText className="w-4 h-4" /> Document</button>
                    <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />
                 </div>
                 <form onSubmit={e => { e.preventDefault(); if(input.trim()) handleSendMessage(input); }} className="flex gap-4 items-center">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="p-3 text-slate-400 hover:text-indigo-600 transition-colors">
                       <Paperclip className="w-6 h-6" />
                    </button>
                    <input value={input} onChange={e => setInput(e.target.value)} placeholder="Type master instruction..." className="flex-1 px-8 py-5 bg-slate-50 border border-slate-100 rounded-[2.5rem] outline-none focus:bg-white focus:ring-4 focus:ring-indigo-50 font-bold transition-all shadow-inner" />
                    <button type="submit" disabled={!input.trim()} className="p-5 bg-slate-900 text-white rounded-full shadow-2xl active:scale-90 disabled:opacity-30"><Send className="w-8 h-8" /></button>
                 </form>
              </footer>
           </>
         ) : (
           <div className="flex-1 flex flex-col items-center justify-center opacity-10 select-none grayscale">
              <LifeBuoy className="w-48 h-48 mb-10" />
              <h3 className="text-4xl font-black uppercase tracking-[0.4em]">Hub Protocol Active</h3>
           </div>
         )}
      </main>

      {/* GROUP CREATION MODAL */}
      {isCreatingGroup && (
        <div className="fixed inset-0 z-[1200] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-6 animate-in zoom-in">
           <div className="bg-white rounded-[3.5rem] p-12 max-w-sm w-full shadow-2xl relative">
              <button onClick={() => setIsCreatingGroup(false)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-900 transition-colors"><X /></button>
              <h4 className="text-2xl font-black text-slate-900 mb-8 uppercase text-center tracking-tighter">Initialize Group</h4>
              <input value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="Enter Group Name..." className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold outline-none mb-6 focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 mb-4">Select Workspace Nodes</p>
              <div className="space-y-3 mb-8 max-h-[250px] overflow-y-auto pr-2 no-scrollbar">
                 {users.filter(u => u.id !== me.id).map(u => (
                    <div key={u.id} onClick={() => setSelectedMembers(prev => prev.includes(u.id) ? prev.filter(id => id !== u.id) : [...prev, u.id])} className={`p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${selectedMembers.includes(u.id) ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-50 border border-slate-100'}`}>
                       <div>
                          <p className="font-bold text-xs uppercase">{u.name}</p>
                          <p className={`text-[8px] font-black uppercase ${selectedMembers.includes(u.id) ? 'text-white/50' : 'text-slate-400'}`}>{u.role}</p>
                       </div>
                       {selectedMembers.includes(u.id) ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </div>
                 ))}
              </div>
              <button onClick={handleCreateGroup} disabled={!groupName || selectedMembers.length === 0} className="w-full py-5 bg-indigo-600 text-white rounded-[1.5rem] font-black uppercase text-xs tracking-widest disabled:opacity-50 shadow-xl shadow-indigo-100 active:scale-95 transition-all">Establish Group</button>
           </div>
        </div>
      )}

      {/* PROFILE DETAIL MODAL */}
      {viewingProfile && (
        <div className="fixed inset-0 z-[1300] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-6 animate-in zoom-in">
           <div className="bg-white rounded-[3.5rem] p-12 max-w-sm w-full shadow-2xl relative text-center">
              <button onClick={() => setViewingProfile(null)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-900 transition-colors"><X /></button>
              <div className="w-32 h-32 bg-slate-900 rounded-[2.5rem] flex items-center justify-center text-white text-3xl font-black mx-auto mb-8 shadow-2xl relative overflow-hidden">
                 {viewingProfile.photoUrl ? <img src={viewingProfile.photoUrl} className="w-full h-full object-cover" /> : viewingProfile.name[0]}
              </div>
              <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-2">{viewingProfile.name}</h4>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-10">{viewingProfile.role} Node</div>
              
              <div className="space-y-4 mb-10 text-left">
                 <div className="p-5 bg-slate-50 rounded-2xl border flex items-center gap-4">
                    <MapPin className="text-indigo-600 w-5 h-5" />
                    <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Base Location</p><p className="text-sm font-bold text-slate-900">{viewingProfile.location || 'Encrypted'}</p></div>
                 </div>
                 <div className="p-5 bg-slate-50 rounded-2xl border flex items-center gap-4">
                    <Phone className="text-indigo-600 w-5 h-5" />
                    <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Secure Link</p><p className="text-sm font-bold text-slate-900">{viewingProfile.phoneNo || 'Not Provided'}</p></div>
                 </div>
                 <div className="p-5 bg-slate-50 rounded-2xl border flex items-center gap-4">
                    <Fingerprint className="text-indigo-600 w-5 h-5" />
                    <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Aadhar ID</p><p className="text-sm font-bold text-slate-900">{viewingProfile.aadharNo || 'Not Verified'}</p></div>
                 </div>
              </div>
              <button onClick={() => { setSelectedSession({id: getPrivateSessionId(me.id, viewingProfile.id), name: viewingProfile.name, data: viewingProfile}); setViewingProfile(null); setActiveTab('chats'); }} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl active:scale-95 transition-all">Direct Transmission</button>
           </div>
        </div>
      )}
    </div>
  );
};

export default AdminChatRoom;
