
import React, { useState, useEffect, useRef } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  ArrowLeft, Building2, MapPin, FileText, CheckCircle2, 
  Camera, X, RefreshCw, ShieldCheck, Clock, User, Phone, Fingerprint, Image as ImageIcon, Upload, Send, Banknote, Calendar
} from 'lucide-react';
import { getAppFormEntries, saveFormEntry, getAppSession } from '../services/mockData';
import { AuditFormEntry, DynamicField } from '../types';

const { useParams, useNavigate } = RouterDOM;

const AuditExecutionForm: React.FC = () => {
  const { appId, entryId } = useParams();
  const navigate = useNavigate();
  const [entry, setEntry] = useState<AuditFormEntry | null>(null);
  const [me, setMe] = useState(getAppSession(appId || ''));
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const [personalDetails, setPersonalDetails] = useState({
    name: '',
    phone: '',
    aadhar: ''
  });

  const [dynamicFields, setDynamicFields] = useState<DynamicField[]>([]);
  const [cameraActive, setCameraActive] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (appId && entryId && me) {
      const all = getAppFormEntries(appId);
      const found = all.find(e => e.id === entryId);
      if (found) {
        setEntry(found);
        setDynamicFields(found.dynamicFields || []);
        setPersonalDetails({
          name: me.name || '',
          phone: me.phoneNo || '',
          aadhar: me.aadharNo || ''
        });
      }
    }
  }, [appId, entryId, me]);

  const startCamera = async (fieldId: string) => {
    setCameraActive(fieldId);
    setCapturedPreview(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) { alert("Please allow camera access."); }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setCameraActive(null);
    setCapturedPreview(null);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current || !cameraActive) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);

    navigator.geolocation.getCurrentPosition(pos => {
      const now = new Date();
      const day = now.toLocaleDateString('en-US', { weekday: 'long' });
      const date = now.toLocaleDateString('en-GB');
      const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const latLng = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
      
      const h = canvasRef.current!.height;
      const w = canvasRef.current!.width;

      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.fillRect(0, h - 140, w, 140);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 32px Inter, sans-serif";
      ctx.fillText(latLng, 40, h - 85);
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.font = "22px Inter, sans-serif";
      ctx.fillText(`${day} | ${date} | ${time}`, 40, h - 45);
      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.font = "bold 16px Inter, sans-serif";
      ctx.fillText(entry?.firmName?.toUpperCase() || "AUDIT EVIDENCE", w - 350, h - 45);
      
      setCapturedPreview(canvasRef.current!.toDataURL('image/jpeg', 0.9));
    }, () => {
      setCapturedPreview(canvasRef.current!.toDataURL('image/jpeg'));
    });
  };

  const confirmPhoto = () => {
    if (!capturedPreview || !cameraActive) return;
    setDynamicFields(prev => prev.map(f => f.id === cameraActive ? { ...f, value: capturedPreview } : f));
    stopCamera();
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>, fieldId: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setDynamicFields(prev => prev.map(f => f.id === fieldId ? { ...f, value: base64 } : f));
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryId || !appId || !me || !entry) return;
    setLoading(true);
    setTimeout(() => {
      saveFormEntry(appId, {
        ...entry,
        studentId: me.id,
        studentName: personalDetails.name,
        studentPhone: personalDetails.phone,
        studentAadhar: personalDetails.aadhar,
        dynamicFields,
        status: 'submitted',
        auditDate: new Date().toISOString()
      });
      setShowSuccess(true);
      setTimeout(() => navigate(`/app/${appId}/student-dashboard`), 2000);
    }, 1200);
  };

  if (!entry || !me) return null;

  const isVisible = (fieldId: string) => !entry.hiddenFields?.includes(fieldId);

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-inter">
      {cameraActive && (
        <div className="fixed inset-0 z-[100] bg-black flex flex-col animate-in fade-in">
           <header className="absolute top-0 left-0 right-0 p-6 z-50 flex items-center justify-between pointer-events-none">
              <button onClick={stopCamera} className="p-4 bg-black/50 text-white rounded-2xl backdrop-blur-md border border-white/10 pointer-events-auto active:scale-95 flex items-center gap-2">
                <X className="w-6 h-6" />
                <span className="text-[10px] font-black uppercase tracking-widest">Exit Camera</span>
              </button>
           </header>
           {!capturedPreview ? (
             <video ref={videoRef} autoPlay playsInline className="flex-1 w-full h-full object-cover" />
           ) : (
             <img src={capturedPreview} className="flex-1 w-full h-full object-contain bg-slate-900" />
           )}
           <div className="h-48 flex items-center justify-center bg-slate-950 border-t border-white/5 relative shadow-2xl">
              {!capturedPreview ? (
                <div className="flex flex-col items-center gap-4">
                   <button onClick={capturePhoto} className="w-24 h-24 bg-white rounded-full border-[10px] border-slate-800 active:scale-95 transition-transform shadow-[0_0_40px_rgba(255,255,255,0.2)]" />
                   <p className="text-[10px] text-white/40 font-black uppercase tracking-widest">Stamp Audit Location</p>
                </div>
              ) : (
                <div className="flex items-center gap-12">
                   <button onClick={() => setCapturedPreview(null)} className="p-6 bg-white/10 text-white rounded-full hover:bg-white/20 transition-all shadow-sm"><RefreshCw className="w-8 h-8" /></button>
                   <div className="flex flex-col items-center gap-4">
                      <button onClick={confirmPhoto} className="w-24 h-24 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-2xl shadow-emerald-500/40 active:scale-95 transition-all"><CheckCircle2 className="w-12 h-12" /></button>
                      <p className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">Confirm Stamp</p>
                   </div>
                </div>
              )}
           </div>
           <canvas ref={canvasRef} className="hidden" />
        </div>
      )}

      <header className="px-10 py-6 border-b border-slate-200 flex items-center gap-6 sticky top-0 bg-white/90 backdrop-blur-md z-50">
        <button onClick={() => navigate(-1)} className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:text-slate-900 transition-all"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="font-black text-slate-900 uppercase tracking-tight text-lg">Field Execution</h1>
      </header>

      <main className="max-w-4xl mx-auto p-10 space-y-10">
        
        {/* ASSIGNED ENTITY & ENGAGEMENT TERMS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <section className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                 <Building2 className="w-5 h-5 text-indigo-600" />
                 <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Assigned Entity</h3>
              </div>
              <div className="space-y-6">
                 {isVisible('firmName') && <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Firm Name</p><p className="text-xl font-black text-slate-900 tracking-tight uppercase">{entry.firmName}</p></div>}
                 {isVisible('location') && <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Target Location</p><div className="flex items-center gap-2 text-slate-700 font-bold uppercase"><MapPin className="w-4 h-4 text-indigo-400" />{entry.location}</div></div>}
              </div>
           </section>

           <section className="bg-slate-900 p-10 rounded-[2.5rem] text-white shadow-xl shadow-slate-200">
              <div className="flex items-center gap-3 mb-8">
                 <Banknote className="w-5 h-5 text-emerald-400" />
                 <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Engagement Terms</h3>
              </div>
              <div className="space-y-6">
                 <div>
                    <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-2">Fixed Fee (Payout)</p>
                    <p className="text-3xl font-black text-emerald-400 tracking-tighter leading-none">₹{entry.postEditFees || entry.feesRange || 'N/A'}</p>
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-2">Completion Deadline</p>
                    <div className="flex items-center gap-2 text-white font-bold">
                       <Calendar className="w-4 h-4 text-indigo-400" />
                       {entry.expectedDate}
                    </div>
                 </div>
              </div>
           </section>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
           <section className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8">
              <div className="flex items-center gap-3">
                 <User className="w-5 h-5 text-indigo-600" />
                 <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Auditor Profile</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">My Name</label>
                    <input required type="text" value={personalDetails.name} onChange={e => setPersonalDetails({...personalDetails, name: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-900 shadow-inner" />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">My Phone</label>
                    <input required type="tel" value={personalDetails.phone} onChange={e => setPersonalDetails({...personalDetails, phone: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-900 shadow-inner" />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 ml-1">My Aadhar</label>
                    <input required type="text" value={personalDetails.aadhar} onChange={e => setPersonalDetails({...personalDetails, aadhar: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-900 shadow-inner" />
                 </div>
              </div>
           </section>

           <section className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-12">
              <div className="flex items-center gap-3">
                 <ShieldCheck className="w-5 h-5 text-indigo-600" />
                 <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Required Findings</h3>
              </div>
              
              <div className="space-y-10">
                {dynamicFields.map(field => (
                  <div key={field.id} className="space-y-4">
                     <label className="block text-lg font-black text-slate-900 tracking-tight">{field.label}</label>
                     {field.type === 'text' ? (
                       <textarea 
                         required 
                         rows={4} 
                         value={field.value || ''} 
                         onChange={e => setDynamicFields(prev => prev.map(f => f.id === field.id ? { ...f, value: e.target.value } : f))} 
                         className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-indigo-50 font-bold text-slate-900 transition-all resize-none shadow-inner" 
                         placeholder="Type finding here..."
                       />
                     ) : (
                       <div className="relative">
                          {field.value ? (
                            <div className="relative h-80 overflow-hidden bg-slate-900 rounded-[2rem] border border-slate-200 shadow-lg group">
                               <img src={field.value} className="w-full h-full object-cover" />
                               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <button type="button" onClick={() => setDynamicFields(prev => prev.map(f => f.id === field.id ? { ...f, value: '' } : f))} className="p-4 bg-white text-red-600 rounded-full shadow-2xl active:scale-90 transition-transform">
                                     <RefreshCw className="w-6 h-6" />
                                  </button>
                               </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               <button type="button" onClick={() => startCamera(field.id)} className="py-16 bg-slate-50 border-dashed border-2 border-slate-200 rounded-[2.5rem] flex flex-col items-center gap-4 text-slate-400 hover:bg-slate-100 transition-all group">
                                  <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform"><Camera className="w-8 h-8 text-indigo-600" /></div>
                                  <span className="text-[10px] font-black uppercase tracking-widest">Capture with GPS Map</span>
                               </button>
                               <div className="relative">
                                  <input type="file" accept="image/*" className="hidden" id={`gallery-${field.id}`} onChange={(e) => handleGalleryUpload(e, field.id)} />
                                  <label htmlFor={`gallery-${field.id}`} className="h-full py-16 bg-slate-50 border-dashed border-2 border-slate-200 rounded-[2.5rem] flex flex-col items-center gap-4 text-slate-400 hover:bg-slate-100 transition-all group cursor-pointer justify-center">
                                     <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform"><Upload className="w-8 h-8 text-emerald-600" /></div>
                                     <span className="text-[10px] font-black uppercase tracking-widest">Select From Gallery</span>
                                  </label>
                               </div>
                            </div>
                          )}
                       </div>
                     )}
                  </div>
                ))}
              </div>
           </section>

           <button type="submit" disabled={loading} className="w-full py-6 bg-slate-900 text-white rounded-[2.5rem] font-black text-xs uppercase tracking-widest shadow-2xl flex items-center justify-center gap-4 active:scale-95 transition-all">
             {loading ? <span className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin" /> : <CheckCircle2 className="w-6 h-6 text-emerald-400" />}
             <span>{loading ? 'Transmitting Data...' : 'Finalize Audit Submission'}</span>
           </button>
        </form>
      </main>
    </div>
  );
};

export default AuditExecutionForm;
