import React, { useState } from 'react';
import { Database, Search, Filter, ExternalLink, Info, Cpu, Zap, Activity } from 'lucide-react';

const DEVICES = [
  {
    id: 'd1',
    name: 'Inductive Proximity Sensor',
    category: 'Sensors',
    type: 'Digital',
    symbol: 'DI',
    function: 'Detects metallic objects without physical contact.',
    useCase: 'Conveyor counting, position sensing, metal detection.',
    deltaConnection: 'Connect Brown to +24V, Blue to 0V, and Black to Delta PLC Input (e.g., X0). Ensure S/S terminal is connected to 0V for NPN or +24V for PNP.',
    specs: {
      voltage: '10-30V DC',
      distance: '5mm',
      output: 'PNP/NPN',
      connection: 'M12 Connector'
    }
  },
  {
    id: 'd2',
    name: 'Magnetic Reed Switch',
    category: 'Sensors',
    type: 'Digital',
    symbol: 'DI',
    function: 'Detects magnetic fields (usually from a cylinder piston).',
    useCase: 'Pneumatic cylinder position feedback (Extended/Retracted).',
    deltaConnection: 'Connect one wire to Delta PLC Input (X1) and the other to the common supply (S/S terminal logic).',
    specs: {
      voltage: '5-240V AC/DC',
      current: '100mA max',
      response: '1ms',
      life: '10^7 cycles'
    }
  },
  {
    id: 'd3',
    name: 'Industrial Relay (MY2N)',
    category: 'Actuators',
    type: 'Digital',
    symbol: 'DO',
    function: 'Electromagnetic switch for isolation and power control.',
    useCase: 'Switching AC loads from PLC DC outputs, signal isolation.',
    deltaConnection: 'Connect Coil A1 to Delta PLC Output (Y0) and Coil A2 to 0V. Use the relay contacts to switch the external load.',
    specs: {
      coil: '24V DC',
      contacts: 'DPDT (5A)',
      indicator: 'LED',
      mounting: 'DIN Rail'
    }
  },
  {
    id: 'd4',
    name: 'Delta VFD-EL Series',
    category: 'Actuators',
    type: 'Analog/Comm',
    symbol: 'VFD',
    function: 'Controls AC motor speed by varying frequency and voltage.',
    useCase: 'Pump speed control, fan regulation, conveyor soft start.',
    deltaConnection: 'Connect Delta PLC Analog Output (0-10V) to VFD terminals AVI and ACM. Use Y outputs for Forward/Reverse commands.',
    specs: {
      power: '0.4kW - 3.7kW',
      input: '1/3-Phase',
      frequency: '0.1-600Hz',
      comm: 'Modbus RS-485'
    }
  },
  {
    id: 'd5',
    name: 'Photoelectric Beam Sensor',
    category: 'Sensors',
    type: 'Digital',
    symbol: 'DI',
    function: 'Detects objects by breaking a light beam.',
    useCase: 'Product detection on conveyors, safety barriers.',
    deltaConnection: 'Connect Output wire to Delta PLC Input (X2). Use M1000 in logic to monitor sensor health if it has a diagnostic output.',
    specs: {
      range: '2m (Through-beam)',
      output: 'Light-ON/Dark-ON',
      response: '2ms',
      protection: 'IP67'
    }
  }
];

export const DeviceLibrary: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewingDevice, setViewingDevice] = useState<typeof DEVICES[0] | null>(null);

  const categories = ['All', ...new Set(DEVICES.map(d => d.category))];
  const filtered = DEVICES.filter(d => 
    (selectedCategory === 'All' || d.category === selectedCategory) &&
    (d.name.toLowerCase().includes(search.toLowerCase()) || d.function.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-8 space-y-8 font-mono">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-serif italic text-3xl text-[#141414] font-bold">Sensor & Device Library</h2>
          <p className="text-xs text-[#141414]/70 uppercase tracking-widest mt-1 font-semibold">Delta PLC Integration Guide</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#141414]/40" />
            <input 
              type="text" 
              placeholder="Search components..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-[#141414] text-xs focus:outline-none focus:ring-1 focus:ring-[#141414]"
            />
          </div>
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-[#141414] text-xs bg-white focus:outline-none"
          >
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(device => (
          <div 
            key={device.id} 
            className="bg-white border border-[#141414] p-6 flex flex-col group hover:shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] transition-all cursor-pointer"
            onClick={() => setViewingDevice(device)}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-[#141414] text-white">
                {device.category === 'Sensors' ? <Activity size={16} /> : <Zap size={16} />}
              </div>
              <span className={`px-2 py-1 text-[8px] uppercase tracking-widest border border-[#141414] ${device.type.includes('Analog') ? 'bg-blue-50' : 'bg-green-50'}`}>
                {device.type}
              </span>
            </div>
            <h3 className="font-serif italic text-xl mb-2 group-hover:text-[#FF6321] transition-colors font-bold text-[#141414]">{device.name}</h3>
            <p className="text-xs text-[#141414]/90 mb-6 flex-1 line-clamp-2 font-medium">{device.function}</p>
            
            <div className="space-y-1 mb-6">
              {Object.entries(device.specs).slice(0, 2).map(([key, value]) => (
                <div key={key} className="flex justify-between text-[10px] uppercase border-b border-[#141414]/10 pb-1 font-semibold">
                  <span className="text-[#141414]/60">{key}</span>
                  <span className="text-[#141414]">{value}</span>
                </div>
              ))}
            </div>

            <button className="w-full py-2 bg-[#141414] text-white text-[10px] uppercase tracking-widest hover:bg-[#FF6321] transition-colors">
              View Connection Details
            </button>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {viewingDevice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/80 backdrop-blur-sm">
          <div className="bg-white border-2 border-[#141414] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
            <div className="sticky top-0 bg-white border-b-2 border-[#141414] p-6 flex justify-between items-center">
              <h3 className="font-serif italic text-2xl">{viewingDevice.name}</h3>
              <button onClick={() => setViewingDevice(null)} className="p-2 hover:bg-[#141414]/5">
                <Info className="w-6 h-6 rotate-45" />
              </button>
            </div>
            
            <div className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="text-xs uppercase tracking-widest text-[#141414]/70 border-b border-[#141414]/20 pb-1 font-bold">Specifications</h4>
                  <div className="space-y-2">
                    {Object.entries(viewingDevice.specs).map(([key, value]) => (
                      <div key={key} className="flex justify-between text-sm font-medium">
                        <span className="uppercase text-[#141414]/60">{key}</span>
                        <span className="font-bold text-[#141414]">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="text-xs uppercase tracking-widest text-[#141414]/70 border-b border-[#141414]/20 pb-1 font-bold">Use Case</h4>
                  <p className="text-sm leading-relaxed text-[#141414] font-medium">{viewingDevice.useCase}</p>
                </div>
              </div>

              <div className="bg-[#141414] text-white p-6 space-y-4">
                <div className="flex items-center gap-2 text-[#FF6321]">
                  <Cpu size={16} />
                  <h4 className="text-[10px] uppercase tracking-widest font-bold">Delta PLC Connection Example</h4>
                </div>
                <p className="text-xs leading-relaxed opacity-80">{viewingDevice.deltaConnection}</p>
                <div className="pt-4 border-t border-white/10 flex gap-4">
                  <div className="px-3 py-1 bg-white/10 rounded text-[8px] uppercase">Input: X0-X7</div>
                  <div className="px-3 py-1 bg-white/10 rounded text-[8px] uppercase">Output: Y0-Y7</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
