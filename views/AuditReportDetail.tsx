
import React, { useEffect, useState } from 'react';
import * as RouterDOM from 'react-router-dom';
import { ArrowLeft, User, Phone, Fingerprint, Building2, MapPin, Calendar, Camera, FileText, CheckCircle2, ExternalLink, Banknote } from 'lucide-react';
import { getAppFormEntries } from '../services/mockData';
import { AuditFormEntry } from '../types';

const { useParams, useNavigate } = RouterDOM;

const AuditReportDetail: React.FC = () => {
  const { appId, entryId } = useParams();
  const navigate = useNavigate();
  const [entry, setEntry] = useState<AuditFormEntry | null>(null);

  useEffect(() => {
    if (appId && entryId) {
      const all = getAppFormEntries(appId);
      const found = all.find(e => e.id === entryId);
      if (found) setEntry(found);
    }
  }, [appId, entryId]);

  if (!entry) return null;

  const getMapsUrl = (loc: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc)}`;

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-inter">
      <header className="bg-white border-b border-slate-200 px-10 py-6 sticky top-0 z-40 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-900 transition-all border border-slate-100"><ArrowLeft className="w-5 h-5" /></button>
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">Audit Final Master Report</h1>
        </div>
        <div className="flex items-center gap-2 px-5 py-2.5 bg-emerald-50 text-emerald-600 rounded-full font-black text-[10px] uppercase tracking-widest border border-emerald-100 shadow-sm">
           <CheckCircle2 className="w-4 h-4" /> Finalized & Verified
        </div>
      </header>

      <main className="max-w-4xl mx-auto mt-12 px-8 space-y-10 animate-in fade-in duration-500">
        <section className="bg-slate-900 p-12 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none"><User className="w-64 h-64" /></div>
           <div className="flex items-center gap-3 mb-10">
              <User className="w-5 h-5 text-indigo-400" />
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Field Investigator Profile</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
              <div>
                 <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">Full Identity Name</p>
                 <p className="text-xl font-black tracking-tight">{entry.studentName || 'Not Assigned'}</p>
              </div>
              <div>
                 <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">Contact Node</p>
                 <div className="flex items-center gap-2 font-bold"><Phone className="w-4 h-4 text-indigo-400" /> {entry.studentPhone || 'Not Provided'}</div>
              </div>
              <div>
                 <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">ID Auth (Aadhar)</p>
                 <div className="flex items-center gap-2 font-bold"><Fingerprint className="w-4 h-4 text-indigo-400" /> {entry.studentAadhar || 'N/A'}</div>
              </div>
           </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <section className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                 <Building2 className="w-5 h-5 text-indigo-600" />
                 <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Assignment Identity</h3>
              </div>
              <div className="space-y-6">
                 <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Target Entity</p>
                    <p className="text-xl font-black text-slate-900 tracking-tight uppercase">{entry.firmName}</p>
                 </div>
                 <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Assigned Location</p>
                    <a href={getMapsUrl(entry.location)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-indigo-600 font-bold hover:underline group uppercase tracking-tight">
                      <MapPin className="w-4 h-4" /> {entry.location} <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                 </div>
              </div>
           </section>

           <section className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                 <Banknote className="w-5 h-5 text-emerald-600" />
                 <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Commercial Metrics</h3>
              </div>
              <div className="space-y-6">
                 <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Audit Fee (INR)</p>
                    <p className="text-2xl font-black text-emerald-600 tracking-tighter">₹{entry.postEditFees || entry.feesRange || 'N/A'}</p>
                 </div>
                 <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Deadline Date</p>
                    <div className="flex items-center gap-2 text-slate-900 font-bold"><Calendar className="w-4 h-4 text-indigo-500" /> {entry.expectedDate}</div>
                 </div>
              </div>
           </section>
        </div>

        <section className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm space-y-12">
           <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-indigo-600" />
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Protocol Evidence Log</h3>
           </div>
           <div className="space-y-12">
              {entry.dynamicFields.map(field => (
                <div key={field.id} className="space-y-4">
                   <label className="block text-lg font-black text-slate-900 tracking-tight leading-none">{field.label}</label>
                   {field.type === 'text' ? (
                     <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 text-slate-600 font-medium leading-relaxed italic shadow-inner">"{field.value || 'Zero response recorded.'}"</div>
                   ) : (
                     <div className="rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-xl bg-slate-950">
                        {field.value ? (
                          <img src={field.value} className="w-full h-auto max-h-[800px] object-contain mx-auto" alt="Visual finding" />
                        ) : (
                          <div className="py-24 flex flex-col items-center gap-3 text-slate-700">
                             <Camera className="w-12 h-12" />
                             <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Zero Visual Evidence Provided</p>
                          </div>
                        )}
                     </div>
                   )}
                </div>
              ))}
           </div>
        </section>
      </main>
    </div>
  );
};

export default AuditReportDetail;
