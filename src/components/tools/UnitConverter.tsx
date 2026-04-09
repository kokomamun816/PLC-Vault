import React, { useState, useMemo } from 'react';
import { RefreshCw, ArrowRightLeft, Zap, Activity, Clock, Gauge, Info } from 'lucide-react';

const CATEGORIES = [
  { id: 'electrical', name: 'Electrical', icon: Zap, units: ['Voltage (V)', 'Current (A)', 'Power (kW)', 'Resistance (Ω)'] },
  { id: 'motor', name: 'Motor / VFD', icon: Activity, units: ['RPM', 'Frequency (Hz)', 'Torque (Nm)'] },
  { id: 'pressure', name: 'Pressure', icon: Gauge, units: ['Bar', 'PSI', 'Pascal (Pa)', 'kg/cm²'] },
  { id: 'time', name: 'PLC Time', icon: Clock, units: ['Milliseconds (ms)', 'Seconds (s)', 'Minutes (m)'] }
];

export const UnitConverter: React.FC = () => {
  const [activeCat, setActiveCat] = useState(CATEGORIES[0]);
  const [inputValue, setInputValue] = useState('1');
  const [fromUnit, setFromUnit] = useState(CATEGORIES[0].units[0]);

  const convert = (val: number, from: string, to: string) => {
    if (isNaN(val)) return 0;
    
    // Motor RPM <-> Hz (assuming 4-pole motor: RPM = 120 * f / poles)
    if (activeCat.id === 'motor') {
      if (from === 'RPM' && to === 'Frequency (Hz)') return (val * 4) / 120;
      if (from === 'Frequency (Hz)' && to === 'RPM') return (val * 120) / 4;
      if (from === to) return val;
    }

    // Pressure
    if (activeCat.id === 'pressure') {
      const toBar: Record<string, number> = { 'Bar': 1, 'PSI': 0.0689, 'Pascal (Pa)': 0.00001, 'kg/cm²': 0.9806 };
      const barValue = val * (toBar[from] || 1);
      return barValue / (toBar[to] || 1);
    }

    // Time
    if (activeCat.id === 'time') {
      const toMs: Record<string, number> = { 'Milliseconds (ms)': 1, 'Seconds (s)': 1000, 'Minutes (m)': 60000 };
      const msValue = val * (toMs[from] || 1);
      return msValue / (toMs[to] || 1);
    }

    // Electrical (Simple scaling for demo, real Ohm's law would need 2 inputs)
    return val; // Default
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-12 font-mono">
      <div className="text-center space-y-4">
        <div className="inline-block p-4 bg-[#141414] text-white rounded-full shadow-[4px_4px_0px_0px_rgba(255,99,33,1)]">
          <RefreshCw className="w-8 h-8" />
        </div>
        <h2 className="font-serif italic text-4xl text-[#141414] font-bold">Industrial Unit Converter</h2>
        <p className="text-xs text-[#141414]/70 uppercase tracking-widest font-semibold">Precision Tools for Automation Engineering</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Category Selection */}
        <div className="space-y-3">
          <h4 className="text-xs uppercase tracking-widest text-[#141414]/70 mb-4 font-bold">Measurement Category</h4>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCat(cat);
                setFromUnit(cat.units[0]);
              }}
              className={`w-full p-4 text-left border-2 flex items-center gap-4 transition-all ${
                activeCat.id === cat.id 
                  ? 'bg-[#141414] text-white border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,0.2)]' 
                  : 'bg-white border-[#141414]/20 hover:border-[#141414]'
              }`}
            >
              <cat.icon className={`w-4 h-4 ${activeCat.id === cat.id ? 'text-[#FF6321]' : 'text-[#141414]/60'}`} />
              <span className="text-xs uppercase font-bold tracking-wider">{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Converter Interface */}
        <div className="lg:col-span-2 bg-white border-2 border-[#141414] p-8 shadow-[12px_12px_0px_0px_rgba(20,20,20,0.05)] space-y-8">
          <div className="space-y-4">
            <label className="text-xs uppercase tracking-widest text-[#141414]/70 font-bold">Input Value & Unit</label>
            <div className="flex flex-col md:flex-row gap-4">
              <input 
                type="number" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-1 p-6 border-2 border-[#141414] text-3xl font-bold focus:outline-none focus:bg-[#141414]/5 transition-colors"
              />
              <select 
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                className="p-4 border-2 border-[#141414] bg-white text-xs font-bold uppercase tracking-widest focus:outline-none"
              >
                {activeCat.units.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1 h-[2px] bg-[#141414]/20"></div>
            <ArrowRightLeft className="w-6 h-6 text-[#141414]/40" />
            <div className="flex-1 h-[2px] bg-[#141414]/20"></div>
          </div>

          <div className="space-y-4">
            <label className="text-xs uppercase tracking-widest text-[#141414]/70 font-bold">Conversion Results</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeCat.units.map(u => (
                <div key={u} className="p-6 bg-[#141414]/5 border border-[#141414]/20 flex flex-col gap-1 group hover:bg-[#141414] hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(20,20,20,0.02)]">
                  <span className="text-[10px] uppercase text-[#141414]/60 group-hover:text-white/60 font-bold">{u}</span>
                  <span className="text-2xl font-bold">
                    {convert(parseFloat(inputValue), fromUnit, u).toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {activeCat.id === 'motor' && (
            <div className="p-4 bg-blue-50 border border-blue-100 flex items-start gap-3">
              <Info className="w-4 h-4 text-blue-500 mt-0.5" />
              <p className="text-[9px] text-blue-700 leading-relaxed">
                Note: Motor RPM calculation assumes a standard **4-pole AC induction motor**. 
                Formula: RPM = (120 * Frequency) / Poles. Slip is not included in this calculation.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
