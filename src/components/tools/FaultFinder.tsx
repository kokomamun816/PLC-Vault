import React, { useState, useMemo } from 'react';
import { 
  Search, AlertTriangle, CheckCircle2, ChevronRight, 
  Plus, Edit2, Trash2, Save, X, Settings, 
  ListChecks, HelpCircle, Activity
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface Fault {
  id: string;
  title: string;
  symptoms: string;
  causes: string[];
  steps: string[];
  solutions: string[];
  severity: 'low' | 'medium' | 'high';
}

const INITIAL_FAULTS: Fault[] = [
  {
    id: 'f1',
    title: 'Delta PLC ERROR LED (Red)',
    symptoms: 'ERROR LED is flashing or solid red. CPU may be in STOP mode.',
    causes: ['Program syntax error', 'WDT (Watchdog Timer) error', 'Hardware module mismatch', 'Communication timeout'],
    steps: [
      'Check the ERROR LED status (flashing vs solid).',
      'Connect WPLSoft/ISPSoft and go to "PLC Diagnostic".',
      'Check error code in register D1004 (Error code) and D1137.',
      'Verify if the 24V DC power is stable.'
    ],
    solutions: ['Correct program errors in WPLSoft', 'Reset PLC power', 'Check expansion module connections'],
    severity: 'high'
  },
  {
    id: 'f2',
    title: 'WPLSoft Communication Fail',
    symptoms: 'Cannot upload/download program. "Communication Error" popup in WPLSoft.',
    causes: ['Incorrect COM port selection', 'Wrong Station ID (default is 1)', 'Damaged UC-PRG020-12A cable', 'Baud rate mismatch'],
    steps: [
      'Check Device Manager for the correct COM port number.',
      'Verify Communication Settings in WPLSoft (RS232/USB).',
      'Try Auto-Detect feature in WPLSoft.',
      'Check if the PLC is in STOP mode (sometimes required for download).'
    ],
    solutions: ['Match baud rate (default 9600, 7, E, 1)', 'Change Station ID to 0 (Broadcast) to test', 'Replace programming cable'],
    severity: 'medium'
  },
  {
    id: 'f3',
    title: 'Input X Not Triggering',
    symptoms: 'Physical input LED is ON, but logic X address remains FALSE.',
    causes: ['Station ID conflict', 'Input filtering time too high', 'Internal relay M conflict', 'Hardware input point failure'],
    steps: [
      'Check the input LED on the PLC front panel.',
      'Monitor the X address in WPLSoft "Device Monitoring".',
      'Check if the input is forced in software.',
      'Verify the wiring (S/S terminal connection).'
    ],
    solutions: ['Check S/S terminal (Sink vs Source wiring)', 'Clean program of duplicate coils/outputs', 'Use a different X point if hardware is dead'],
    severity: 'low'
  }
];

export const FaultFinder: React.FC = () => {
  const [faults, setFaults] = useState<Fault[]>(INITIAL_FAULTS);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Fault>>({});

  const selectedFault = useMemo(() => 
    faults.find(f => f.id === selectedId), 
  [faults, selectedId]);

  const filteredFaults = useMemo(() => 
    faults.filter(f => 
      f.title.toLowerCase().includes(search.toLowerCase()) || 
      f.symptoms.toLowerCase().includes(search.toLowerCase())
    ),
  [faults, search]);

  const handleAdd = () => {
    const newFault: Fault = {
      id: Date.now().toString(),
      title: 'New Fault Entry',
      symptoms: 'Describe the symptoms here...',
      causes: ['Cause 1'],
      steps: ['Step 1'],
      solutions: ['Solution 1'],
      severity: 'medium'
    };
    setFaults([newFault, ...faults]);
    setSelectedId(newFault.id);
    setEditForm(newFault);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!editForm.id) return;
    setFaults(faults.map(f => f.id === editForm.id ? { ...f, ...editForm } as Fault : f));
    setIsEditing(false);
  };

  const handleDelete = (id: string) => {
    setFaults(faults.filter(f => f.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  return (
    <div className="flex h-full min-h-[600px] bg-[#E4E3E0]">
      {/* Sidebar */}
      <div className="w-80 border-r border-[#141414] bg-white flex flex-col shadow-[4px_0px_0px_0px_rgba(20,20,20,0.05)]">
        <div className="p-4 border-b border-[#141414] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif italic text-xl font-bold text-[#141414]">Fault Library</h2>
            <button 
              onClick={() => setIsAdmin(!isAdmin)}
              className={cn(
                "p-2 transition-all border border-transparent",
                isAdmin ? "bg-[#141414] text-white" : "text-[#141414]/70 hover:text-[#141414]"
              )}
            >
              <Settings size={16} />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/60" />
            <input 
              type="text" 
              placeholder="Search symptoms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border-2 border-[#141414] font-mono text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#FF6321]"
            />
          </div>
          {isAdmin && (
            <button 
              onClick={handleAdd}
              className="w-full py-2 bg-[#141414] text-white font-mono text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#FF6321] transition-all"
            >
              <Plus size={14} /> Add New Fault
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredFaults.map(fault => (
            <div key={fault.id} className="group relative">
              <button
                onClick={() => {
                  setSelectedId(fault.id);
                  setIsEditing(false);
                }}
                className={cn(
                  "w-full p-4 text-left border-b border-[#141414]/10 transition-all hover:bg-[#141414]/5",
                  selectedId === fault.id ? "bg-[#141414]/5 border-l-4 border-l-[#FF6321]" : ""
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    fault.severity === 'high' ? "bg-red-500" : 
                    fault.severity === 'medium' ? "bg-orange-500" : "bg-blue-500"
                  )} />
                  <h3 className="font-serif italic text-sm font-bold text-[#141414]">{fault.title}</h3>
                </div>
                <p className="font-mono text-[10px] text-[#141414]/70 uppercase truncate font-semibold">{fault.symptoms}</p>
              </button>
              {isAdmin && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(fault.id);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-red-400 opacity-0 group-hover:opacity-100 hover:text-red-600 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-8 lg:p-12">
        {selectedFault ? (
          <div className="max-w-3xl mx-auto space-y-10">
            {/* Header Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className={cn(
                  "px-3 py-1 font-mono text-[10px] uppercase tracking-widest border",
                  selectedFault.severity === 'high' ? "bg-red-50 border-red-200 text-red-700" :
                  selectedFault.severity === 'medium' ? "bg-orange-50 border-orange-200 text-orange-700" :
                  "bg-blue-50 border-blue-200 text-blue-700"
                )}>
                  {selectedFault.severity} Severity
                </div>
                {isAdmin && !isEditing && (
                  <button 
                    onClick={() => {
                      setEditForm(selectedFault);
                      setIsEditing(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 border border-[#141414] font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414] hover:text-white transition-all"
                  >
                    <Edit2 size={14} /> Edit Entry
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-4 bg-white p-6 border-2 border-[#141414] shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]">
                  <div className="space-y-2">
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Title</label>
                    <input 
                      className="w-full p-3 border border-[#141414] font-serif italic text-2xl focus:outline-none"
                      value={editForm.title}
                      onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-[#141414]/40">Symptoms</label>
                    <textarea 
                      className="w-full p-3 border border-[#141414] font-mono text-xs h-24 focus:outline-none"
                      value={editForm.symptoms}
                      onChange={(e) => setEditForm({...editForm, symptoms: e.target.value})}
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button onClick={() => setIsEditing(false)} className="px-6 py-2 border border-[#141414] font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414]/5 transition-all">Cancel</button>
                    <button onClick={handleSave} className="px-6 py-2 bg-[#141414] text-white font-mono text-[10px] uppercase tracking-widest hover:bg-[#FF6321] transition-all flex items-center gap-2">
                      <Save size={14} /> Save Changes
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h1 className="font-serif italic text-5xl text-[#141414] leading-tight font-bold">{selectedFault.title}</h1>
                  <p className="font-mono text-base text-[#141414]/80 leading-relaxed border-l-4 border-[#141414] pl-6 py-2 font-medium">
                    {selectedFault.symptoms}
                  </p>
                </>
              )}
            </div>

            {/* Diagnostic Sections */}
            {!isEditing && (
              <div className="grid grid-cols-1 gap-10">
                {/* Possible Causes */}
                <section className="space-y-4">
                  <div className="flex items-center gap-3 border-b-2 border-[#141414] pb-2">
                    <HelpCircle size={18} className="text-[#141414]/70" />
                    <h4 className="font-mono text-xs uppercase tracking-widest font-bold text-[#141414]">Potential Root Causes</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedFault.causes.map((cause, i) => (
                      <div key={i} className="flex items-center gap-3 p-4 bg-white border-2 border-[#141414] transition-transform hover:-translate-y-1 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]">
                        <div className="w-2 h-2 bg-[#FF6321] rotate-45" />
                        <span className="font-mono text-sm font-bold text-[#141414]">{cause}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Checking Steps */}
                <section className="space-y-4">
                  <div className="flex items-center gap-3 border-b-2 border-[#141414] pb-2">
                    <ListChecks size={18} className="text-[#141414]/70" />
                    <h4 className="font-mono text-xs uppercase tracking-widest font-bold text-[#141414]">Step-by-Step Diagnosis</h4>
                  </div>
                  <div className="space-y-3">
                    {selectedFault.steps.map((step, i) => (
                      <div key={i} className="flex gap-4 p-5 bg-white border-2 border-[#141414] relative group shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]">
                        <div className="flex-shrink-0 w-8 h-8 bg-[#141414] text-white flex items-center justify-center font-mono text-sm font-bold">
                          {i + 1}
                        </div>
                        <p className="font-mono text-sm leading-relaxed pt-1 font-medium text-[#141414]">{step}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Final Solutions */}
                <section className="space-y-4">
                  <div className="flex items-center gap-3 border-b-2 border-[#141414] pb-2">
                    <Activity size={18} className="text-[#141414]/70" />
                    <h4 className="font-mono text-xs uppercase tracking-widest font-bold text-[#141414]">Corrective Actions</h4>
                  </div>
                  <div className="space-y-3">
                    {selectedFault.solutions.map((sol, i) => (
                      <div key={i} className="flex items-center gap-4 p-5 bg-[#141414] text-white shadow-[8px_8px_0px_0px_rgba(255,99,33,0.2)]">
                        <CheckCircle2 className="w-5 h-5 text-[#FF6321]" />
                        <span className="font-mono text-sm font-bold">{sol}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="relative mb-8">
              <Search className="w-32 h-32 text-[#141414]/5" />
              <AlertTriangle className="absolute bottom-0 right-0 w-12 h-12 text-[#FF6321]/20 animate-pulse" />
            </div>
            <h2 className="font-serif italic text-4xl text-[#141414]/20">Diagnostic System Ready</h2>
            <p className="font-mono text-[10px] mt-4 uppercase tracking-[0.3em] text-[#141414]/30">Select a symptom from the library to begin troubleshooting</p>
          </div>
        )}
      </div>
    </div>
  );
};
