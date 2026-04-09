import React, { useState } from 'react';
import { Zap, Download, Plus, Info, Cpu, ArrowRight, Layers } from 'lucide-react';

const DEVICES = [
  { id: 'sw', name: 'Push Button (NO)', type: 'input', symbol: 'X', color: 'bg-blue-500' },
  { id: 'prox', name: 'Proximity Sensor', type: 'input', symbol: 'X', color: 'bg-blue-500' },
  { id: 'limit', name: 'Limit Switch', type: 'input', symbol: 'X', color: 'bg-blue-500' },
  { id: 'relay', name: 'Relay Coil', type: 'output', symbol: 'Y', color: 'bg-green-500' },
  { id: 'lamp', name: 'Indicator Lamp', type: 'output', symbol: 'Y', color: 'bg-green-500' },
  { id: 'sol', name: 'Solenoid Valve', type: 'output', symbol: 'Y', color: 'bg-green-500' },
];

export const WiringGenerator: React.FC = () => {
  const [selectedDevices, setSelectedDevices] = useState<typeof DEVICES>([]);
  const [wiringType, setWiringType] = useState<'sink' | 'source'>('sink');

  const addDevice = (device: typeof DEVICES[0]) => {
    if (selectedDevices.length < 8) {
      setSelectedDevices([...selectedDevices, { ...device, id: `${device.id}-${Date.now()}` }]);
    }
  };

  const removeDevice = (id: string) => {
    setSelectedDevices(selectedDevices.filter(d => d.id !== id));
  };

  return (
    <div className="p-8 space-y-8 font-mono">
      <div className="flex justify-between items-center border-b-2 border-[#141414] pb-6">
        <div>
          <h2 className="font-serif italic text-3xl text-[#141414] font-bold">Delta Wiring Generator</h2>
          <p className="text-xs text-[#141414]/70 uppercase tracking-widest mt-1 font-semibold">X-Input & Y-Output Schematic Builder</p>
        </div>
        <div className="flex gap-4">
          <div className="flex border border-[#141414]">
            <button 
              onClick={() => setWiringType('sink')}
              className={`px-4 py-2 text-[10px] uppercase tracking-widest transition-colors ${wiringType === 'sink' ? 'bg-[#141414] text-white' : 'bg-white text-[#141414]'}`}
            >
              Sink (NPN)
            </button>
            <button 
              onClick={() => setWiringType('source')}
              className={`px-4 py-2 text-[10px] uppercase tracking-widest transition-colors ${wiringType === 'source' ? 'bg-[#141414] text-white' : 'bg-white text-[#141414]'}`}
            >
              Source (PNP)
            </button>
          </div>
          <button className="flex items-center gap-2 bg-[#FF6321] text-white px-6 py-3 text-[10px] uppercase tracking-widest hover:bg-[#141414] transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <Download className="w-4 h-4" /> Export Schematic
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Device List */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white border-2 border-[#141414] p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]">
            <h4 className="text-xs uppercase tracking-widest text-[#141414]/70 mb-4 flex items-center gap-2 font-bold">
              <Layers className="w-3 h-3" /> Available Devices
            </h4>
            <div className="space-y-2">
              {DEVICES.map(device => (
                <button
                  key={device.id}
                  onClick={() => addDevice(device)}
                  className="w-full p-3 text-left border border-[#141414]/20 hover:border-[#141414] hover:bg-[#141414]/5 transition-all flex items-center justify-between group"
                >
                  <span className="text-xs uppercase font-semibold">{device.name}</span>
                  <Plus className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#141414] text-white p-6">
            <h4 className="text-[10px] uppercase tracking-widest text-white/40 mb-4">Wiring Rules</h4>
            <ul className="text-[9px] space-y-2 opacity-80">
              <li>• S/S Terminal: Common for inputs</li>
              <li>• Sink: S/S to +24V, Switch to 0V</li>
              <li>• Source: S/S to 0V, Switch to +24V</li>
              <li>• Outputs: Y terminals are dry contacts (Relay type)</li>
            </ul>
          </div>
        </div>

        {/* Center: Diagram */}
        <div className="lg:col-span-6 bg-white border-2 border-[#141414] p-12 min-h-[600px] relative overflow-hidden shadow-[8px_8px_0px_0px_rgba(20,20,20,0.1)]">
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#141414 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
          
          <div className="relative z-10 flex flex-col items-center gap-16">
            {/* PLC Unit Representation */}
            <div className="w-full border-4 border-[#141414] bg-[#E4E3E0] p-8 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#141414] text-white px-4 py-1 text-[10px] uppercase tracking-[0.2em]">
                Delta DVP-ES2
              </div>
              
              <div className="grid grid-cols-2 gap-12">
                {/* Input Terminals */}
                <div className="space-y-4">
                  <div className="text-[10px] font-bold border-b border-[#141414] pb-1">INPUTS (X)</div>
                  <div className="space-y-4">
                    {selectedDevices.filter(d => d.type === 'input').map((d, i) => (
                      <div key={d.id} className="flex items-center gap-4 group">
                        <div className="w-8 h-8 border-2 border-[#141414] bg-white flex items-center justify-center text-[10px] font-bold">
                          X{i}
                        </div>
                        <div className="flex-1 h-[2px] bg-[#141414] relative">
                          <div className="absolute -right-24 -top-4 w-20 p-2 border border-[#141414] bg-white text-[8px] uppercase truncate">
                            {d.name}
                          </div>
                        </div>
                        <button onClick={() => removeDevice(d.id)} className="opacity-0 group-hover:opacity-100 text-red-500">
                          <Plus className="w-3 h-3 rotate-45" />
                        </button>
                      </div>
                    ))}
                    {selectedDevices.filter(d => d.type === 'input').length === 0 && (
                      <div className="text-[8px] text-[#141414]/20 italic">Add inputs from left...</div>
                    )}
                  </div>
                </div>

                {/* Output Terminals */}
                <div className="space-y-4">
                  <div className="text-[10px] font-bold border-b border-[#141414] pb-1 text-right">OUTPUTS (Y)</div>
                  <div className="space-y-4">
                    {selectedDevices.filter(d => d.type === 'output').map((d, i) => (
                      <div key={d.id} className="flex items-center gap-4 flex-row-reverse group">
                        <div className="w-8 h-8 border-2 border-[#141414] bg-white flex items-center justify-center text-[10px] font-bold">
                          Y{i}
                        </div>
                        <div className="flex-1 h-[2px] bg-[#141414] relative">
                          <div className="absolute -left-24 -top-4 w-20 p-2 border border-[#141414] bg-white text-[8px] uppercase truncate">
                            {d.name}
                          </div>
                        </div>
                        <button onClick={() => removeDevice(d.id)} className="opacity-0 group-hover:opacity-100 text-red-500">
                          <Plus className="w-3 h-3 rotate-45" />
                        </button>
                      </div>
                    ))}
                    {selectedDevices.filter(d => d.type === 'output').length === 0 && (
                      <div className="text-[8px] text-[#141414]/20 italic text-right">Add outputs...</div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Power Supply Section */}
            <div className="w-full grid grid-cols-2 gap-12">
              <div className="p-4 border border-dashed border-[#141414]/30 bg-white/50">
                <h5 className="text-[8px] uppercase font-bold mb-2">Input Common (S/S)</h5>
                <div className="flex items-center gap-2 text-[10px]">
                  <Zap className="w-3 h-3 text-yellow-500" />
                  <span>Connect to {wiringType === 'sink' ? '+24V' : '0V'}</span>
                </div>
              </div>
              <div className="p-4 border border-dashed border-[#141414]/30 bg-white/50">
                <h5 className="text-[8px] uppercase font-bold mb-2">Output Common (C)</h5>
                <div className="flex items-center gap-2 text-[10px]">
                  <Zap className="w-3 h-3 text-yellow-500" />
                  <span>Connect to L / +24V</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Explanation */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white border-2 border-[#141414] p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,0.05)]">
            <h4 className="text-xs uppercase tracking-widest text-[#141414]/70 mb-4 flex items-center gap-2 font-bold">
              <Info className="w-3 h-3" /> Wiring Logic
            </h4>
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#141414]">Input Circuit:</p>
                <p className="text-xs text-[#141414]/80 leading-relaxed font-medium">
                  In {wiringType} mode, the S/S terminal is tied to {wiringType === 'sink' ? 'Positive' : 'Negative'}. 
                  The sensors must provide a {wiringType === 'sink' ? 'Negative' : 'Positive'} signal to trigger the X-input.
                </p>
              </div>
              <div className="space-y-2 pt-4 border-t border-[#141414]/20">
                <p className="text-xs font-bold text-[#141414]">Output Circuit:</p>
                <p className="text-xs text-[#141414]/80 leading-relaxed font-medium">
                  Delta relay outputs (R-type) are dry contacts. You must supply power to the 'C' terminal, 
                  which will then be switched to the 'Y' terminal when active.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-[#FF6321]/10 border border-[#FF6321]/20">
            <p className="text-[9px] text-[#FF6321] font-bold uppercase tracking-widest mb-2">Pro Tip:</p>
            <p className="text-[9px] text-[#141414]/80 italic">
              Always use a fuse (0.5A - 2A) between your power supply and the PLC common terminals to protect the internal circuitry.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
