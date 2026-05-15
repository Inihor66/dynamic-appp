
import React, { useState, useEffect } from 'react';
import * as RouterDOM from 'react-router-dom';
import { 
  ArrowLeft, CheckCircle, ShieldAlert, Plus, Trash2, Type, Camera, 
  Building2, Eye, EyeOff, Save, ShieldCheck, IndianRupee, FileText, X
} from 'lucide-react';
import { getAppFormEntries, saveFormEntry } from '../services/mockData';
import { AuditFormEntry, DynamicField } from '../types';

const { useParams, useNavigate } = RouterDOM;

const AuditEditForm: React.FC = () => {
  const { appId, entryId } = useParams();
  const navigate = useNavigate();
  const [entry, setEntry] = useState<AuditFormEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [dynamicFields, setDynamicFields] = useState<DynamicField[]>([]);
  const [hiddenFields, setHiddenFields] = useState<string[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newFieldType, setNewFieldType] = useState<'text' | 'photo' | null>(null);
  const [newFieldName, setNewFieldName] = useState('');

  const [curatedData, setCuratedData] = useState({
    postEditFees: '',
    tc: ''
  });

  useEffect(() => {
    if (appId && entryId) {
      const entries = getAppFormEntries(appId);
      const found = entries.find(e => e.id === entryId);
      if (found) {
        setEntry(found);
        setDynamicFields(found.dynamicFields || []);
        setHiddenFields(found.hiddenFields || []);
        setCuratedData({
          postEditFees: found.postEditFees || found.feesRange || '',
          tc: found.tc || ''
        });
      }
    }
  }, [appId, entryId]);

  const toggleFieldVisibility = (fieldName: string) => {
    setHiddenFields(prev => 
      prev.includes(fieldName) ? prev.filter(f => f !== fieldName) : [...prev, fieldName]
    );
  };

  const handleAddField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFieldType || !newFieldName.trim()) return;
    const newField: DynamicField = {
      id: Math.random().toString(36).substr(2, 5),
      label: newFieldName.trim(),
      type: newFieldType
    };
    setDynamicFields([...dynamicFields, newField]);
    setIsDialogOpen(false);
    setNewFieldName('');
    setNewFieldType(null);
  };

  const handleApprove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryId || !appId || !entry) return;

    setLoading(true);
    setTimeout(() => {
      const updatedEntry: AuditFormEntry = {
        ...entry,
        ...curatedData,
        dynamicFields,
        hiddenFields,
        status: 'reviewed', 
        lastEditedAt: new Date().toISOString()
      };
      saveFormEntry(appId, updatedEntry);
      setLoading(false);
      navigate(`/app/${appId}/dashboard`);
    }, 1000);
  };

  if (!entry) return null;

  const FirmFieldRow = ({ label, value, fieldId }: { label: string, value: string, fieldId: string }) => {
    const isHidden = hiddenFields.includes(fieldId);
    return (
      <div className={`p-6 bg-slate-50 border rounded-2xl flex items-center justify-between transition-all ${isHidden ? 'opacity-40 border-slate-200' : 'border-indigo-100 shadow-sm bg-white'}`}>
        <div>
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
          <p className="font-bold text-slate-900">{value || 'None'}</p>
        </div>
        <button type="button" onClick={() => toggleFieldVisibility(fieldId)} className={`p-2.5 rounded-xl transition-all ${isHidden ? 'bg-slate-200 text-slate-500' : 'bg-indigo-50 text-indigo-600'}`}>
          {isHidden ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-inter">
      <header className="bg-white border-b border-slate-200 px-10 py-6 sticky top-0 z-40 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-900 transition-all"><ArrowLeft className="w-5 h-5" /></button>
          <h1 className="text-xl font-black text-slate-900 uppercase">Audit Setup</h1>
        </div>
        <button onClick={handleApprove} className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 flex items-center gap-3">
          {loading ? <span className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full" /> : <ShieldCheck className="w-5 h-5" />}
          Approve & Send to Field
        </button>
      </header>

      <div className="max-w-4xl mx-auto mt-12 px-8 space-y-10">
        
        <section className="bg-white p-10 rounded-[3.5rem] shadow-sm border border-slate-100">
           <div className="flex items-center gap-3 mb-8">
              <Building2 className="w-5 h-5 text-indigo-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Hide/Show Firm Details</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FirmFieldRow label="Firm Name" value={entry.firmName} fieldId="firmName" />
              <FirmFieldRow label="Location" value={entry.location} fieldId="location" />
              <FirmFieldRow label="Date" value={entry.expectedDate} fieldId="expectedDate" />
              <FirmFieldRow label="Instructions" value={entry.description} fieldId="description" />
           </div>
        </section>

        <section className="bg-white p-10 rounded-[3.5rem] shadow-sm border border-slate-100">
           <div className="flex items-center gap-3 mb-8">
              <IndianRupee className="w-5 h-5 text-emerald-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Payment & Fees</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                 <label className="block text-[10px] font-black text-slate-400 uppercase mb-3">Final Fee (Fixed)</label>
                 <input 
                   type="text" 
                   value={curatedData.postEditFees}
                   onChange={e => setCuratedData({...curatedData, postEditFees: e.target.value})}
                   className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-900"
                   placeholder="e.g. 5000"
                 />
              </div>
              <div>
                 <label className="block text-[10px] font-black text-slate-400 uppercase mb-3">Extra Instructions</label>
                 <textarea 
                   rows={3}
                   value={curatedData.tc}
                   onChange={e => setCuratedData({...curatedData, tc: e.target.value})}
                   className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-900 resize-none"
                   placeholder="Add any specific details here..."
                 />
              </div>
           </div>
        </section>

        <section className="bg-slate-900 p-12 rounded-[3.5rem] shadow-2xl">
           <div className="flex items-center justify-between mb-10">
              <h3 className="text-sm font-black text-white uppercase tracking-widest">Audit Questions (For Field User)</h3>
              <button onClick={() => setIsDialogOpen(true)} className="px-6 py-3 bg-white text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-50 transition-all flex items-center gap-2">
                 <Plus className="w-4 h-4" /> Add Field
              </button>
           </div>
           
           <div className="space-y-4">
              {dynamicFields.map(field => (
                <div key={field.id} className="p-6 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-5">
                   <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white/40">
                      {field.type === 'text' ? <Type className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
                   </div>
                   <div className="flex-1">
                      <p className="text-white font-black">{field.label}</p>
                      <p className="text-[9px] text-white/30 uppercase tracking-widest mt-1 font-bold">{field.type === 'text' ? 'Written Answer' : 'Photo Required'}</p>
                   </div>
                   <button onClick={() => setDynamicFields(dynamicFields.filter(f => f.id !== field.id))} className="p-2 text-white/20 hover:text-red-400 transition-colors">
                      <Trash2 className="w-5 h-5" />
                   </button>
                </div>
              ))}
              {dynamicFields.length === 0 && (
                <div className="py-16 text-center border-2 border-dashed border-white/10 rounded-[2.5rem] text-white/20 font-bold uppercase text-xs tracking-widest italic">
                   No questions added. Click "Add Field" to start.
                </div>
              )}
           </div>
        </section>
      </div>

      {isDialogOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl">
             {!newFieldType ? (
               <div className="text-center">
                  <h4 className="text-xl font-black text-slate-900 mb-2 uppercase">Select Answer Type</h4>
                  <p className="text-slate-500 text-sm font-medium mb-10 italic">How should the auditor respond?</p>
                  <div className="grid grid-cols-2 gap-4">
                     <button onClick={() => setNewFieldType('text')} className="p-8 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-indigo-50 transition-all group">
                        <Type className="w-10 h-10 mx-auto mb-4 text-slate-300 group-hover:text-indigo-600" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Write Text</span>
                     </button>
                     <button onClick={() => setNewFieldType('photo')} className="p-8 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-orange-50 transition-all group">
                        <Camera className="w-10 h-10 mx-auto mb-4 text-slate-300 group-hover:text-orange-600" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Upload Photo</span>
                     </button>
                  </div>
                  <button onClick={() => setIsDialogOpen(false)} className="mt-8 text-slate-400 font-bold uppercase text-[10px] tracking-widest">Cancel</button>
               </div>
             ) : (
               <form onSubmit={handleAddField}>
                  <h4 className="text-xl font-black text-slate-900 mb-2 uppercase">Field Label</h4>
                  <p className="text-slate-500 text-sm font-medium mb-8 italic">Enter the question for the auditor.</p>
                  <input 
                    autoFocus
                    required 
                    type="text" 
                    value={newFieldName}
                    onChange={e => setNewFieldName(e.target.value)}
                    placeholder="e.g. Is the exit door clear?"
                    className="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-900 outline-none focus:ring-4 focus:ring-indigo-50 mb-6 transition-all"
                  />
                  <div className="flex gap-4">
                     <button type="button" onClick={() => setNewFieldType(null)} className="flex-1 py-4 text-slate-400 font-black text-[10px] uppercase tracking-widest">Back</button>
                     <button type="submit" className="flex-[2] py-4 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl">Add Question</button>
                  </div>
               </form>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditEditForm;
