
import React, { useState, useEffect, useRef } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  Send, User, Users, Phone, MoreVertical,
  MessageSquare, ChevronLeft, Search, 
  UserPlus, Check, X, Camera, PhoneOff, 
  Clock, UserRound, ShieldCheck, Paperclip,
  Shield, Star, MapPin, Plus, LifeBuoy, Navigation,
  Image as ImageIcon, FileText, Video, Ban, 
  Smartphone, Maximize, Mic, VideoOff, Download, RefreshCw, EyeOff, MessageCircle,
  Lock
} from 'lucide-react';
import { 
  getAppById, getAppSession, getAppUsers, getChatMessages, sendChatMessage, 
  getAppGroups, getAppChatRequests, createChatGroup, sendPeerChatRequest, 
  updateChatRequestStatus, markMessagesAsRead, toggleBlockUser 
} from '../services/mockData';
import { AppUser, AppUserRole, ChatMessage, ChatGroup, ChatRequest } from '../types';

const { useParams, useNavigate } = RouterDOM;

const ChatRoom: React.FC = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [me, setMe] = useState<AppUser | null>(null);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [groups, setGroups] = useState<ChatGroup[]>([]);
  const [requests, setRequests] = useState<ChatRequest[]>([]);
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [activeTab, setActiveTab] = useState<'chats' | 'people' | 'requests'>('chats');
  const [searchTerm, setSearchTerm] = useState('');
  
  // States
  const [cameraMode, setCameraMode] = useState<'off' | 'on' | 'preview'>('off');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [callingState, setCallingState] = useState<'audio' | 'video' | null>(null);
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [showProfile, setShowProfile] = useState<AppUser | null>(null);

  useEffect(() => {
    if (appId) {
      const session = getAppSession(appId);
      if (!session) { navigate(`/app/${appId}/login`); return; }
      setMe(session);
      refreshData();
    }
  }, [appId]);

  const refreshData = () => {
    if (!appId || !me) return;
    setUsers(getAppUsers(appId));
    setRequests(getAppChatRequests(appId));
    setGroups(getAppGroups(appId));
  };

  useEffect(() => {
    if (appId && selectedSession && me) {
      setMessages(getChatMessages(appId, selectedSession.id));
      markMessagesAsRead(appId, selectedSession.id, me.id);
    }
  }, [appId, selectedSession, me]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const isChatAuthorized = (other: AppUser) => {
    if (!me) return false;
    if (other.id === 'support-desk') return true;
    // Admins are always authorized for everyone
    if (me.role === AppUserRole.ADMIN || other.role === AppUserRole.ADMIN) return true;
    return requests.some(r => r.status === 'accepted' && (
      (r.fromId === me.id && r.toId === other.id) || 
      (r.fromId === other.id && r.toId === me.id)
    ));
  };

  const isBlockedByMe = (id: string) => me?.blockedIds.includes(id) || false;
  const isMeBlockedByThem = (id: string) => {
    const target = users.find(u => u.id === id);
    return target?.blockedIds.includes(me?.id || '') || false;
  };

  const getUnreadCount = (sessionId: string) => {
    const msgs = getChatMessages(appId!, sessionId);
    return msgs.filter(m => m.senderId !== me?.id && !m.isRead).length;
  };

  const handleSendRequest = (toId: string) => {
    if (!me || !appId) return;
    sendPeerChatRequest({ id: Date.now().toString(), appId, fromId: me.id, toId, status: 'pending' });
    refreshData();
    alert("Connect request sent.");
  };

  const handleSendMessage = (text?: string, type: ChatMessage['attachmentType'] = undefined, url?: string, name?: string) => {
    if (!me || !appId || !selectedSession) return;
    if (isBlockedByMe(selectedSession.id) || isMeBlockedByThem(selectedSession.id)) {
      alert("Messaging disabled: Blocking active.");
      return;
    }
    
    const msg: ChatMessage = {
      id: Date.now().toString(), appId, sessionId: selectedSession.id, senderId: me.id, senderName: me.name, senderRole: me.role,
      text, isRead: false, attachmentUrl: url, attachmentType: type, attachmentName: name,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    sendChatMessage(msg);
    setMessages(prev => [...prev, msg]);
    setInput('');
  };

  const startCamera = async () => {
    setCameraMode('on');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) { alert("Camera failed."); setCameraMode('off'); }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);

    navigator.geolocation.getCurrentPosition(pos => {
      const date = new Date().toLocaleDateString();
      const time = new Date().toLocaleTimeString();
      const loc = `LAT: ${pos.coords.latitude.toFixed(4)} LNG: ${pos.coords.longitude.toFixed(4)}`;
      
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(0, canvasRef.current!.height - 100, canvasRef.current!.width, 100);
      ctx.fillStyle = "white";
      ctx.font = "bold 20px Inter";
      ctx.fillText(loc, 30, canvasRef.current!.height - 60);
      ctx.font = "16px Inter";
      ctx.fillText(`${date} | ${time}`, 30, canvasRef.current!.height - 30);
      
      setCapturedImage(canvasRef.current!.toDataURL('image/jpeg'));
      setCameraMode('preview');
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let type: ChatMessage['attachmentType'] = 'doc';
      if (file.type.startsWith('image/')) type = 'image';
      else if (file.type.startsWith('video/')) type = 'video';
      else if (file.type.includes('pdf')) type = 'pdf';
      handleSendMessage(undefined, type, reader.result as string, file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateGroup = () => {
    if (!appId || !me || !groupName.trim() || selectedMembers.length < 2) return;
    
    const newGroup: ChatGroup = {
      id: `group-${Date.now()}`,
      appId,
      name: groupName.trim(),
      memberIds: [...selectedMembers, me.id],
      createdBy: me.id
    };
    
    createChatGroup(newGroup);
    refreshData();
    setIsCreatingGroup(false);
    setGroupName('');
    setSelectedMembers([]);
    alert("Handshake Group Initialized.");
  };

  const toggleBlock = (id: string) => {
    if (!me || !appId) return;
    toggleBlockUser(appId, me.id, id);
    setMe({ ...me, blockedIds: me.blockedIds.includes(id) ? me.blockedIds.filter(bid => bid !== id) : [...me.blockedIds, id] });
    refreshData();
  };

  if (!me) return null;

  return (
    <div className="h-screen flex bg-white font-inter overflow-hidden relative">
      
      {/* CAMERA MODULE */}
      {cameraMode !== 'off' && (
        <div className="fixed inset-0 z-[1000] bg-black flex flex-col">
          {cameraMode === 'on' ? (
            <video ref={videoRef} autoPlay playsInline className="flex-1 object-cover" />
          ) : (
            <img src={capturedImage!} className="flex-1 object-contain" />
          )}
          <div className="h-40 bg-slate-950 flex items-center justify-center gap-12 relative px-10">
            <button onClick={() => setCameraMode('off')} className="p-4 text-white/50 hover:text-white"><X className="w-8 h-8" /></button>
            {cameraMode === 'on' ? (
              <button onClick={capturePhoto} className="w-20 h-20 bg-white rounded-full border-8 border-slate-800 active:scale-95 transition-all" />
            ) : (
              <div className="flex gap-6">
                <button onClick={() => setCameraMode('on')} className="p-4 bg-white/10 text-white rounded-full"><RefreshCw /></button>
                <button onClick={() => { handleSendMessage(undefined, 'watermark_photo', capturedImage!); setCameraMode('off'); }} className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center text-white"><Send /></button>
              </div>
            )}
            <div className="w-16" />
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}

      {/* CALLING MODULE */}
      {callingState && (
        <div className="fixed inset-0 z-[1100] bg-indigo-950 flex flex-col items-center justify-center text-white p-10 text-center animate-in zoom-in">
          <div className="w-32 h-32 bg-indigo-600 rounded-full flex items-center justify-center mb-8 mx-auto shadow-2xl relative">
             <User className="w-16 h-16" />
             <div className="absolute inset-0 rounded-full border-4 border-indigo-400 animate-ping opacity-20" />
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tight mb-2">{selectedSession?.name}</h2>
          <p className="text-indigo-400 font-black text-xs uppercase tracking-widest animate-pulse">Connecting {callingState} link...</p>
          <div className="mt-64 flex gap-8">
             <button onClick={() => setCallingState(null)} className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center shadow-xl active:scale-90 transition-all"><PhoneOff /></button>
             {callingState === 'video' && <button className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md"><VideoOff /></button>}
          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <aside className={`w-full md:w-[400px] border-r flex flex-col ${selectedSession ? 'hidden md:flex' : 'flex'}`}>
        <header className="px-8 py-8 border-b bg-slate-50 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <button onClick={() => navigate(-1)} className="p-3 bg-white text-slate-400 rounded-2xl border active:scale-95 shadow-sm"><ChevronLeft className="w-5 h-5" /></button>
              <h2 className="font-black text-xs uppercase tracking-widest text-slate-900 leading-none">Messenger Hub</h2>
           </div>
        </header>

        <div className="flex border-b">
           {['chats', 'people', 'requests'].map(tab => (
             <button key={tab} onClick={() => setActiveTab(tab as any)} className={`flex-1 py-5 text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}>
                {tab}
             </button>
           ))}
        </div>

        <div className="p-5 border-b bg-white">
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
              <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder={me.role === AppUserRole.ADMIN ? "Search Location..." : "Search Connections..."} className="w-full pl-12 pr-6 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold outline-none focus:bg-white transition-all shadow-inner" />
           </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar">
           {activeTab === 'chats' && (
             <>
                {/* PINNED: PLATFORM SUPPORT (SECRET CHAT) */}
                <div onClick={() => setSelectedSession({id: 'support-desk', name: 'Platform Support', type: 'individual'})} className="p-6 border-b flex items-center gap-5 cursor-pointer bg-emerald-50/20 hover:bg-emerald-50/40">
                   <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg"><LifeBuoy /></div>
                   <div className="flex-1">
                      <p className="font-black text-slate-900 text-sm uppercase tracking-tight">Secret Support</p>
                      <p className="text-[9px] text-emerald-600 font-black uppercase tracking-widest mt-1">Platform Developer</p>
                   </div>
                   {getUnreadCount('support-desk') > 0 && <div className="w-5 h-5 bg-emerald-600 rounded-full flex items-center justify-center text-[9px] text-white font-black">{getUnreadCount('support-desk')}</div>}
                </div>

                {/* PINNED: WORKSPACE ADMIN (DUE TO LINK JOIN) */}
                {me.role !== AppUserRole.ADMIN && users.filter(u => u.role === AppUserRole.ADMIN).map(admin => (
                  <div key={admin.id} onClick={() => setSelectedSession({id: admin.id, name: admin.name, type: 'individual', data: admin})} className={`p-6 border-b flex items-center gap-5 cursor-pointer hover:bg-slate-50 ${selectedSession?.id === admin.id ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}>
                    <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white relative">
                       <Shield className="w-6 h-6" />
                       <div className="absolute -top-1 -right-1 p-1 bg-amber-400 rounded-full border-2 border-white"><Star className="w-2.5 h-2.5 text-slate-900 fill-current" /></div>
                    </div>
                    <div className="flex-1">
                       <p className="font-black text-slate-900 text-sm uppercase tracking-tight">Workspace Admin</p>
                       <p className="text-[9px] text-indigo-600 font-black uppercase tracking-widest mt-1">{admin.name}</p>
                    </div>
                    {getUnreadCount(admin.id) > 0 && <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-[9px] text-white font-black">{getUnreadCount(admin.id)}</div>}
                  </div>
                ))}

                {/* GROUPS */}
                {groups.map(g => (
                   <div key={g.id} onClick={() => setSelectedSession({id: g.id, name: g.name, type: 'group', data: g})} className={`p-6 border-b flex items-center gap-5 cursor-pointer hover:bg-slate-50 ${selectedSession?.id === g.id ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}>
                      <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400"><Users /></div>
                      <div className="flex-1">
                         <p className="font-black text-slate-900 text-sm uppercase tracking-tight">{g.name}</p>
                         <p className="text-[9px] text-slate-400 font-black uppercase mt-1">{g.memberIds.length} Nodes</p>
                      </div>
                   </div>
                ))}

                {/* AUTOMATIC LIST FOR ADMINS OR AUTHORIZED PEERS */}
                {users.filter(u => {
                   if (u.id === me.id || u.role === AppUserRole.ADMIN) return false;
                   if (me.role === AppUserRole.ADMIN) return true; // Admins see everyone
                   return isChatAuthorized(u); // Others only see accepted connections
                }).map(u => (
                  <div key={u.id} onClick={() => setSelectedSession({id: u.id, name: u.name, type: 'individual', data: u})} className={`p-6 border-b flex items-center gap-5 cursor-pointer hover:bg-slate-50 ${selectedSession?.id === u.id ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}>
                    <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-300 relative overflow-hidden">
                      {u.photoUrl ? <img src={u.photoUrl} className="w-full h-full object-cover" /> : <UserRound />}
                    </div>
                    <div className="flex-1">
                      <p className="font-black text-slate-900 text-sm uppercase tracking-tight leading-none">{u.name}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                         <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{u.role}</p>
                         {u.location && <p className="text-[9px] text-indigo-400 font-black uppercase flex items-center gap-1"><MapPin className="w-2.5 h-2.5" /> {u.location}</p>}
                      </div>
                    </div>
                    {getUnreadCount(u.id) > 0 && <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-[9px] text-white font-black">{getUnreadCount(u.id)}</div>}
                  </div>
                ))}

                {me.role === AppUserRole.ADMIN && (
                   <button onClick={() => setIsCreatingGroup(true)} className="w-full p-8 border-b flex items-center gap-5 hover:bg-slate-50 transition-all text-indigo-600 font-black uppercase text-[10px] tracking-widest group">
                      <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm"><Plus /></div>
                      Initialize Multi-Node Group
                   </button>
                )}
             </>
           )}

           {activeTab === 'people' && (
             users.filter(u => u.id !== me.id).map(u => (
                <div key={u.id} className="p-6 flex items-center justify-between border-b bg-white hover:bg-slate-50 transition-all">
                    <div className="flex items-center gap-4 cursor-pointer" onClick={() => setShowProfile(u)}>
                      <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-300 relative overflow-hidden">
                        {u.photoUrl ? <img src={u.photoUrl} className="w-full h-full object-cover" /> : <UserRound className="w-6 h-6" />}
                      </div>
                      <div>
                          <p className="font-black text-xs uppercase text-slate-900 tracking-tight">{u.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{u.role}</p>
                             {u.location && <p className="text-[9px] text-indigo-400 font-black uppercase flex items-center gap-1"><MapPin className="w-2.5 h-2.5" /> {u.location}</p>}
                          </div>
                      </div>
                    </div>
                    {isChatAuthorized(u) ? (
                      <button onClick={() => { setSelectedSession({id: u.id, name: u.name, type: 'individual', data: u}); setActiveTab('chats'); }} className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><Check className="w-4 h-4" /></button>
                    ) : (
                      <button onClick={() => handleSendRequest(u.id)} className="p-3.5 bg-indigo-600 text-white rounded-xl shadow-lg active:scale-95 transition-all"><UserPlus className="w-4 h-4" /></button>
                    )}
                </div>
             ))
           )}

           {activeTab === 'requests' && (
              requests.filter(r => r.toId === me.id && r.status === 'pending').map(r => {
                const sender = users.find(u => u.id === r.fromId);
                if (!sender) return null;
                return (
                  <div key={r.id} className="p-8 bg-white border-b flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-black">{sender.name[0]}</div>
                       <div>
                          <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{sender.name}</p>
                          <p className="text-[9px] font-black text-indigo-600 uppercase mt-1 italic">New Connect Node</p>
                       </div>
                    </div>
                    <div className="flex gap-2">
                       <button onClick={() => { updateChatRequestStatus(r.id, 'accepted'); refreshData(); }} className="p-3 bg-emerald-600 text-white rounded-xl shadow-xl active:scale-90"><Check className="w-4 h-4" /></button>
                       <button onClick={() => { updateChatRequestStatus(r.id, 'rejected'); refreshData(); }} className="p-3 bg-red-100 text-red-600 rounded-xl"><X className="w-4 h-4" /></button>
                    </div>
                  </div>
                );
              })
           )}
        </div>
      </aside>

      {/* CHAT VIEW */}
      <main className={`flex-1 flex flex-col bg-[#F9FAFB] ${!selectedSession ? 'hidden md:flex' : 'flex'}`}>
         {selectedSession ? (
           <>
              <header className="px-10 py-6 border-b flex items-center justify-between bg-white shadow-sm z-10 sticky top-0">
                 <div className="flex items-center gap-5">
                    <button onClick={() => setSelectedSession(null)} className="md:hidden p-2 -ml-5 text-slate-400"><ChevronLeft className="w-8 h-8" /></button>
                    <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-2xl relative overflow-hidden">
                       {selectedSession.data?.photoUrl ? <img src={selectedSession.data.photoUrl} className="w-full h-full object-cover" /> : selectedSession.type === 'group' ? <Users className="w-6 h-6" /> : <User className="w-6 h-6" />}
                    </div>
                    <div>
                       <h3 className="font-black text-slate-900 uppercase tracking-tight leading-none mb-1.5">{selectedSession.name}</h3>
                       <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                          <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Handshake Active</p>
                       </div>
                    </div>
                 </div>
                 <div className="flex items-center gap-3">
                    {selectedSession.type === 'individual' && isChatAuthorized(selectedSession.data || {role: 'ADMIN'} as any) && (
                       <>
                          <button onClick={() => setCallingState('audio')} className="p-5 bg-indigo-50 text-indigo-600 rounded-[1.5rem] hover:bg-indigo-600 hover:text-white transition-all active:scale-90"><Phone className="w-5 h-5" /></button>
                          <button onClick={() => setCallingState('video')} className="p-5 bg-emerald-50 text-emerald-600 rounded-[1.5rem] hover:bg-emerald-600 hover:text-white transition-all active:scale-90"><Video className="w-5 h-5" /></button>
                       </>
                    )}
                    <button onClick={() => toggleBlock(selectedSession.id)} className={`p-5 rounded-[1.5rem] transition-all ${isBlockedByMe(selectedSession.id) ? 'bg-red-600 text-white' : 'bg-slate-50 text-slate-400 hover:text-red-500'}`}>
                       <Ban className="w-5 h-5" />
                    </button>
                 </div>
              </header>

              <div ref={scrollRef} className="flex-1 overflow-y-auto p-12 space-y-8 no-scrollbar relative">
                 {!isChatAuthorized(selectedSession.data || {role: 'ADMIN'} as any) && selectedSession.id !== 'support-desk' && (
                    <div className="absolute inset-0 z-20 bg-slate-100/80 backdrop-blur-sm flex flex-col items-center justify-center p-10 text-center animate-in fade-in">
                       <Lock className="w-16 h-16 text-slate-300 mb-6" />
                       <h4 className="text-xl font-black text-slate-900 uppercase tracking-tight">Permission Required</h4>
                       <p className="text-slate-500 font-medium max-w-xs mt-2 italic leading-relaxed">Connect request must be accepted before exchanging transmissions.</p>
                    </div>
                 )}

                 {messages.map(m => (
                   <div key={m.id} className={`flex ${m.senderId === me.id ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] space-y-2 flex flex-col ${m.senderId === me.id ? 'items-end' : 'items-start'}`}>
                         <div className={`p-6 rounded-[2.5rem] shadow-sm relative ${m.senderId === me.id ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-slate-100 text-slate-900 rounded-tl-none'}`}>
                            {m.attachmentType ? (
                               <div className="space-y-4">
                                  {(m.attachmentType==='image' || m.attachmentType==='watermark_photo') && (
                                     <div className="rounded-3xl overflow-hidden border border-white/10 shadow-lg bg-slate-900 relative group">
                                        <img src={m.attachmentUrl} className="w-full h-auto max-h-[500px] object-contain mx-auto" />
                                        <button onClick={() => window.open(m.attachmentUrl)} className="absolute top-4 right-4 p-2.5 bg-black/40 rounded-xl text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"><Download className="w-4 h-4" /></button>
                                     </div>
                                  )}
                                  {(m.attachmentType==='pdf' || m.attachmentType==='doc') && (
                                     <div className="p-5 bg-slate-50/10 rounded-2xl flex items-center gap-5 border border-white/5">
                                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm"><FileText /></div>
                                        <div className="flex-1 overflow-hidden"><p className="text-[9px] font-black uppercase tracking-widest leading-none mb-1 opacity-60">Audit Resource Node</p><p className="text-sm font-bold truncate">{m.attachmentName}</p></div>
                                        <button onClick={() => alert("Initializing Download Gateway...")} className="p-3 bg-white/10 rounded-xl text-white"><Download className="w-4 h-4" /></button>
                                     </div>
                                  )}
                                  {m.attachmentType==='video' && (
                                     <div className="rounded-3xl overflow-hidden bg-black aspect-video relative border border-white/5 shadow-xl">
                                        <video src={m.attachmentUrl} controls className="w-full h-full" />
                                     </div>
                                  )}
                                  <p className="text-sm font-medium leading-relaxed">{m.text}</p>
                               </div>
                            ) : (
                               <p className="text-sm font-medium leading-relaxed">{m.text}</p>
                            )}
                            <div className="flex items-center justify-between mt-4 gap-8">
                               <p className={`text-[8px] font-black uppercase tracking-widest ${m.senderId === me.id ? 'text-indigo-200' : 'text-slate-300'}`}>{m.timestamp}</p>
                               {m.senderId === me.id && <div className={`flex gap-0.5 ${m.isRead ? 'text-emerald-400' : 'text-indigo-300'}`}><Check className="w-2.5 h-2.5" /><Check className="w-2.5 h-2.5 -ml-1.5" /></div>}
                            </div>
                         </div>
                      </div>
                   </div>
                 ))}
              </div>

              <footer className="p-10 bg-white border-t space-y-6">
                 <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-1">
                    <button onClick={startCamera} className="px-6 py-3.5 bg-indigo-50 text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-sm shrink-0 active:scale-95 transition-all"><ShieldCheck className="w-4 h-4" /> Evidence Camera</button>
                    <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3.5 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shrink-0 hover:bg-slate-100 transition-all"><FileText className="w-4 h-4" /> Resource File</button>
                    <input ref={fileInputRef} type="file" onChange={handleFileUpload} className="hidden" />
                 </div>
                 <form onSubmit={e => { e.preventDefault(); if(input.trim()) handleSendMessage(input); }} className="flex gap-5 items-center">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="p-3 text-slate-400 hover:text-indigo-600 transition-colors">
                       <Paperclip className="w-6 h-6" />
                    </button>
                    <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Type secure message..." className="flex-1 px-8 py-5 bg-slate-50 border border-slate-100 rounded-[2.5rem] outline-none focus:bg-white focus:ring-4 focus:ring-indigo-50 font-bold text-sm transition-all shadow-inner" />
                    <button type="submit" disabled={!input.trim()} className={`p-5 rounded-full transition-all shadow-2xl active:scale-90 ${input.trim() ? 'bg-slate-900 text-white shadow-indigo-100' : 'bg-slate-100 text-slate-300'}`}><Send className="w-7 h-7" /></button>
                 </form>
              </footer>
           </>
         ) : (
           <div className="flex-1 flex flex-col items-center justify-center p-20 text-center opacity-30 select-none">
              <div className="w-48 h-48 bg-slate-50 rounded-[4rem] flex items-center justify-center mb-12 shadow-inner">
                 <MessageCircle className="w-24 h-24 text-indigo-100" />
              </div>
              <h3 className="text-4xl font-black uppercase text-slate-900 tracking-tighter mb-4">Secured Hub Active</h3>
              <p className="max-w-xs text-sm font-medium italic leading-relaxed">Select a node to initialize handshake. Personal details stay hidden until connection is accepted.</p>
           </div>
         )}
      </main>

      {/* GROUP CREATION MODAL */}
      {isCreatingGroup && (
        <div className="fixed inset-0 z-[1200] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
           <div className="bg-white rounded-[3.5rem] p-12 max-w-sm w-full shadow-2xl relative">
              <button onClick={() => setIsCreatingGroup(false)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-900"><X /></button>
              <h4 className="text-2xl font-black text-slate-900 mb-8 uppercase text-center tracking-tighter">Initialize Group</h4>
              <input type="text" value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="Group Name..." className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold outline-none mb-6 focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 mb-4">Select Nodes (3-9)</p>
              <div className="space-y-3 mb-8 max-h-[250px] overflow-y-auto pr-2 no-scrollbar">
                 {users.filter(u => u.id !== me.id).map(u => (
                    <div key={u.id} onClick={() => setSelectedMembers(prev => prev.includes(u.id) ? prev.filter(id => id !== u.id) : [...prev, u.id])} className={`p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${selectedMembers.includes(u.id) ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-50 border border-slate-100'}`}>
                       <span className="font-bold text-xs uppercase">{u.name}</span>
                       {selectedMembers.includes(u.id) ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </div>
                 ))}
              </div>
              <button onClick={handleCreateGroup} disabled={selectedMembers.length < 2 || !groupName || selectedMembers.length > 8} className="w-full py-5 bg-indigo-600 text-white rounded-[1.5rem] font-black uppercase text-xs tracking-widest disabled:opacity-50 shadow-xl shadow-indigo-100 active:scale-95 transition-all">Establish Group</button>
           </div>
        </div>
      )}

      {/* PROFILE DETAIL MODAL */}
      {showProfile && (
        <div className="fixed inset-0 z-[1300] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-6 animate-in zoom-in">
           <div className="bg-white rounded-[3.5rem] p-12 max-w-sm w-full shadow-2xl relative text-center">
              <button onClick={() => setShowProfile(null)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-900"><X /></button>
              <div className="w-32 h-32 bg-slate-900 rounded-[2.5rem] flex items-center justify-center text-white text-3xl font-black mx-auto mb-8 shadow-2xl relative overflow-hidden">
                 {showProfile.photoUrl ? <img src={showProfile.photoUrl} className="w-full h-full object-cover" /> : showProfile.name[0]}
              </div>
              <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-2">{showProfile.name}</h4>
              <p className="text-indigo-600 font-black text-[10px] uppercase tracking-widest mb-10">{showProfile.role} Node</p>
              
              <div className="space-y-4 mb-10 text-left">
                 <div className="p-5 bg-slate-50 rounded-2xl border flex items-center gap-4">
                    <MapPin className="text-indigo-600 w-5 h-5" />
                    <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Base Location</p><p className="text-sm font-bold text-slate-900">{showProfile.location || 'Encrypted'}</p></div>
                 </div>
                 <div className="p-5 bg-slate-50 rounded-2xl border flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <Phone className="text-indigo-600 w-5 h-5" />
                       <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Secure Link</p><p className="text-sm font-bold text-slate-900">{isChatAuthorized(showProfile) ? showProfile.phoneNo || 'Node Pending' : '••••••••••'}</p></div>
                    </div>
                    {!isChatAuthorized(showProfile) && <EyeOff className="w-4 h-4 text-slate-300" />}
                 </div>
              </div>

              <div className="space-y-3">
                {!isChatAuthorized(showProfile) ? (
                  <button onClick={() => { handleSendRequest(showProfile.id); setShowProfile(null); }} className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl active:scale-95 transition-all">Request Secure Access</button>
                ) : (
                  <button onClick={() => { setSelectedSession({id: showProfile.id, name: showProfile.name, type: 'individual', data: showProfile}); setShowProfile(null); }} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl active:scale-95 transition-all">Open Transmission</button>
                )}
                <button onClick={() => { toggleBlock(showProfile.id); setShowProfile(null); }} className={`w-full py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest border transition-all ${isBlockedByMe(showProfile.id) ? 'bg-red-50 text-red-600 border-red-100' : 'bg-white text-slate-400 border-slate-100 hover:text-red-500'}`}>
                   {isBlockedByMe(showProfile.id) ? 'Unblock Node' : 'Block Connection'}
                </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default ChatRoom;
