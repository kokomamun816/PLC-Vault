import React, { useState } from 'react';
import { Grid, Info, Search, BookOpen, Cpu, Database } from 'lucide-react';

const MEMORY_TYPES = [
  { 
    id: 'X', 
    name: 'Input Relays', 
    prefix: 'X', 
    count: 128, 
    description: 'External input signals from sensors and switches.',
    example: 'X0: Start Push Button, X1: Limit Switch',
    color: 'bg-blue-500'
  },
  { 
    id: 'Y', 
    name: 'Output Relays', 
    prefix: 'Y', 
    count: 128, 
    description: 'External output signals to actuators and lamps.',
    example: 'Y0: Motor Contactor, Y1: Red Pilot Light',
    color: 'bg-green-500'
  },
  { 
    id: 'M', 
    name: 'Auxiliary Relays', 
    prefix: 'M', 
    count: 1024, 
    description: 'Internal memory bits for logic states and flags.',
    example: 'M0: System Ready Flag, M1000: Run Monitor',
    color: 'bg-yellow-500'
  },
  { 
    id: 'T', 
    name: 'Timers', 
    prefix: 'T', 
    count: 256, 
    description: 'Time-delay elements (100ms, 10ms, 1ms bases).',
    example: 'T0: Motor Delay Timer (TMR T0 K50)',
    color: 'bg-purple-500'
  },
  { 
    id: 'C', 
    name: 'Counters', 
    prefix: 'C', 
    count: 256, 
    description: 'Counting elements (16-bit and 32-bit).',
    example: 'C0: Product Counter (CNT C0 K10)',
    color: 'bg-orange-500'
  },
  { 
    id: 'D', 
    name: 'Data Registers', 
    prefix: 'D', 
    count: 1024, 
    description: '16-bit registers for storing numerical values.',
    example: 'D0: Current Temperature, D100: Setpoint',
    color: 'bg-red-500'
  }
];

export const MemoryMap: React.FC = () => {
  const [activeType, setActiveType] = useState(MEMORY_TYPES[0]);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const renderGrid = () => {
    const grid = [];
    const displayCount = Math.min(activeType.count, 64); // Show first 64 for performance
    
    for (let i = 0; i < displayCount; i++) {
      const address = `${activeType.prefix}${i}`;
      const isSelected = selectedAddress === address;
      
      grid.push(
        <button
          key={address}
          onClick={() => setSelectedAddress(address)}
          className={`aspect-square border flex flex-col items-center justify-center transition-all group relative ${
            isSelected 
              ? 'bg-[#141414] text-white border-[#141414] scale-105 z-10 shadow-lg' 
              : 'bg-white border-[#141414]/10 hover:border-[#141414] hover:bg-[#141414]/5'
          }`}
        >
          <div className={`w-1 h-1 rounded-full mb-1 ${activeType.color} ${isSelected ? 'bg-white' : ''}`}></div>
          <span className="text-[8px] font-mono">{i}</span>
          <span className="text-[6px] font-mono opacity-40 group-hover:opacity-100">{activeType.prefix}</span>
        </button>
      );
    }
    return grid;
  };

  return (
    <div className="p-8 space-y-8 font-mono">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b-2 border-[#141414] pb-6">
        <div>
          <h2 className="font-serif italic text-3xl text-[#141414] font-bold">Delta Memory Map</h2>
          <p className="text-xs text-[#141414]/70 uppercase tracking-widest mt-1 font-semibold">DVP Series Addressing & Allocation</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-[#141414]/40" />
            <input 
              type="text" 
              placeholder="Search address (e.g. M1000)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-4 py-2 border border-[#141414] text-[10px] focus:outline-none w-64"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Navigation */}
        <div className="lg:col-span-3 space-y-2">
          <h4 className="text-xs uppercase tracking-widest text-[#141414]/70 mb-4 font-bold">Memory Areas</h4>
          {MEMORY_TYPES.map(type => (
            <button
              key={type.id}
              onClick={() => {
                setActiveType(type);
                setSelectedAddress(null);
              }}
              className={`w-full p-4 text-left border-2 transition-all flex items-center justify-between group ${
                activeType.id === type.id 
                  ? 'bg-[#141414] text-white border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)]' 
                  : 'bg-white border-[#141414]/20 hover:border-[#141414]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${type.color}`}></div>
                <span className="text-xs uppercase font-bold tracking-wider">{type.name} ({type.prefix})</span>
              </div>
              <span className="text-[10px] font-bold opacity-60">{type.count} pts</span>
            </button>
          ))}
        </div>

        {/* Grid View */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white border-2 border-[#141414] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.05)]">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-[10px] uppercase tracking-widest font-bold">{activeType.name} Grid</h4>
              <span className="text-[8px] text-[#141414]/40">Showing 0 - 63</span>
            </div>
            <div className="grid grid-cols-8 gap-2">
              {renderGrid()}
            </div>
          </div>
          
          <div className="p-4 bg-[#141414]/5 border border-[#141414]/10 flex items-center gap-3">
            <Info className="w-4 h-4 text-[#141414]/40" />
            <p className="text-[9px] text-[#141414]/60 italic">
              Note: Delta PLC addresses are Octal for X/Y (0-7, 10-17) and Decimal for M, T, C, D.
            </p>
          </div>
        </div>

        {/* Info Panel */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-[#141414] text-white p-8 space-y-6 shadow-[8px_8px_0px_0px_rgba(255,99,33,0.2)]">
            <div className="flex items-center gap-3 text-[#FF6321]">
              <Database className="w-5 h-5" />
              <h3 className="font-serif italic text-xl">Address Info</h3>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-[10px] uppercase text-white/60 font-bold">Selected Address</p>
                <p className="text-3xl font-bold text-[#FF6321]">{selectedAddress || '---'}</p>
              </div>
              
              <div className="space-y-1">
                <p className="text-[10px] uppercase text-white/60 font-bold">Description</p>
                <p className="text-xs leading-relaxed opacity-100 font-medium">{activeType.description}</p>
              </div>

              <div className="space-y-1 pt-4 border-t border-white/20">
                <p className="text-[10px] uppercase text-white/60 font-bold">Real-world Example</p>
                <div className="p-3 bg-white/10 border border-white/20 rounded font-mono text-xs text-blue-300 font-bold">
                  {activeType.example}
                </div>
              </div>
            </div>

            <button className="w-full py-3 bg-white text-[#141414] text-[10px] uppercase font-bold tracking-widest hover:bg-[#FF6321] hover:text-white transition-all">
              View Register Table
            </button>
          </div>

          <div className="p-6 border border-[#141414] bg-white">
            <h4 className="text-[10px] uppercase tracking-widest text-[#141414]/40 mb-4 flex items-center gap-2">
              <BookOpen className="w-3 h-3" /> Special Registers
            </h4>
            <div className="space-y-2">
              {[
                { addr: 'M1000', desc: 'Always ON' },
                { addr: 'M1001', desc: 'Always OFF' },
                { addr: 'M1002', desc: 'Initial Pulse' },
                { addr: 'M1013', desc: '1s Clock Pulse' }
              ].map(r => (
                <div key={r.addr} className="flex justify-between items-center p-2 border border-[#141414]/5 text-[9px]">
                  <span className="font-bold">{r.addr}</span>
                  <span className="text-[#141414]/40">{r.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
