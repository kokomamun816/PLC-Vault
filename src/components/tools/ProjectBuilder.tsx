import React, { useState } from 'react';
import { Package, Plus, Trash2, CheckSquare, ListTodo, Cpu, ArrowRight, Info, ClipboardList } from 'lucide-react';

const PROJECT_TEMPLATES = [
  {
    id: 'p1',
    name: 'Motor Start-Stop (DOL)',
    objective: 'Standard Direct-On-Line starter with overload protection.',
    devices: ['Start PB (NO)', 'Stop PB (NC)', 'Contactor', 'Overload Relay'],
    ioMapping: [
      { address: 'X0', tag: 'START_PB', desc: 'Normally Open' },
      { address: 'X1', tag: 'STOP_PB', desc: 'Normally Closed' },
      { address: 'X2', tag: 'OL_RELAY', desc: 'Overload Trip' },
      { address: 'Y0', tag: 'MOTOR_CONTACTOR', desc: 'Main Output' }
    ],
    logicSteps: [
      'LD X0 (Start)',
      'OR Y0 (Seal-in)',
      'ANI X1 (Stop)',
      'ANI X2 (Overload)',
      'OUT Y0 (Motor)'
    ]
  },
  {
    id: 'p2',
    name: 'Forward-Reverse Control',
    objective: 'Bi-directional motor control with electrical interlocking.',
    devices: ['FWD PB', 'REV PB', 'STOP PB', 'FWD Contactor', 'REV Contactor'],
    ioMapping: [
      { address: 'X0', tag: 'FWD_PB', desc: 'Forward Start' },
      { address: 'X1', tag: 'REV_PB', desc: 'Reverse Start' },
      { address: 'X2', tag: 'STOP_PB', desc: 'Master Stop' },
      { address: 'Y0', tag: 'FWD_OUT', desc: 'Forward Contactor' },
      { address: 'Y1', tag: 'REV_OUT', desc: 'Reverse Contactor' }
    ],
    logicSteps: [
      'Interlock Y0 with Y1',
      'Interlock Y1 with Y0',
      'Use SET/RST or Latching logic'
    ]
  },
  {
    id: 'p3',
    name: 'Water Tank Level Control',
    objective: 'Automatic pump control based on high/low level sensors.',
    devices: ['Low Level Sensor', 'High Level Sensor', 'Pump', 'Auto/Man Switch'],
    ioMapping: [
      { address: 'X0', tag: 'LOW_LVL', desc: 'Bottom Sensor' },
      { address: 'X1', tag: 'HIGH_LVL', desc: 'Top Sensor' },
      { address: 'Y0', tag: 'PUMP_OUT', desc: 'Water Pump' }
    ],
    logicSteps: [
      'Start pump when X0 is OFF (Empty)',
      'Stop pump when X1 is ON (Full)',
      'Maintain state using internal bit M0'
    ]
  }
];

export const ProjectBuilder: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState(PROJECT_TEMPLATES[0]);
  const [steps, setSteps] = useState([
    { id: '1', text: 'Define I/O requirements (X/Y mapping)', completed: true },
    { id: '2', text: 'Select Delta PLC model (DVP-ES2/SS2/SA2)', completed: false },
    { id: '3', text: 'Wiring S/S terminal (Sink/Source)', completed: false },
    { id: '4', text: 'Configure WPLSoft/ISPSoft COM settings', completed: false },
    { id: '5', text: 'Develop Delta Ladder Logic', completed: false },
    { id: '6', text: 'Download and Debug in RUN mode', completed: false }
  ]);

  const toggleStep = (id: string) => {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, completed: !s.completed } : s));
  };

  return (
    <div className="p-8 space-y-12 font-mono">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b-2 border-[#141414] pb-8">
        <div>
          <h2 className="font-serif italic text-4xl text-[#141414] font-bold">Delta Project Builder</h2>
          <p className="text-xs text-[#141414]/70 uppercase tracking-widest mt-1 font-semibold">Structured Implementation Framework</p>
        </div>
        <div className="flex gap-4">
          <select 
            onChange={(e) => setSelectedProject(PROJECT_TEMPLATES.find(p => p.id === e.target.value) || PROJECT_TEMPLATES[0])}
            className="px-6 py-3 border-2 border-[#141414] text-[10px] uppercase font-bold tracking-widest bg-white focus:outline-none"
          >
            {PROJECT_TEMPLATES.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button className="bg-[#141414] text-white px-6 py-3 text-[10px] uppercase font-bold tracking-widest hover:bg-[#FF6321] transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            New Project
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Project Details */}
        <div className="lg:col-span-8 space-y-12">
          <section className="space-y-6">
            <div className="flex items-center gap-3 text-[#FF6321]">
              <ClipboardList className="w-6 h-6" />
              <h3 className="font-serif italic text-2xl">Project Specifications</h3>
            </div>
            
            <div className="bg-white border-2 border-[#141414] p-8 space-y-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.05)]">
              <div className="space-y-2">
                <h4 className="text-xs uppercase tracking-widest text-[#141414]/70 font-bold">Objective</h4>
                <p className="text-base leading-relaxed text-[#141414] font-medium">{selectedProject.objective}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="text-xs uppercase tracking-widest text-[#141414]/70 font-bold border-b border-[#141414]/10 pb-1">I/O Mapping (Delta)</h4>
                  <div className="space-y-2">
                    {selectedProject.ioMapping.map(io => (
                      <div key={io.address} className="flex items-center gap-3 p-3 bg-[#141414]/5 border-2 border-[#141414]/10 hover:border-[#141414]/30 transition-colors">
                        <span className={`w-10 h-10 flex items-center justify-center text-xs font-bold text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)] ${io.address.startsWith('X') ? 'bg-blue-600' : 'bg-green-600'}`}>
                          {io.address}
                        </span>
                        <div className="flex-1">
                          <p className="text-xs font-bold text-[#141414]">{io.tag}</p>
                          <p className="text-[10px] text-[#141414]/60 font-medium">{io.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs uppercase tracking-widest text-[#141414]/70 font-bold border-b border-[#141414]/10 pb-1">Logic Sequence</h4>
                  <div className="space-y-3">
                    {selectedProject.logicSteps.map((step, i) => (
                      <div key={i} className="flex items-start gap-3 text-xs font-medium text-[#141414]">
                        <ArrowRight className="w-4 h-4 text-[#FF6321] mt-0.5 shrink-0" />
                        <span className="leading-relaxed">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-[#FF6321]">
                <CheckSquare className="w-6 h-6" />
                <h3 className="font-serif italic text-2xl">Implementation Checklist</h3>
              </div>
              <span className="text-[10px] uppercase tracking-widest text-[#141414]/40">
                {Math.round((steps.filter(s => s.completed).length / steps.length) * 100)}% Complete
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {steps.map(step => (
                <button
                  key={step.id}
                  onClick={() => toggleStep(step.id)}
                  className={`p-6 border-2 text-left transition-all flex items-center gap-4 ${
                    step.completed ? 'border-green-500 bg-green-50' : 'border-[#141414] bg-white hover:bg-[#141414]/5'
                  }`}
                >
                  <div className={`w-5 h-5 border-2 flex items-center justify-center ${step.completed ? 'bg-green-500 border-green-500 text-white' : 'border-[#141414]'}`}>
                    {step.completed && <CheckSquare className="w-3 h-3" />}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${step.completed ? 'line-through opacity-40' : ''}`}>{step.text}</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Summary & Resources */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-[#141414] text-white p-8 space-y-8 shadow-[12px_12px_0px_0px_rgba(255,99,33,1)]">
            <ListTodo className="w-10 h-10 text-[#FF6321]" />
            <h3 className="font-serif italic text-3xl">Project Summary</h3>
            
            <div className="space-y-4 text-xs uppercase tracking-widest font-bold">
              <div className="flex justify-between border-b border-white/20 pb-2">
                <span className="opacity-60">Total I/O</span>
                <span>{selectedProject.ioMapping.length} Points</span>
              </div>
              <div className="flex justify-between border-b border-white/20 pb-2">
                <span className="opacity-60">Complexity</span>
                <span className="text-yellow-400">Intermediate</span>
              </div>
              <div className="flex justify-between border-b border-white/20 pb-2">
                <span className="opacity-60">Est. Wiring Time</span>
                <span>45 Minutes</span>
              </div>
            </div>

            <button className="w-full py-4 bg-white text-[#141414] font-bold text-[10px] uppercase tracking-[0.2em] hover:bg-[#FF6321] hover:text-white transition-all">
              Generate Wiring List
            </button>
          </div>

          <div className="p-8 border-2 border-[#141414] bg-white space-y-6">
            <h4 className="text-[10px] uppercase tracking-widest text-[#141414]/40 flex items-center gap-2">
              <Info className="w-3 h-3" /> Delta Resources
            </h4>
            <div className="space-y-3">
              {['DVP-ES2 Hardware Manual', 'WPLSoft Programming Guide', 'Delta I/O Mapping Template'].map(r => (
                <button key={r} className="w-full text-left p-4 border border-[#141414]/10 text-[9px] uppercase font-bold hover:bg-[#141414]/5 transition-all">
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
