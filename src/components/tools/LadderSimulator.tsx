import React, { useState, useEffect, useCallback } from 'react';
import { 
  Play, RotateCcw, Plus, Trash2, Info, Save, 
  Download, Upload, FileCode, Zap, Clock, Hash,
  ArrowRight, MousePointer2, GripVertical
} from 'lucide-react';
import { cn } from '../../lib/utils';

type ElementType = 'NO' | 'NC' | 'COIL' | 'TMR' | 'CNT' | 'SET' | 'RST';

interface LadderElement {
  id: string;
  type: ElementType;
  address: string;
  value: boolean;
  timerValue?: number;
  timerPreset?: number;
  counterValue?: number;
  counterPreset?: number;
  isDone?: boolean;
}

interface Rung {
  id: string;
  elements: LadderElement[];
  output: LadderElement;
}

const EXAMPLES = {
  'dol-starter': {
    name: 'DOL Starter (Delta)',
    rungs: [
      {
        id: 'rung-1',
        elements: [
          { id: 'e1', type: 'NC', address: 'X1', value: false }, // Stop
          { id: 'e2', type: 'NO', address: 'X0', value: false }, // Start
          { id: 'e3', type: 'NO', address: 'Y0', value: false }, // Seal-in
        ],
        output: { id: 'o1', type: 'COIL', address: 'Y0', value: false }
      }
    ]
  },
  'timer-delay': {
    name: 'On-Delay Timer (Delta)',
    rungs: [
      {
        id: 'rung-1',
        elements: [{ id: 'e1', type: 'NO', address: 'X0', value: false }],
        output: { id: 'o1', type: 'TMR', address: 'T0', value: false, timerValue: 0, timerPreset: 100 }
      },
      {
        id: 'rung-2',
        elements: [{ id: 'e2', type: 'NO', address: 'T0', value: false }],
        output: { id: 'o2', type: 'COIL', address: 'Y0', value: false }
      }
    ]
  }
};

export const LadderSimulator: React.FC = () => {
  const [rungs, setRungs] = useState<Rung[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>(['Simulator initialized. Drag components to rungs.']);
  const [selectedElement, setSelectedElement] = useState<{ rungId: string; elementId: string; isOutput?: boolean } | null>(null);
  const [draggedType, setDraggedType] = useState<ElementType | null>(null);

  // Initialize with a default rung if empty
  useEffect(() => {
    if (rungs.length === 0) {
      loadExample('dol-starter');
    }
  }, []);

  const addLog = useCallback((msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 50));
  }, []);

  const loadExample = (key: keyof typeof EXAMPLES) => {
    const example = EXAMPLES[key];
    setRungs(JSON.parse(JSON.stringify(example.rungs)));
    addLog(`Loaded example: ${example.name}`);
    setSelectedElement(null);
    setIsRunning(false);
  };

  const toggleRun = () => {
    setIsRunning(!isRunning);
    addLog(isRunning ? 'Simulation stopped.' : 'Simulation started.');
  };

  const resetSim = () => {
    setIsRunning(false);
    setRungs(prev => prev.map(rung => ({
      ...rung,
      elements: rung.elements.map(e => ({ 
        ...e, 
        value: false, 
        timerValue: 0, 
        counterValue: 0,
        isDone: false 
      })),
      output: { 
        ...rung.output, 
        value: false,
        timerValue: 0,
        counterValue: 0,
        isDone: false
      }
    })));
    addLog('System reset.');
  };

  const toggleInput = (rungId: string, elementId: string) => {
    setRungs(prev => prev.map(rung => {
      if (rung.id !== rungId) return rung;
      return {
        ...rung,
        elements: rung.elements.map(e => e.id === elementId ? { ...e, value: !e.value } : e)
      };
    }));
    setSelectedElement({ rungId, elementId });
  };

  const handleDrop = (rungId: string, isOutputArea: boolean = false) => {
    if (!draggedType) return;

    setRungs(prev => prev.map(rung => {
      if (rung.id !== rungId) return rung;

      const newEl: LadderElement = {
        id: `e${Date.now()}`,
        type: draggedType,
        address: getDefaultAddress(draggedType),
        value: false,
        timerValue: draggedType === 'TMR' ? 0 : undefined,
        timerPreset: draggedType === 'TMR' ? 100 : undefined,
        counterValue: draggedType === 'CNT' ? 0 : undefined,
        counterPreset: draggedType === 'CNT' ? 5 : undefined,
      };

      if (isOutputArea) {
        return { ...rung, output: newEl };
      } else {
        // Don't allow output types in input area
        if (['COIL', 'TMR', 'CNT', 'SET', 'RST'].includes(draggedType)) {
          addLog('Output components must be placed at the end of the rung.');
          return rung;
        }
        return { ...rung, elements: [...rung.elements, newEl] };
      }
    }));

    setDraggedType(null);
  };

  const getDefaultAddress = (type: ElementType) => {
    switch (type) {
      case 'NO':
      case 'NC': return 'X0';
      case 'COIL':
      case 'SET':
      case 'RST': return 'Y0';
      case 'TMR': return 'T0';
      case 'CNT': return 'C0';
      default: return 'M0';
    }
  };

  const removeElement = (rungId: string, elementId: string) => {
    setRungs(prev => prev.map(rung => {
      if (rung.id !== rungId) return rung;
      return { ...rung, elements: rung.elements.filter(e => e.id !== elementId) };
    }));
    setSelectedElement(null);
  };

  const updateElement = (updates: Partial<LadderElement>) => {
    if (!selectedElement) return;
    const { rungId, elementId, isOutput } = selectedElement;
    setRungs(prev => prev.map(rung => {
      if (rung.id !== rungId) return rung;
      if (isOutput) {
        return { ...rung, output: { ...rung.output, ...updates } };
      }
      return {
        ...rung,
        elements: rung.elements.map(e => e.id === elementId ? { ...e, ...updates } : e)
      };
    }));
  };

  const addRung = () => {
    const newRung: Rung = {
      id: `rung-${Date.now()}`,
      elements: [],
      output: { id: `o${Date.now()}`, type: 'COIL', address: 'Y0', value: false }
    };
    setRungs([...rungs, newRung]);
    addLog('New rung added.');
  };

  const deleteRung = (id: string) => {
    setRungs(prev => prev.filter(r => r.id !== id));
    setSelectedElement(null);
  };

  // Simulation Logic
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setRungs(prev => {
        const memory: Record<string, boolean> = {};
        
        // First pass: collect input states (this is a simplified model)
        // In a real PLC, this would be more complex
        
        return prev.map(rung => {
          let pathActive = true;
          
          // Handle parallel elements (simplified: all elements in rung.elements are in series)
          // For parallel, we'd need a more complex data structure
          
          const newElements = rung.elements.map(e => {
            if (!pathActive) return e;

            let elementActive = false;
            if (e.type === 'NO') elementActive = e.value;
            else if (e.type === 'NC') elementActive = !e.value;
            
            if (!elementActive) pathActive = false;
            return e;
          });

          const outputActive = pathActive;
          let newOutput = { ...rung.output };

          if (newOutput.type === 'COIL') {
            newOutput.value = outputActive;
          } else if (newOutput.type === 'SET' && outputActive) {
            newOutput.value = true;
          } else if (newOutput.type === 'RST' && outputActive) {
            newOutput.value = false;
          } else if (newOutput.type === 'TMR') {
            if (outputActive) {
              const newVal = (newOutput.timerValue || 0) + 1;
              const done = newVal >= (newOutput.timerPreset || 0);
              newOutput.timerValue = newVal;
              newOutput.isDone = done;
              newOutput.value = done;
            } else {
              newOutput.timerValue = 0;
              newOutput.isDone = false;
              newOutput.value = false;
            }
          } else if (newOutput.type === 'CNT') {
            // Simplified CNT: increments on rising edge of pathActive
            if (outputActive && !newOutput.isDone) {
              const newVal = (newOutput.counterValue || 0) + 1;
              const done = newVal >= (newOutput.counterPreset || 0);
              newOutput.counterValue = newVal;
              newOutput.isDone = done;
              newOutput.value = done;
            }
          }

          if (rung.output.value !== newOutput.value) {
            addLog(`${newOutput.address} is now ${newOutput.value ? 'ON' : 'OFF'}`);
          }

          return {
            ...rung,
            elements: newElements,
            output: newOutput
          };
        });
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning, addLog]);

  const getSelectedData = () => {
    if (!selectedElement) return null;
    const rung = rungs.find(r => r.id === selectedElement.rungId);
    if (!rung) return null;
    if (selectedElement.isOutput) return rung.output;
    return rung.elements.find(e => e.id === selectedElement.elementId);
  };

  const selectedData = getSelectedData();

  return (
    <div className="flex flex-col h-full min-h-[700px] bg-[#E4E3E0] select-none">
      {/* Top Toolbar */}
      <div className="flex items-center justify-between p-4 border-b border-[#141414] bg-white">
        <div className="flex items-center gap-3">
          <div className="flex bg-[#141414]/5 p-1 rounded border border-[#141414]/10">
            <button 
              onClick={toggleRun}
              className={cn(
                "flex items-center gap-2 px-6 py-2 font-mono text-xs uppercase tracking-widest transition-all font-bold",
                isRunning ? "bg-red-600 text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" : "bg-white text-[#141414] border-2 border-[#141414] hover:bg-[#141414] hover:text-white"
              )}
            >
              {isRunning ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? 'Stop' : 'Run'}
            </button>
            <button 
              onClick={resetSim}
              className="flex items-center gap-2 px-6 py-2 font-mono text-xs uppercase tracking-widest font-bold hover:bg-[#141414] hover:text-white transition-all ml-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>

          <div className="h-8 w-[1px] bg-[#141414]/10 mx-2"></div>

          <div className="flex gap-2">
            <button 
              onClick={() => loadExample('dol-starter')}
              className="px-3 py-2 border border-[#141414]/10 font-mono text-[9px] uppercase hover:bg-[#141414]/5 transition-all"
            >
              DOL Starter
            </button>
            <button 
              onClick={() => loadExample('timer-delay')}
              className="px-3 py-2 border border-[#141414]/10 font-mono text-[9px] uppercase hover:bg-[#141414]/5 transition-all"
            >
              Timer Logic
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-2.5 h-2.5 rounded-full",
              isRunning ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)] animate-pulse" : "bg-red-500"
            )}></div>
            <span className="font-mono text-[10px] uppercase tracking-widest font-bold">
              {isRunning ? 'System Online' : 'System Offline'}
            </span>
          </div>
          <button className="p-2 hover:bg-[#141414]/5 transition-colors rounded">
            <Save className="w-4 h-4 text-[#141414]/60" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Components */}
        <div className="w-56 border-r border-[#141414] bg-white flex flex-col">
          <div className="p-4 border-b border-[#141414]/10 bg-[#141414]/5">
            <h4 className="font-mono text-[10px] uppercase tracking-widest font-bold">Toolbox</h4>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            <section>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/70 mb-3 font-bold">Inputs (Contacts)</p>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { type: 'NO', label: 'NO Contact', icon: MousePointer2 },
                  { type: 'NC', label: 'NC Contact', icon: MousePointer2 },
                ].map(comp => (
                  <div 
                    key={comp.type}
                    draggable
                    onDragStart={() => setDraggedType(comp.type as ElementType)}
                    className="flex items-center gap-3 p-4 border-2 border-[#141414] font-mono text-xs uppercase cursor-grab active:cursor-grabbing hover:bg-[#141414] hover:text-white transition-all group font-bold shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]"
                  >
                    <GripVertical className="w-4 h-4 text-[#141414]/40 group-hover:text-white/40" />
                    <span>{comp.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#141414]/70 mb-3 font-bold">Outputs (Coils)</p>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { type: 'COIL', label: 'Standard Coil', icon: Zap },
                  { type: 'SET', label: 'Set (Latch)', icon: Zap },
                  { type: 'RES', label: 'Reset (Unlatch)', icon: Zap },
                ].map(comp => (
                  <div 
                    key={comp.type}
                    draggable
                    onDragStart={() => setDraggedType(comp.type as ElementType)}
                    className="flex items-center gap-3 p-4 border-2 border-[#141414] font-mono text-xs uppercase cursor-grab active:cursor-grabbing hover:bg-[#141414] hover:text-white transition-all group font-bold shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]"
                  >
                    <GripVertical className="w-4 h-4 text-[#141414]/40 group-hover:text-white/40" />
                    <span>{comp.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <p className="font-mono text-[8px] uppercase tracking-widest text-[#141414]/40 mb-3">Advanced</p>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { type: 'TMR', label: 'Timer (TMR)', icon: Clock },
                  { type: 'CNT', label: 'Counter (CNT)', icon: Hash },
                ].map(comp => (
                  <div 
                    key={comp.type}
                    draggable
                    onDragStart={() => setDraggedType(comp.type as ElementType)}
                    className="flex items-center gap-3 p-3 border border-[#141414] font-mono text-[10px] uppercase cursor-grab active:cursor-grabbing hover:bg-[#141414] hover:text-white transition-all group"
                  >
                    <GripVertical className="w-3 h-3 text-[#141414]/20 group-hover:text-white/40" />
                    <span>{comp.label}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="p-4 bg-[#141414] text-white/40 font-mono text-[8px] uppercase tracking-tighter leading-relaxed">
            Drag components onto the ladder rungs to build your logic.
          </div>
        </div>

        {/* Center: Ladder Canvas */}
        <div className="flex-1 overflow-auto p-12 bg-[#E4E3E0] relative">
          <div className="max-w-5xl mx-auto space-y-16">
            {rungs.map((rung, idx) => (
              <div key={rung.id} className="relative flex items-center group">
                {/* Left Rail */}
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#141414] shadow-[2px_0_0_rgba(0,0,0,0.1)]"></div>
                
                {/* Rung Line */}
                <div 
                  className="flex-1 h-[2px] bg-[#141414] flex items-center px-12 relative min-h-[80px]"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDrop(rung.id)}
                >
                  <span className="absolute -left-8 font-mono text-[10px] text-[#141414] font-bold">{idx.toString().padStart(3, '0')}</span>
                  
                  <div className="flex items-center gap-12">
                    {rung.elements.map(el => (
                      <div key={el.id} className="relative group/el">
                        <button
                          onClick={() => toggleInput(rung.id, el.id)}
                          className={cn(
                            "relative w-20 h-20 border-2 border-[#141414] bg-white flex flex-col items-center justify-center transition-all",
                            el.value || el.isDone ? 'shadow-[8px_8px_0px_0px_#22c55e] border-[#22c55e]' : 'hover:shadow-[6px_6px_0px_0px_#141414]',
                            selectedElement?.elementId === el.id && 'ring-4 ring-[#FF6321] ring-offset-2'
                          )}
                        >
                          <span className="font-mono text-sm font-black tracking-tighter text-[#141414]">
                            {el.type === 'NO' ? '-| |-' : el.type === 'NC' ? '-|/|-' : el.type}
                          </span>
                          <span className="absolute -top-8 left-0 right-0 text-center font-mono text-[10px] truncate font-bold bg-[#E4E3E0] px-1 text-[#141414]">
                            {el.address}
                          </span>
                          {el.type === 'TMR' && (
                            <div className="mt-1 font-mono text-[10px] text-[#141414] font-bold">
                              {el.timerValue} / {el.timerPreset}
                            </div>
                          )}
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); removeElement(rung.id, el.id); }}
                          className="absolute -top-2 -right-2 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover/el:opacity-100 transition-opacity shadow-md"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                    
                    {/* Drop Zone for Inputs */}
                    <div className="w-16 h-16 border-2 border-dashed border-[#141414]/10 rounded flex items-center justify-center text-[#141414]/10 font-mono text-[8px] uppercase">
                      Drop
                    </div>
                  </div>

                  <div className="flex-1 h-[2px] bg-[#141414] mx-4"></div>

                  {/* Output Area */}
                  <div 
                    className="relative group/out"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(rung.id, true)}
                  >
                    <button 
                      onClick={() => setSelectedElement({ rungId: rung.id, elementId: rung.output.id, isOutput: true })}
                      className={cn(
                        "relative w-20 h-20 rounded-full border-2 border-[#141414] flex flex-col items-center justify-center transition-all",
                        rung.output.value ? 'bg-green-600 shadow-[0_0_20px_rgba(34,197,94,0.6)] border-white text-white' : 'bg-white',
                        selectedElement?.elementId === rung.output.id && 'ring-4 ring-[#FF6321] ring-offset-2'
                      )}
                    >
                      <span className="font-mono text-sm font-black">
                        {rung.output.type === 'COIL' ? '( )' : 
                         rung.output.type === 'SET' ? '(S)' : 
                         rung.output.type === 'RST' ? '(R)' : 
                         rung.output.type}
                      </span>
                      <span className="absolute -top-8 left-0 right-0 text-center font-mono text-[10px] truncate font-bold bg-[#E4E3E0] px-1 text-[#141414]">
                        {rung.output.address}
                      </span>
                      {(rung.output.type === 'TMR' || rung.output.type === 'CNT') && (
                        <div className="mt-1 font-mono text-[10px] font-bold">
                          {rung.output.type === 'TMR' 
                            ? `${rung.output.timerValue} / ${rung.output.timerPreset}`
                            : `${rung.output.counterValue} / ${rung.output.counterPreset}`}
                        </div>
                      )}
                    </button>
                  </div>
                </div>

                {/* Right Rail */}
                <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-[#141414] shadow-[-2px_0_0_rgba(0,0,0,0.1)]"></div>

                {/* Rung Actions */}
                <div className="absolute -right-16 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all">
                  <button 
                    onClick={() => deleteRung(rung.id)}
                    className="p-2 bg-white border border-[#141414] text-red-600 hover:bg-red-600 hover:text-white transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
            
            <button 
              onClick={addRung}
              className="w-full py-8 border-2 border-dashed border-[#141414]/20 hover:border-[#141414] hover:bg-white transition-all group"
            >
              <div className="flex flex-col items-center gap-2">
                <div className="p-2 bg-[#141414]/5 group-hover:bg-[#141414] group-hover:text-white transition-colors">
                  <Plus className="w-5 h-5" />
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#141414]/40 group-hover:text-[#141414]">Insert New Rung</span>
              </div>
            </button>
          </div>
        </div>

        {/* Right Sidebar: Properties */}
        <div className="w-72 border-l border-[#141414] bg-white flex flex-col">
          <div className="p-4 border-b border-[#141414]/10 bg-[#141414]/5">
            <h4 className="font-mono text-[10px] uppercase tracking-widest font-bold">Properties</h4>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {selectedData ? (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                <div className="p-4 bg-[#141414] text-white space-y-1">
                  <p className="font-mono text-[8px] uppercase tracking-widest opacity-60">Component Type</p>
                  <h5 className="font-serif italic text-xl">{selectedData.type}</h5>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="block font-mono text-[9px] uppercase tracking-widest font-bold">Memory Address</label>
                    <input 
                      type="text" 
                      value={selectedData.address} 
                      onChange={(e) => updateElement({ address: e.target.value })}
                      className="w-full p-3 border-2 border-[#141414] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6321] transition-all" 
                      placeholder="e.g. X0, Y0, M0, T0, C0"
                    />
                    <p className="font-mono text-[8px] text-[#141414]/40">Delta DVP Series format (X, Y, M, S, T, C, D).</p>
                  </div>

                  {selectedData.type === 'TMR' && (
                    <div className="space-y-2">
                      <label className="block font-mono text-[9px] uppercase tracking-widest font-bold">Preset Value (K)</label>
                      <input 
                        type="number" 
                        value={selectedData.timerPreset} 
                        onChange={(e) => updateElement({ timerPreset: parseInt(e.target.value) || 0 })}
                        className="w-full p-3 border-2 border-[#141414] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6321]" 
                      />
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div className="p-2 bg-[#141414]/5 border border-[#141414]/10">
                          <p className="font-mono text-[7px] uppercase opacity-40">Current (PV)</p>
                          <p className="font-mono text-xs">{selectedData.timerValue}</p>
                        </div>
                        <div className="p-2 bg-[#141414]/5 border border-[#141414]/10">
                          <p className="font-mono text-[7px] uppercase opacity-40">Status</p>
                          <p className="font-mono text-xs">{selectedData.isDone ? 'DONE' : 'TIMING'}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedData.type === 'CNT' && (
                    <div className="space-y-2">
                      <label className="block font-mono text-[9px] uppercase tracking-widest font-bold">Counter Preset (K)</label>
                      <input 
                        type="number" 
                        value={selectedData.counterPreset} 
                        onChange={(e) => updateElement({ counterPreset: parseInt(e.target.value) || 0 })}
                        className="w-full p-3 border-2 border-[#141414] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6321]" 
                      />
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div className="p-2 bg-[#141414]/5 border border-[#141414]/10">
                          <p className="font-mono text-[7px] uppercase opacity-40">Count (PV)</p>
                          <p className="font-mono text-xs">{selectedData.counterValue}</p>
                        </div>
                        <div className="p-2 bg-[#141414]/5 border border-[#141414]/10">
                          <p className="font-mono text-[7px] uppercase opacity-40">Status</p>
                          <p className="font-mono text-xs">{selectedData.isDone ? 'DONE' : 'COUNTING'}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => setSelectedElement(null)}
                  className="w-full py-3 bg-[#141414] text-white font-mono text-[10px] uppercase tracking-widest hover:bg-[#FF6321] transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]"
                >
                  Close Properties
                </button>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-[#141414]/10">
                <Info size={32} className="mb-4 text-[#141414]/10" />
                <p className="font-mono text-[10px] text-[#141414]/40 uppercase leading-relaxed">
                  Select a component on the ladder to edit its parameters.
                </p>
              </div>
            )}
          </div>

          <div className="p-5 border-t border-[#141414]/10 space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[9px] uppercase tracking-widest font-bold">Memory Map</p>
              <span className="font-mono text-[9px] text-[#141414]/40">{rungs.length} / 20 Rungs</span>
            </div>
            <div className="w-full h-3 bg-[#141414]/5 border border-[#141414]/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#141414] transition-all duration-700 ease-out" 
                style={{ width: `${(rungs.length / 20) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: Output Log */}
      <div className="h-40 border-t border-[#141414] bg-white flex flex-col">
        <div className="flex items-center justify-between px-6 py-2 border-b border-[#141414] bg-[#141414]/5">
          <div className="flex items-center gap-2">
            <FileCode size={14} className="text-[#141414]/60" />
            <h4 className="font-mono text-[10px] uppercase tracking-widest font-bold">Simulation Output</h4>
          </div>
          <button 
            onClick={() => setLogs([])} 
            className="font-mono text-[9px] uppercase text-[#141414]/40 hover:text-[#141414] transition-colors"
          >
            Clear Log
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 font-mono text-[10px] space-y-1.5 bg-[#141414] text-[#E4E3E0]/80">
          {logs.length === 0 ? (
            <div className="text-white/20 italic">No output data available...</div>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="flex gap-3 border-b border-white/5 pb-1">
                <span className="text-white/20">[{i.toString().padStart(2, '0')}]</span>
                <span className={cn(
                  log.includes('ON') ? 'text-green-400' : 
                  log.includes('OFF') ? 'text-red-400' : 
                  'text-white/60'
                )}>
                  {log}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
