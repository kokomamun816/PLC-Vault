import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Save, 
  AlertTriangle, 
  Edit2, 
  X, 
  Check,
  Search,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { TroubleshootingEntry } from '../../types';
import { cn } from '../../lib/utils';
import { TroubleshootingService } from '../../services/industrialService';

export const TroubleshootingManager: React.FC = () => {
  const [entries, setEntries] = useState<TroubleshootingEntry[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editForm, setEditForm] = useState<Partial<TroubleshootingEntry>>({
    problem: '',
    symptoms: [],
    possibleCauses: [],
    solutions: [],
    category: 'General'
  });

  useEffect(() => {
    const unsubscribe = TroubleshootingService.subscribeToTroubleshooting(setEntries);
    return () => unsubscribe();
  }, []);

  const handleSave = async () => {
    if (editingId) {
      await TroubleshootingService.updateEntry(editingId, editForm);
      setEditingId(null);
    } else if (isAdding) {
      await TroubleshootingService.addEntry(editForm as Omit<TroubleshootingEntry, 'id'>);
      setIsAdding(false);
    }
    setEditForm({ problem: '', symptoms: [], possibleCauses: [], solutions: [], category: 'General' });
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this troubleshooting entry?')) {
      await TroubleshootingService.deleteEntry(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-serif italic text-xl text-[#141414]">Troubleshooting Database</h3>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-[#141414] text-[#E4E3E0] font-mono text-[10px] uppercase tracking-wider hover:bg-[#141414]/90 transition-colors"
        >
          <Plus size={12} />
          Add Entry
        </button>
      </div>

      {(isAdding || editingId) && (
        <div className="p-6 bg-white border border-[#141414]/10 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Problem Description</label>
              <input 
                type="text" 
                value={editForm.problem || ''} 
                onChange={e => setEditForm({ ...editForm, problem: e.target.value })}
                className="w-full px-3 py-2 border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414]"
                placeholder="e.g. PLC CPU Fault LED Flashing"
              />
            </div>
            <div className="space-y-2">
              <label className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Category</label>
              <select 
                value={editForm.category || 'General'} 
                onChange={e => setEditForm({ ...editForm, category: e.target.value })}
                className="w-full px-3 py-2 border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414]"
              >
                <option value="General">General</option>
                <option value="Hardware">Hardware</option>
                <option value="Software">Software</option>
                <option value="Network">Network</option>
                <option value="Power">Power</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Symptoms (One per line)</label>
              <textarea 
                value={editForm.symptoms?.join('\n') || ''} 
                onChange={e => setEditForm({ ...editForm, symptoms: e.target.value.split('\n').filter(s => s.trim()) })}
                className="w-full px-3 py-2 border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414] h-32"
              />
            </div>
            <div className="space-y-2">
              <label className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Possible Causes</label>
              <textarea 
                value={editForm.possibleCauses?.join('\n') || ''} 
                onChange={e => setEditForm({ ...editForm, possibleCauses: e.target.value.split('\n').filter(s => s.trim()) })}
                className="w-full px-3 py-2 border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414] h-32"
              />
            </div>
            <div className="space-y-2">
              <label className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Solutions</label>
              <textarea 
                value={editForm.solutions?.join('\n') || ''} 
                onChange={e => setEditForm({ ...editForm, solutions: e.target.value.split('\n').filter(s => s.trim()) })}
                className="w-full px-3 py-2 border border-[#141414]/10 font-mono text-xs focus:outline-none focus:border-[#141414] h-32"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button 
              onClick={() => { setEditingId(null); setIsAdding(false); }}
              className="px-4 py-2 border border-[#141414]/10 font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414]/5 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className="px-4 py-2 bg-[#141414] text-[#E4E3E0] font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414]/90 transition-colors"
            >
              Save Entry
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {entries.map(entry => (
          <div key={entry.id} className="bg-white border border-[#141414]/10 p-6 group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/5 rounded">
                  <AlertTriangle size={20} className="text-red-600" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#141414]">{entry.problem}</h4>
                  <span className="px-2 py-0.5 bg-[#141414]/5 text-[#141414]/60 font-mono text-[8px] uppercase tracking-widest">
                    {entry.category}
                  </span>
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => { setEditingId(entry.id); setEditForm(entry); }}
                  className="p-1.5 text-[#141414]/40 hover:text-[#141414]"
                >
                  <Edit2 size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(entry.id)}
                  className="p-1.5 text-[#141414]/40 hover:text-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[#141414]/5">
              <div>
                <h5 className="font-mono text-[9px] uppercase tracking-widest text-[#141414]/40 mb-2">Symptoms</h5>
                <ul className="space-y-1">
                  {entry.symptoms.map((s, i) => (
                    <li key={i} className="text-[10px] text-[#141414]/60 flex items-start gap-2">
                      <span className="text-[#141414]/20">•</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="font-mono text-[9px] uppercase tracking-widest text-[#141414]/40 mb-2">Possible Causes</h5>
                <ul className="space-y-1">
                  {entry.possibleCauses.map((c, i) => (
                    <li key={i} className="text-[10px] text-[#141414]/60 flex items-start gap-2">
                      <span className="text-[#141414]/20">•</span> {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="font-mono text-[9px] uppercase tracking-widest text-[#141414]/40 mb-2">Solutions</h5>
                <ul className="space-y-1">
                  {entry.solutions.map((s, i) => (
                    <li key={i} className="text-[10px] text-green-700 flex items-start gap-2">
                      <span className="text-green-200">•</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
