
import React, { useState, useEffect, useRef } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  Send, User, Users, Phone, MessageSquare, ChevronLeft, Search, 
  UserPlus, Check, X, Camera, Shield, Star, MapPin, Paperclip,
  LifeBuoy, FileText, RefreshCw, Lock, EyeOff, Info, Mail, Hash, Download
} from 'lucide-react';
import { 
  getAppUsers, getChatMessages, sendChatMessage, 
  getAppChatRequests, sendPeerChatRequest, 
  updateChatRequestStatus, markMessagesAsRead, getPrivateSessionId, getAppGroups
} from '../../services/mockData';
import { AppUser, AppUserRole, ChatMessage, ChatRequest, ChatGroup } from '../../types';

const { useParams, useNavigate } = RouterDOM;

const FirmChatRoom: React.FC<{ me: AppUser }> = ({ me: initialMe }) => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [me, setMe] = useState(initialMe);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [requests, setRequests] = useState<ChatRequest[]>([]);
  const [groups, setGroups] = useState<ChatGroup[]>([]);
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [activeTab, setActiveTab] = useState<'chats' | 'people' | 'requests'>('chats');
  const [viewingProfile, setViewingProfile] = useState<AppUser | null>(null);
  
  const [cameraMode, setCameraMode] = useState<'off' | 'on' | 'preview'>('off');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  useEffect(() => { refreshData(); }, []);
  useEffect(() => {
    if (selectedSession) {
      setMessages(getChatMessages(appId!, selectedSession.id));
      markMessagesAsRead(appId!, selectedSession.id, me.id);
    }
  }, [selectedSession, messages.length]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const refreshData = () => {
    if (appId) {
      setUsers(getAppUsers(appId));
      setRequests(getAppChatRequests(appId));
      setGroups(getAppGroups(appId).filter(g => g.memberIds.includes(me.id)));
    }
  };

  const isChatAuthorized = (other: AppUser) => {
    if (other.id === 'support-desk' || other.role === AppUserRole.ADMIN) return true;
    return requests.some(r => r.status === 'accepted' && (
      (r.fromId === me.id && r.toId === other.id) || (r.fromId === other.id && r.toId === me.id)
    ));
  };

  const handleSendMessage = (text?: string, type: ChatMessage['attachmentType'] = undefined, url?: string, name?: string) => {
    if (!selectedSession) return;
    const msg: ChatMessage = {
      id: Date.now().toString(), appId: appId!, sessionId: selectedSession.id, senderId: me.id, senderName: me.name, senderRole: me.role,
      text, isRead: false, attachmentUrl: url, attachmentType: type, attachmentName: name,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    sendChatMessage(msg);
    setMessages(prev => [...prev, msg]);
    setInput('');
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

  const startCamera = async () => {
    setCameraMode('on');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) { setCameraMode('off'); }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx?.drawImage(videoRef.current, 0, 0);
    setCapturedImage(canvasRef.current!.toDataURL('image/jpeg', 0.9));
    setCameraMode('preview');
  };

  return (
    <div className="h-screen flex bg-white font-inter overflow-hidden relative">
      {/* CAMERA MODULE */}
      {cameraMode !== 'off' && (
        <div className="fixed inset-0 z-[1000] bg-black flex flex-col">
          <header className="absolute top-0 left-0 right-0 p-6 z-50 flex">
             <button onClick={() => setCameraMode('off')} className="p-4 bg-black/40 text-white rounded-2xl backdrop-blur-md active:scale-95 border border-white/10 flex items-center gap-2"><X /></button>
          </header>
          {cameraMode === 'on' ? <video ref={videoRef} autoPlay playsInline className="flex-1 object-cover" /> : <img src={capturedImage!} className="flex-1 object-contain" />}
          <div className="h-44 bg-slate-950 flex items-center justify-center gap-12">
            {cameraMode === 'on' ? <button onClick={capturePhoto} className="w-24 h-24 bg-white rounded-full border-[10px] border-slate-800" /> : 
              <button onClick={() => { handleSendMessage(undefined, 'watermark_photo', capturedImage!); setCameraMode('off'); }} className="w-24 h-24 bg-indigo-600 rounded-full flex items-center justify-center text-white"><Send /></button>}
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}

      {/* SIDEBAR */}
      <aside className={`w-full md:w-[380px] border-r flex flex-col ${selectedSession ? 'hidden md:flex' : 'flex'}`}>
        <header className="p-6 border-b flex items-center gap-4 bg-slate-50">
           <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-xl shadow-sm border"><ChevronLeft /></button>
           <h2 className="font-black text-xs uppercase tracking-widest text-slate-900">Firm Workspace</h2>
        </header>

        <div className="flex border-b text-[10px] font-black uppercase tracking-widest bg-white">
           {['chats', 'people', 'requests'].map(t => (
             <button key={t} onClick={() => setActiveTab(t as any)} className={`flex-1 py-5 transition-all ${activeTab === t ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}>{t}</button>
           ))}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar">
          {activeTab === 'chats' && (
            <div className="divide-y divide-slate-50">
              <div onClick={() => setSelectedSession({id: 'support-desk', name: 'Platform Support'})} className="p-5 flex items-center gap-4 cursor-pointer hover:bg-emerald-50">
                 <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg"><LifeBuoy /></div>
                 <div><p className="font-black text-slate-900 text-sm">Secret Support</p></div>
              </div>

              {/* Groups */}
              {groups.map(g => (
                 <div key={g.id} onClick={() => setSelectedSession({id: g.id, name: g.name, type: 'group', data: g})} className={`p-5 flex items-center gap-4 cursor-pointer hover:bg-slate-50 ${selectedSession?.id === g.id ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}>
                    <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm"><Hash /></div>
                    <div><p className="font-black text-slate-900 text-sm uppercase">{g.name}</p><p className="text-[9px] text-slate-400 font-bold">Multi-Node Group</p></div>
                 </div>
              ))}

              {users.filter(u => u.role === AppUserRole.ADMIN).map(admin => (
                <div key={admin.id} onClick={() => setSelectedSession({id: getPrivateSessionId(me.id, admin.id), name: admin.name, data: admin})} className="p-5 flex items-center gap-4 cursor-pointer hover:bg-slate-50">
                   <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white relative"><Shield className="w-5 h-5" /><Star className="absolute -top-1 -right-1 w-3 h-3 text-amber-400 fill-current" /></div>
                   <div><p className="font-black text-slate-900 text-sm">Workspace Admin</p><p className="text-[9px] text-indigo-600 font-bold">{admin.name}</p></div>
                </div>
              ))}
            </div>
          )}
          {/* People and Requests tabs same as before... */}
        </div>
      </aside>

      <main className={`flex-1 flex flex-col bg-slate-50 ${!selectedSession ? 'hidden md:flex' : 'flex'}`}>
         {selectedSession ? (
           <>
              <header className="p-6 bg-white border-b flex items-center justify-between shadow-sm">
                 <div className="flex items-center gap-4">
                    <button onClick={() => setSelectedSession(null)} className="md:hidden"><ChevronLeft /></button>
                    <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black overflow-hidden">
                       {selectedSession.data?.photoUrl ? <img src={selectedSession.data.photoUrl} className="w-full h-full object-cover" /> : selectedSession.type === 'group' ? <Hash /> : selectedSession.name[0]}
                    </div>
                    <h3 className="font-black text-sm uppercase tracking-tighter">{selectedSession.name}</h3>
                 </div>
              </header>
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar">
                 {messages.map(m => (
                    <div key={m.id} className={`flex ${m.senderId === me.id ? 'justify-end' : 'justify-start'}`}>
                       <div className={`flex flex-col ${m.senderId === me.id ? 'items-end' : 'items-start'} max-w-[75%] gap-1`}>
                          {selectedSession.type === 'group' && m.senderId !== me.id && <p className="text-[9px] font-black text-indigo-600 uppercase">{m.senderName}</p>}
                          <div className={`p-4 rounded-2xl ${m.senderId === me.id ? 'bg-indigo-600 text-white' : 'bg-white border text-slate-900'}`}>
                             {m.attachmentType === 'watermark_photo' && <img src={m.attachmentUrl} className="rounded-xl mb-2 w-full h-auto" />}
                             <p className="text-sm font-medium">{m.text}</p>
                             <p className="text-[8px] mt-2 opacity-50 uppercase font-black">{m.timestamp}</p>
                          </div>
                       </div>
                    </div>
                 ))}
              </div>
              <footer className="p-6 bg-white border-t space-y-4">
                 <div className="flex gap-2">
                    <button onClick={startCamera} className="p-3 bg-indigo-50 text-indigo-600 rounded-xl flex items-center gap-2 px-4 shadow-sm active:scale-95"><Camera className="w-5 h-5" /><span className="text-[10px] font-black uppercase">Map Camera</span></button>
                 </div>
                 <form onSubmit={e => { e.preventDefault(); if(input.trim()) handleSendMessage(input); }} className="flex gap-3 items-center">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                      <Paperclip className="w-6 h-6" />
                    </button>
                    <input value={input} onChange={e => setInput(e.target.value)} placeholder="Type transmission..." className="flex-1 px-5 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-50 font-bold" />
                    <button type="submit" disabled={!input.trim()} className="p-3 bg-slate-900 text-white rounded-xl active:scale-90 shadow-lg"><Send /></button>
                    <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />
                 </form>
              </footer>
           </>
         ) : (
           <div className="flex-1 flex flex-col items-center justify-center opacity-10"><MessageSquare className="w-20 h-20" /><p className="font-black uppercase tracking-widest text-xs mt-4">Hub Ready</p></div>
         )}
      </main>
    </div>
  );
};

export default FirmChatRoom;
